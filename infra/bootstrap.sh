#!/usr/bin/env bash
# One-time setup, run by the project's owner. It gives GitHub Actions a way in, so that everything
# after it can go through a pull request. Safe to run again. Shows what it would do unless given --apply.
#   ./infra/bootstrap.sh            show the commands
#   ./infra/bootstrap.sh --apply    run them
set -euo pipefail
PROJECT=jessemaxwell-app NUMBER=155957441702 REPO_ID=74858081 BUCKET=jessemaxwell-app-tofu
POOL="projects/$NUMBER/locations/global/workloadIdentityPools/github"
PLAN="site-plan@$PROJECT.iam.gserviceaccount.com" DEPLOY="site-deploy@$PROJECT.iam.gserviceaccount.com"
APPLY=${1:-}
run() { if [ "$APPLY" = --apply ]; then "$@" >/dev/null; else printf '%q ' "$@"; echo; fi; }
have() { [ "$APPLY" = --apply ] && "$@" >/dev/null 2>&1; }
# LEGACY ignores any billing/quota_project left in this machine's gcloud settings
G() { gcloud --project "$PROJECT" --billing-project LEGACY --quiet "$@"; }

# Hosting is here, not only in main.tf, because the plan has to read the existing site before it can turn anything on
run G services enable cloudresourcemanager.googleapis.com serviceusage.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com storage.googleapis.com firebasehosting.googleapis.com

have G storage buckets describe "gs://$BUCKET" || run G storage buckets create "gs://$BUCKET" --location=us-central1 --uniform-bucket-level-access --public-access-prevention
run G storage buckets update "gs://$BUCKET" --versioning
# An empty starting state, only if there is none. OpenTofu writes one the first time it runs, and the plan account may only read.
have G storage objects describe "gs://$BUCKET/site/default.tfstate" || run G storage cp --if-generation-match=0 "$(dirname "$0")/first-state.json" "gs://$BUCKET/site/default.tfstate"

# Only this repository can sign in, by its permanent id. There is no key file.
have G iam workload-identity-pools describe github --location=global || run G iam workload-identity-pools create github --location=global
have G iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github || run G iam workload-identity-pools providers create-oidc github \
  --location=global --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com \
  --attribute-mapping='google.subject=assertion.sub,attribute.repo=assertion.repository_id,attribute.ref=assertion.ref' \
  --attribute-condition="assertion.repository_id == '$REPO_ID'"

have G iam service-accounts describe "$PLAN" || run G iam service-accounts create site-plan --display-name="Plans changes on pull requests, read only"
have G iam service-accounts describe "$DEPLOY" || run G iam service-accounts create site-deploy --display-name="Applies changes merged to master"
[ "$APPLY" = --apply ] && sleep 10 # new accounts take a moment to be usable

run G iam service-accounts add-iam-policy-binding "$PLAN" --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/$POOL/attribute.repo/$REPO_ID"
run G iam service-accounts add-iam-policy-binding "$DEPLOY" --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/$POOL/attribute.ref/refs/heads/master"

run G storage buckets add-iam-policy-binding "gs://$BUCKET" --role=roles/storage.objectViewer --member="serviceAccount:$PLAN"
run G storage buckets add-iam-policy-binding "gs://$BUCKET" --role=roles/storage.objectAdmin --member="serviceAccount:$DEPLOY"
for r in viewer iam.securityReviewer serviceusage.serviceUsageConsumer firebaserules.viewer; do
  run G projects add-iam-policy-binding "$PROJECT" --condition=None --role="roles/$r" --member="serviceAccount:$PLAN"
done
for r in viewer serviceusage.serviceUsageAdmin datastore.owner secretmanager.admin iam.serviceAccountAdmin iam.serviceAccountUser storage.admin cloudfunctions.admin run.admin firebasehosting.admin firebaserules.admin; do
  run G projects add-iam-policy-binding "$PROJECT" --condition=None --role="roles/$r" --member="serviceAccount:$DEPLOY"
done
# The deploy account can hand out only the two roles that infra/main.tf uses
run G projects add-iam-policy-binding "$PROJECT" --role=roles/resourcemanager.projectIamAdmin --member="serviceAccount:$DEPLOY" \
  --condition-from-file="$(dirname "$0")/deploy-condition.json"
[ "$APPLY" = --apply ] && echo "Done. Open the pull request's Checks tab and run the plan again." || echo "Nothing was changed. Add --apply to run these."
