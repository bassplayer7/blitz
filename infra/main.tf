locals {
  project = "jessemaxwell-app"
  region  = "us-central1"
}

resource "google_project_service" "on" {
  for_each = toset([
    "artifactregistry.googleapis.com", "cloudbuild.googleapis.com", "cloudfunctions.googleapis.com",
    "firebasehosting.googleapis.com", "firebaserules.googleapis.com", "firestore.googleapis.com",
    "run.googleapis.com", "secretmanager.googleapis.com",
  ])
  service            = each.key
  disable_on_destroy = false
}

# ---- Hosting: the site already exists

import {
  to = google_firebase_hosting_site.site
  id = "projects/jessemaxwell-app/sites/jessemaxwell-app"
}
resource "google_firebase_hosting_site" "site" {
  provider = google-beta
  project  = local.project
  site_id  = local.project
  lifecycle {
    prevent_destroy = true
    ignore_changes  = [app_id]
  }
}

# ---- Posts
# In their own database: the project's "(default)" one is an empty leftover in Datastore mode, which this code cannot use.

resource "google_firestore_database" "posts" {
  name                              = "posts"
  location_id                       = local.region
  type                              = "FIRESTORE_NATIVE"
  delete_protection_state           = "DELETE_PROTECTION_ENABLED"
  point_in_time_recovery_enablement = "POINT_IN_TIME_RECOVERY_DISABLED"
  deletion_policy                   = "ABANDON"
  depends_on                        = [google_project_service.on]
  lifecycle { prevent_destroy = true }
}

# Copies of the posts, one a week, kept for 12 weeks
resource "google_firestore_backup_schedule" "weekly" {
  database  = google_firestore_database.posts.name
  retention = "7257600s"
  weekly_recurrence { day = "SUNDAY" }
}

resource "google_firestore_index" "all" {
  database   = google_firestore_database.posts.name
  collection = "posts"
  fields {
    field_path = "date"
    order      = "DESCENDING"
  }
  fields {
    field_path = "createdAt"
    order      = "DESCENDING"
  }
}
resource "google_firestore_index" "live" {
  database   = google_firestore_database.posts.name
  collection = "posts"
  fields {
    field_path = "live"
    order      = "ASCENDING"
  }
  fields {
    field_path = "date"
    order      = "DESCENDING"
  }
  fields {
    field_path = "createdAt"
    order      = "DESCENDING"
  }
}

# Browsers never talk to the database. Only the server does, and rules do not apply to it.
resource "google_firebaserules_ruleset" "closed" {
  source {
    files {
      name    = "firestore.rules"
      content = file("${path.module}/firestore.rules")
    }
  }
  depends_on = [google_firestore_database.posts]
  lifecycle { create_before_destroy = true }
}
resource "google_firebaserules_release" "closed" {
  name         = "cloud.firestore/${google_firestore_database.posts.name}"
  ruleset_name = "projects/${local.project}/rulesets/${google_firebaserules_ruleset.closed.name}"
}

# ---- The key for the MCP server. Write-only: it is not in git, the plan or the state file.
# To replace it, raise key_version by one and merge.

locals { key_version = "1" }

ephemeral "random_password" "key" {
  length  = 48
  special = false
}
resource "google_secret_manager_secret" "key" {
  secret_id = "blog-mcp-key"
  replication {
    auto {}
  }
  depends_on = [google_project_service.on]
}
resource "google_secret_manager_secret_version" "key" {
  secret                 = google_secret_manager_secret.key.id
  secret_data_wo         = ephemeral.random_password.key.result
  secret_data_wo_version = local.key_version
  lifecycle { create_before_destroy = true }
}

# ---- The server: renders the home page and answers at /mcp

resource "google_service_account" "runtime" {
  account_id   = "site-runtime"
  display_name = "Runs the site"
}
resource "google_service_account" "build" {
  account_id   = "site-build"
  display_name = "Builds the site"
}
resource "google_project_iam_member" "runtime_posts" {
  project = local.project
  role    = "roles/datastore.user"
  member  = google_service_account.runtime.member
}
resource "google_project_iam_member" "build" {
  project = local.project
  role    = "roles/cloudbuild.builds.builder"
  member  = google_service_account.build.member
}
resource "google_secret_manager_secret_iam_member" "runtime_key" {
  secret_id = google_secret_manager_secret.key.id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.runtime.member
}

resource "google_storage_bucket" "source" {
  name                        = "${local.project}-site-source"
  location                    = local.region
  uniform_bucket_level_access = true
  public_access_prevention    = "enforced"
  lifecycle_rule {
    condition { age = 90 }
    action { type = "Delete" }
  }
}
data "archive_file" "source" {
  type        = "zip"
  source_dir  = "${path.module}/../functions"
  output_path = "${path.module}/.build/site.zip"
  excludes    = ["node_modules/**", "test/**", ".env*", "*.log"]
}
resource "google_storage_bucket_object" "source" {
  bucket = google_storage_bucket.source.name
  name   = "site-${data.archive_file.source.output_sha256}.zip"
  source = data.archive_file.source.output_path
}

resource "google_cloudfunctions2_function" "site" {
  name     = "site"
  location = local.region
  build_config {
    runtime         = "nodejs22"
    entry_point     = "site"
    service_account = google_service_account.build.id
    source {
      storage_source {
        bucket = google_storage_bucket.source.name
        object = google_storage_bucket_object.source.name
      }
    }
  }
  service_config {
    available_memory                 = "512Mi"
    available_cpu                    = "1"
    max_instance_request_concurrency = 40
    max_instance_count               = 2
    timeout_seconds                  = 30
    service_account_email            = google_service_account.runtime.email
    secret_environment_variables {
      key        = "BLOG_MCP_KEY"
      project_id = local.project
      secret     = google_secret_manager_secret.key.secret_id
      version    = google_secret_manager_secret_version.key.version
    }
  }
  depends_on = [google_project_service.on, google_project_iam_member.build, google_secret_manager_secret_iam_member.runtime_key]
}
resource "google_cloud_run_v2_service_iam_member" "public" {
  name     = google_cloudfunctions2_function.site.name
  location = local.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}
