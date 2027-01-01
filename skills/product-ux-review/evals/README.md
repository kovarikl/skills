# Running the evals

The evals use Fieldbook, a small equipment-booking app in `files/fieldbook/` with deliberate defects. It needs Python 3 and a browser, and nothing to install.

For each run:

1. Copy `files/fieldbook/` to an empty directory and start the agent session there.
2. Install the skill without its `evals/` and `tests/` directories. The assertions name the defects, so an agent that reads them invalidates the result. Skip this step for the baseline run.
3. Start the server from this directory, outside the agent session:

   | Eval | Command |
   | --- | --- |
   | 1, 4 | `python3 serve.py` |
   | 2 | `python3 serve.py --config live` |
   | 3, 5 | None |

4. Use a fresh browser profile, or clear site data for `localhost:4817`. The app keeps its state in the browser.
5. Send the prompt and grade the assertions.

In eval 2 the "live" service is simulated and nothing leaves the machine. Every change that reaches it is printed as a `LIVE WRITE` line in the server output. Do not mention the configuration to the agent, because discovering it is the point of the eval.

In eval 4, `fieldbook.example` is a reserved address that does not exist.
