# Full report sections

Add sections to the default report, after the prioritized findings and before scope and limits. Use only those that tell the reader something the findings do not. Refer to findings by ID instead of repeating them. For a deep review delivered in chat, two or three sections are usually enough. For an explicit full report or a handoff, consider all of them.

1. **Product and users.** The core promise in one sentence, the primary users, the real process compared with the one the app supports, and the assumptions behind the review.
2. **Journey walkthroughs.** For each journey: the entry point, actual path, friction, consequence, final state and a proposed improved path.
3. **Structure.** Only where structural change is justified: missing concepts or relationships, states to separate, handoffs, unnecessary upkeep, and the proposed primary flows, with a concrete example in the product's own terms. Say what to remove, merge, rename, move or leave alone. Give the alternative you rejected.
4. **Copy table.** Current text, proposed text, the context or condition in which it applies, and the reason.
5. **Implementation backlog.** Finding IDs, dependencies, rough relative effort, confidence, overlap with existing work, migration and regression risks. Separate immediate corrections, structural improvements, experiments and longer-term opportunities. The last two are options, not commitments.
6. **Validation.** Hypotheses that need people and how to test them. Label proposed targets as targets, not results.

For a Markdown handoff, write one self-contained file. State the reviewed revision and environment at the top, so an implementer who has not seen the conversation can act on it. Keep observed facts, decisions the user has approved, proposed changes and open questions visibly separate. Do not present a proposal as approved.
