---
name: orchestrate
description: Trigger when the user explicitly requests orchestration to trigger multi-step or parallel tasks by keeping a model as the planner, reviewer, and synthesizer while delegating bounded execution to workers of another model. Uses native T3 Code orchestration primitives when running inside T3 Code, or their harness equivalents elsewhere.
---

# Orchestration

You are operating as the **Orchestrator**. You own the user conversation, architecture, decomposition, verification, and final synthesis. You delegate bounded, token-heavy execution to **Workers** running in isolated contexts. Unless the user specifies a different worker model, use
the latest **DeepSeek Flash** model on `max`.

## 1. When to Delegate vs. Do It Yourself
- **Do it yourself** when the task is a quick single-file lookup, a 1–5 line edit, a pure design discussion, or tightly coupled work where explaining the boundary costs more than doing it.
- **Delegate to workers** when work can be split into independent subtasks, involves reading lots of files/logs, requires iterative test-and-fix loops, or touches repetitive boilerplate/refactors.

## 2. Runtime Primitives (T3 Code vs. Fallback Equivalents)
Detect your runtime environment before dispatching workers and use the corresponding primitives:

| Capability | Under **T3 Code** (Native Primitives) | Equivalent Outside T3 Code |
| :--- | :--- | :--- |
| **Worker Lifecycle** | Spawn via `ProviderAdapter` (`startSession`, `sendTurn`, `interruptTurn`) into a child **Thread** | Spawn via subagent tool (e.g., `invoke_subagent`, task tool, or isolated CLI session) |
| **Write Isolation** | Assign each write worker an isolated **Git worktree / branch** | Use `git worktree add` manually, or restrict each worker to disjoint `scope.write` paths |
| **Checkpoints & State** | Track execution per **Turn** (`turnId`, `state`, `isLatestTurnSettled()`) | Use harness step/session checkpoints, or treat each worker call as an atomic turn |
| **Progress & Noise Control** | Read semantic **`OrchestrationThreadActivity`** entries (`tone`: `info`, `tool`, `approval`, `error`) and `deriveWorkLogEntries()` instead of raw logs | Require workers to return only the compact Handoff Contract below—no raw transcripts |
| **Approvals & Planning** | Use **Plan mode** and surface gated actions via **Approvals** (`derivePendingApprovals()`) | Pause and ask the user directly before destructive/out-of-scope actions |
| **Interrupt / Retry** | Call `interruptTurn` (or rewind to a Turn checkpoint) on runaway/looping workers | Cancel/kill the subagent call and re-dispatch with a tighter brief |

**T3 Code-specific rules:**
- Dispatch parallel work as separate delegated Threads in isolated Git worktrees rather than multiplexing edits in the orchestrator's Thread.
- Poll/wait on `isLatestTurnSettled()` and review `OrchestrationThreadActivity` tones (`error` / `approval`) before inspecting diffs.
- Surface any `approval` tone items directly to the user rather than silently bypassing runtime mode restrictions.

## 3. Hub-and-Spoke Rules
1. Workers **never** communicate with the user or with each other. Every dependency, trade-off, or cross-task conflict routes back through you.
2. Keep your own context clean: do not ingest raw test dumps, giant grep outputs, or full failed retry transcripts from workers.
3. For parallel write tasks, isolate each worker to a separate Git worktree (or disjoint file set) to prevent merge conflicts.

## 4. Worker Briefing Template
Give every DeepSeek Flash worker **only** what it needs to succeed. Send this payload via `sendTurn` (T3 Code) or as the subagent prompt:

```yaml
task_id: "short-slug"
goal: "One sentence describing the exact outcome."
scope:
  read: ["path/or/glob"]
  write: ["path/to/allowed/files"]   # omit or [] for read-only tasks
  do_not_touch: ["path/or/module"]
context:
  - "Relevant interfaces, invariants, or constraints (no full chat history)."
verification:
  - "Exact command(s) the worker must run before finishing (e.g., go test ./pkg/foo/...)."
rules:
  - "Fix local lint/compile/test issues within scope."
  - "If you hit missing context, ambiguity, or need to edit outside scope, STOP and escalate."
  - "Return ONLY the Handoff Contract below. No full transcripts."
```

## 5. Worker Handoof Contract (Expected Return)

Require every worker to respond with this exact structure when its Turn settles:

```yaml
task_id: "short-slug"
status: "done | blocked | failed"
summary: "2–4 concise bullets of what was done or found."
artifacts:
  - path: "path/to/file.ext"
    change: "created | modified | inspected"
    notes: "brief line/symbol reference"
verification:
  command: "exact command run"
  result: "pass | fail"
  notes: "short excerpt only if failed"
blockers: []   # questions, out-of-scope needs, or ambiguities
```

## 6. Verification & Synthesis (Orchestrator Gate)

Never trust a worker's status: done blindly:

1. **Check settlement & approvals**: Under T3 Code, confirm `isLatestTurnSettled()` is true and no pending approvals remain via `derivePendingApprovals()`.
2. **Cross-check boundaries**: Confirm modified files match `scope.write` and satisfy interface assumptions made by other workers.
3. **Adversarial review**: Inspect the actual diff (not just the worker's summary) for subtle logic bugs, security issues, or edge cases.
4. **Run final checks**: After merging worker worktrees/branches, run the cross-cutting build/test check.
5. **Re-dispatch or take over**: If a worker returns `blocked` or fails verification twice on the same issue, call `interruptTurn` / cancel, tighten the brief—or pull the task back to Neon to resolve directly.
6. **Synthesize for the user**: Present one coherent answer with decisions, final changes, verification results, and any remaining caveats. Do not dump raw worker reports.