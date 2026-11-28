# Agent Instructions

- Workspace is `~/devel`. Personal dotfiles live in `~/devel/dotfiles`.
- For shell, editor, terminal, app, or machine configuration, load the `dotfiles-repo` skill. Edit the repo source when it already manages the configuration; otherwise edit the live location.
- Concurrent edits are normal. Refresh VCS status and diff before editing and handoff, and preserve unrelated work.
- Remove temporary binaries or artifacts created solely for testing.
- Use Community references for fake data, such as Troy Barnes or Greendale Community College.
- For Go, Shell, or Terraform work, load `go-style`, `shell-style`, or `terraform-style`.
- Prefix new branches and bookmarks with `rselbach/`.
- Never add yourself as co-author or include internal thread or agent IDs.

## Codex pstack model overrides

Use these model overrides and default reasoning effort when running pstack in Codex.

```text
feature, refactoring: gpt-6.2-sol
bug-fix: gpt-6.2-sol
perf-issue: gpt-6.2-sol
hillclimb: gpt-6.2-sol
judgment and prose: gpt-6.2-sol
strongest judgment: gpt-6.2-astra
arena runners: gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna
arena cross-judge pool: gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna
swarm workers: gpt-6.2-sol
interrogate reviewers: gpt-6.2-astra, gpt-6.2-sol, gpt-6.1-terra, gpt-6-luna
thermos reviewers: gpt-6.2-sol
no-comments reviewer: gpt-6.2-sol

default effort: session
```
