# AGENTS.md

Instructions for agents and people working in this repository. It is a collection of independently installable skills that follow the [Agent Skills specification](https://agentskills.io/specification). If this file and the specification disagree, the specification wins.

For setup, commits, pull requests, and releases, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Rules

- Each skill lives in `skills/<skill-name>/` and works when that directory is copied elsewhere on its own. Never reference files outside it or depend on another skill.
- Use only frontmatter fields defined by the specification. Validation rejects any others.
- Write instructions that work in any compatible agent. Describe the action ("search the codebase") rather than naming one product's tool. If a step needs a vendor-specific feature, mark it as optional and give an alternative.
- Do not add placeholder, example, or generic skills. A skill must supply knowledge or a procedure that an agent lacks by default.
- Do not add dependencies or build tooling to the repository without a clear need.
- Never include credentials, personal data, or private hostnames.

## Create a skill

1. Check the [catalog](README.md#skill-catalog) for overlap. Extend an existing skill if it already covers the task.
2. Start from a real task: note the steps that worked, the corrections you made, and the facts the agent did not know.
3. Create `skills/<skill-name>/SKILL.md`. The directory name and `name` must match.

   ```markdown
   ---
   name: <skill-name>
   description: <What it does. Use when ...>
   license: MIT
   ---

   <Instructions>
   ```

4. Add `compatibility` only if the skill needs specific tools, packages, or network access.
5. Add evals, and tests if the skill has scripts. Both are described below.
6. Add the skill to the README catalog. The first skill replaces the "No skills" note with this table; later ones add a row:

   ```markdown
   | Skill | Description |
   | --- | --- |
   | [<skill-name>](skills/<skill-name>/) | <One-sentence summary> |
   ```

7. Add an entry under `Unreleased` in [CHANGELOG.md](CHANGELOG.md).
8. [Validate](#validate).

### Writing guidelines

- **Description:** agents use it to decide whether to load the skill. State what the skill does and when to use it, with words users are likely to type. The limit is 1,024 characters.
- **Body:** give steps, defaults, and known pitfalls. Leave out what a capable agent already knows. Keep `SKILL.md` under 500 lines.
- **References:** move detail that is only sometimes needed into `references/`, link it from `SKILL.md`, and say when to read it. Use paths relative to the skill root, one level deep.
- **Scripts:** never prompt for input. Support `--help`, print clear errors, exit non-zero on failure, and document any dependencies.

The Agent Skills guides cover [best practices](https://agentskills.io/skill-creation/best-practices), [descriptions](https://agentskills.io/skill-creation/optimizing-descriptions), and [scripts](https://agentskills.io/skill-creation/using-scripts) in more depth.

## Maintain a skill

- Read the whole skill before changing it, and keep the change focused.
- When behavior changes, update the evals, tests, catalog summary, and changelog with it.
- Renaming or removing a skill breaks existing installations. Treat it as a breaking change.
- When fixing a bug, first add an eval or test that reproduces it.

## Evaluate behavior

Evals show whether a skill improves an agent's results. Store them in `skills/<skill-name>/evals/evals.json`, using the format from the [Agent Skills evaluation guide](https://agentskills.io/skill-creation/evaluating-skills):

```json
{
  "skill_name": "<skill-name>",
  "evals": [
    {
      "id": 1,
      "prompt": "<A realistic user request>",
      "expected_output": "<What success looks like>",
      "files": ["evals/files/<input-file>"],
      "assertions": ["<A specific, observable result>"]
    }
  ]
}
```

`files` and `assertions` are optional. File paths are relative to the skill root. Start with two or three cases, including an edge case.

To run an eval:

1. Run the prompt in a fresh agent session with the skill installed.
2. Run it in another fresh session without the skill, or with its previous version.
3. Grade each assertion as pass or fail, citing evidence from the output.
4. Report the comparison, the agent, and the model in the pull request.

Keep run output in `eval-results/` at the repository root, which Git ignores. CI checks the format of eval files but does not run them, because that needs a model and gives variable results.

## Test scripts

Put tests in `skills/<skill-name>/tests/test_*.py`, using Python's built-in `unittest`. For scripts in other languages, call them with `subprocess` and check the exit code and output. Tests must run offline and must not change files outside a temporary directory.

## Validate

Complete the [development setup](CONTRIBUTING.md#development-setup) once, then run every check from the repository root:

```bash
./scripts/check.sh
```

It runs:

- the official [`skills-ref`](https://github.com/agentskills/agentskills/tree/main/skills-ref) validator on every skill
- repository checks: `SKILL.md` links, eval format, and catalog entries
- tests for the validator and for each skill's scripts

Then confirm that the skills CLI finds the skill:

```bash
npx skills add . --list
```

Do not report work as finished while a check fails. If you could not run a check, say so.
