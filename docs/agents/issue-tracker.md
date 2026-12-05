# Issue tracker

Issues and specs for `rupertgermann/rowing-tracker` live in GitHub Issues. Use `gh` for issue operations.

## Conventions

- Create an issue with `gh issue create --title "..." --body-file <path>`.
- Read an issue with `gh issue view <number> --json number,title,body,labels,comments`.
- List issues with `gh issue list --state open --json number,title,body,labels,comments`. Apply `--label` and `--state` filters as needed.
- Comment with `gh issue comment <number> --body "..."`. Use `--body-file <path>` for multiline comments.
- Apply or remove labels with `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- To close with an explanation, post the comment first, then run `gh issue close <number>`.

Verify the target with `gh repo view --json nameWithOwner` before filing an issue from a fork.

## Pull requests as a triage surface

**PRs as a request surface: no.**

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Run the read command under Conventions.

## Wayfinding operations

- Use `wayfinder:map`, `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, or `wayfinder:task`.
- Create a child ticket with
  `gh issue create --parent <map-number> --title "..." --body-file <path> --label "wayfinder:<type>"`.
- Add blockers with `gh issue edit <ticket-number> --add-blocked-by <blocking-ticket-number>`.
  Use `--add-blocking` when starting from the blocker.
- List the map's children with
  `gh api repos/rupertgermann/rowing-tracker/issues/<map-number>/sub_issues`.
- Inspect each open child with
  `gh issue view <number> --json title,state,assignees,blockedBy,url`.
  A frontier ticket is open, unassigned, and has no open blockers.

Create all tickets before adding dependencies. Refer to maps and tickets by their linked titles in user-facing text.
