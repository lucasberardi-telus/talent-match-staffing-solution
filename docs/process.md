# Team process

## CI

TELUS Digital default (sensible-defaults v2.1.0), except a pre-push hook tier is added between the pre-commit hook and the pull request.

- Five tiers of quality gates, so agent-generated bugs do not compound:
  - Pre-commit hook (the coding-session tier): type check, formatter, linter, unit tests and secrets scan, in under 1 minute.
  - Pre-push hook: runs before every push, after the pre-commit hook and before the pull request.
  - Pull request: adds SAST and SCA, runs in 10 minutes or less, and blocks the merge on failure.
  - Deployment pipeline: runs on every merge to trunk, then the slower acceptance tests, in an hour or less. Do not release on failure.
  - Scheduled drift checks: run on a schedule and never block releases.
- Tests are mostly fast unit tests, a few user-journey tests, and little manual regression.
- The deployment pipeline is the source of truth for releasability.
- In a project's first week, build a walking skeleton all the way to production before feature work.

## Releases

TELUS Digital default (sensible-defaults v2.1.0), except versioning is automatic.

- Practice the release process periodically, ideally every sprint; write down the manual steps, automate what you can, and include release notes with every release.
- Versioning is automatic: no one sets a version number by hand.
- A release publishes two container images, `frontend` and `backend`, to GitHub Container Registry, tagged with the release tag (TMSS-16). Each image is scanned with Trivy first; a fixable high or critical vulnerability stops the release before anything is pushed. Deploying them waits for a Security-approved host, and so do the monitoring and rollback plans.
- Make scope completion progress visible, for example by tagging work items by release version.
- Set a quality bar and evaluate the product against it during implementation.
- Share a release plan across all involved parties.
- Have a monitoring plan and a failure plan (rollback, hot fix) in place before releasing, and know how you will measure success.
