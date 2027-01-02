# Follow-up review

The question is whether the original problems are solved, and what the changes did to everything else.

## Establish the baseline

Find the earlier review, accepted findings, decisions, and the relevant commits, pull requests and changelog. Record the earlier and the current revision. Keep the earlier finding IDs and continue their numbering for new ones. If there is no trustworthy baseline, say so and do a fresh review.

Treat claims such as "fixed" in a changelog, commit or issue as something to verify. If the source contains a fix but you cannot match the running build to it, report the fix as implemented and the deployed behavior as unverified.

## Check each finding

Repeat the original scenario when it is safe. Judge the user's problem, not whether the original recommendation was followed: a different solution can resolve it, and the recommended one can fail to. Then give one status:

| Status | Meaning |
| --- | --- |
| Resolved and verified | The original scenario now works. |
| Partially resolved | Part of the problem, or some of the places it occurs, remains. Say which. |
| Still present | The scenario fails as before. |
| Replaced | The original problem is gone, but the change caused a different one. |
| Regressed | It had been fixed or working, and fails again. |
| No longer applicable | The feature or need is gone. |
| Unable to verify | Say what is missing. |

## Look around the changes

Read what changed, including changes nobody announced. List other callers of each changed rule or component and try the neighboring actions and roles. Recheck the behavior that the earlier review said to preserve.

## Report

Put a compact table after the verdict: finding ID, status and evidence in a few words. Credit real improvements. Write full findings only for what remains, regressed or is new, so that resolved problems do not read as current defects. State any change in priority, and use "First change" for the most valuable next iteration.
