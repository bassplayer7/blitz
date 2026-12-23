terraform {
  required_version = ">= 1.11"
  required_providers {
    google      = { source = "hashicorp/google", version = "~> 8.12" }
    google-beta = { source = "hashicorp/google-beta", version = "~> 8.12" }
    random      = { source = "hashicorp/random", version = "~> 3.9" }
    archive     = { source = "hashicorp/archive", version = "~> 2.8" }
  }
  backend "gcs" {
    bucket = "jessemaxwell-app-tofu" # made by bootstrap.sh
    prefix = "site"
  }
}
provider "google" {
  project = local.project
  region  = local.region
}
provider "google-beta" {
  project               = local.project
  region                = local.region
  user_project_override = true
  billing_project       = local.project
}
