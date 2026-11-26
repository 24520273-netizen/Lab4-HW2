# AI Failure Audit

This document records actual issues encountered during
AI-assisted project development.

## AF-01: Missing package.json

- Error: ENOENT during npm lint, test and build.
- Cause: Project initialization was incomplete.
- Correction: Initialize the missing server and root packages.
- Verification: All three package.json files exist.

## AF-02: npm pkg set failure

- Error: EUSAGE during package script configuration.
- Likely cause: PowerShell argument quoting.
- Correction: Update package.json using PowerShell JSON serialization.
- Verification: Root, client and server scripts were checked.

## AF-03: Invalid package configuration

- Error: ERR_INVALID_PACKAGE_CONFIG during Vitest execution.
- Likely cause: UTF-8 BOM introduced by Windows PowerShell.
- Correction: Rewrite package.json files using UTF-8 without BOM.
- Verification: User confirmed JSON validation, lint, test and build passed.

## Prevention Rules

- Use UTF-8 without BOM.
- Check native command exit codes.
- Verify generated package scripts.
- Do not commit when verification fails.
- Record actual failures without inventing evidence.