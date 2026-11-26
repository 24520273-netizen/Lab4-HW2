# AI Failure Audit

Project: HEARTSYNC - Full-Stack Card-Swipe Deck

This document records actual problems encountered
during AI-assisted development.

## AF-01 - Missing package.json

Observed error:
ENOENT when running npm lint, test and build.

Problem:
The initial project setup was incomplete.
The root and server packages had not been initialized.

Correction:
Initialized the missing packages and installed dependencies.

Verification:
All required package.json files were present.
Lint, tests and build could run.

## AF-02 - npm pkg set EUSAGE

Observed error:
npm pkg set expects a key=value pair of args.

Likely cause:
PowerShell argument quoting in the generated commands.

Correction:
Updated package.json using PowerShell JSON serialization.

Verification:
Root, frontend and backend npm scripts were checked.

## AF-03 - Invalid package configuration

Observed error:
ERR_INVALID_PACKAGE_CONFIG during Vitest execution.

Likely cause:
UTF-8 BOM introduced when package.json was written
by Windows PowerShell.

Correction:
Rewrote package.json files using UTF-8 without BOM.

Verification:
JSON parsing, lint, tests and build passed.

Prevention:
Use UTF8Encoding(false) when generating project files.

## AF-04 - Incomplete Git staging

Observed problem:
Some frontend assets and component tests were missing
from committed project history.

Affected files included:
- Frontend CSS
- Profile data
- Swipe controls
- Swipe history
- Component tests

Correction:
Committed the missing frontend assets and tests.

Verification:
Git status returned a clean working tree.

## AF-05 - Misleading PowerShell array count

Observed problem:
The reported count of API results appeared as one
even though the backend contained multiple records.

Cause:
PowerShell output and array wrapping behavior
affected interpretation of Invoke-RestMethod results.

Correction:
Inspected the actual JSON API response and verified
the document count directly.

Verification:
GET /api/profiles returned six profiles.
GET /api/swipes returned persisted swipe records.
MongoDB Compass displayed the stored records.

## Lessons Learned

- Verify that setup scripts finish successfully.
- Check native command exit codes.
- Use UTF-8 without BOM for generated JSON files.
- Confirm all application files are tracked by Git.
- Never rely only on a displayed PowerShell count.
- Verify persistence through both REST API and MongoDB.
- Keep tests aligned with asynchronous application behavior.
- Run lint, tests and build before feature commits.
- Never commit .env files or node_modules.

## Audit Policy

Only observed issues are recorded.
Expected RED tests in TDD are not counted as AI failures.
Unverified causes are described as likely, not proven.