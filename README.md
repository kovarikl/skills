# Skills

[![Validate](https://github.com/kovarikl/skills/actions/workflows/validate.yml/badge.svg)](https://github.com/kovarikl/skills/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Reusable agent skills for software engineering, architecture, development workflows, and automation.

Every skill follows the open [Agent Skills specification](https://agentskills.io/specification), so it works with Claude Code, Codex, and [other compatible agents](https://agentskills.io/clients). Each one is self-contained: install only what you need.

## Skill catalog

| Skill | Description |
| --- | --- |
| [product-ux-review](skills/product-ux-review/) | Review an app hands-on, from source, or both, for product fit, usability, end-to-end flows, wording and accessibility, with prioritized fixes. |

## Installation

The [skills CLI](https://github.com/vercel-labs/skills) installs skills for any agent it supports. It requires Node.js 22.20 or later.

List the available skills:

```bash
npx skills add kovarikl/skills --list
```

Install one skill into the current project. The CLI asks which agents to install it for:

```bash
npx skills add kovarikl/skills --skill <skill-name>
```

Common options:

| Option | Effect |
| --- | --- |
| `--agent claude-code --agent codex` | Install for specific agents |
| `--global` | Install for your user account instead of the current project |
| `--copy` | Copy files instead of creating symlinks |
| `--yes` | Skip confirmation prompts |

To pin a [release](https://github.com/kovarikl/skills/releases), add its tag: `kovarikl/skills@<tag>`.

Update or remove installed skills:

```bash
npx skills update
```

```bash
npx skills remove <skill-name>
```

### Manual installation

Copy `skills/<skill-name>/` into the directory your agent reads skills from. For a project, that is `.claude/skills/` for Claude Code and `.agents/skills/` for Codex. For other agents, see their documentation.

Skills can instruct an agent to run commands. Review a skill before you install it.

## Repository structure

```text
.
├── skills/
│   └── <skill-name>/
│       ├── SKILL.md            # Required: metadata and instructions
│       ├── scripts/            # Optional: code the agent runs
│       ├── references/         # Optional: documentation loaded on demand
│       ├── assets/             # Optional: templates and other resources
│       ├── evals/evals.json    # Behavioral evaluations
│       └── tests/              # Tests for scripts/
├── scripts/
│   ├── check.sh                # Runs every check, locally and in CI
│   └── validate.py             # Validates all skills
├── tests/                      # Tests for the validator
├── AGENTS.md                   # How to create, maintain, and validate skills
├── CONTRIBUTING.md             # Contribution and release process
└── CHANGELOG.md
```

## Contributing

Bug reports, improvements, and new skills are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the process and [AGENTS.md](AGENTS.md) for the skill authoring rules.

## License

[MIT](LICENSE)
