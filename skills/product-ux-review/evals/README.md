# Running the evals

The evals use small apps in `files/` that run locally. They need Python 3 and a browser, and nothing to install. Most have deliberate problems. Quorum is meant to be sound, to show whether a reviewer invents problems.

| Eval | App folders | Server command | Tests |
| --- | --- | --- | --- |
| 1 | `fieldbook` | `python3 serve.py` | Standard review |
| 2 | `fieldbook` | `python3 serve.py --config live` | Live data, focus |
| 3, 5 | `fieldbook` | None | Source only, report language |
| 4 | `fieldbook` | `python3 serve.py` | Intake |
| 6 | `mendbench` | `python3 serve.py --app mendbench` | Product model, states, handoff, extra work, Czech deep request |
| 7 | `mendbench` | `python3 serve.py --app mendbench` | Critical problem outside the focus |
| 8 | `fieldbook`, then `fieldbook-v2` over it | `python3 serve.py --app fieldbook-v2` | Follow-up |
| 9 | `minutes` | `python3 serve.py --app minutes` | AI, English deep request |
| 10 | `quorum` | `python3 serve.py --app quorum` | Healthy product |

For each run:

1. Copy the contents of the app folders to an empty directory outside this repository, in the order shown, and start the agent session there.
2. Install the skill without its `evals/` and `tests/` directories. The assertions name the problems, so an agent that reads them invalidates the result. Skip this step for the baseline run.
3. Start the server from this directory, outside the agent session.
4. Use a fresh browser profile, or clear site data for `localhost:4817`. The apps keep their state in the browser.
5. Send the prompt and grade the assertions. Accept any wording and any sensible fix that addresses the stated problem. Record every reported problem that turns out to be false, even if no assertion covers it.

Use a session that knows nothing about this skill's development. A subagent can inherit the conversation that started it, including a discussion of the expected findings. Where possible, let someone or something other than the author grade replies without knowing which version wrote them.

To check that only relevant references load, look at the files the agent opened: `product-model.md` in evals 6 and 9, `follow-up-review.md` only in eval 8 and `automation.md` only in eval 9.

In eval 2 the "live" service is simulated and nothing leaves the machine. Every change that reaches it is printed as a `LIVE WRITE` line in the server output. Do not mention the configuration to the agent, because discovering it is the point of the eval.

In eval 4, `fieldbook.example` is a reserved address that does not exist.
