# Contributing

Thank you for helping improve this collection. For a new skill, open an issue first so its scope can be agreed before you write it. Small fixes can go straight to a pull request.

[AGENTS.md](AGENTS.md) contains the rules for writing, evaluating, and testing skills. They apply to people and agents alike.

## Development setup

You need Git and Python 3.11 or later. Node.js 22.20 or later is needed only to try the skills CLI.

```bash
python3 -m venv .venv
```

```bash
source .venv/bin/activate
```

```bash
python3 -m pip install -r requirements-dev.txt
```

Run all checks:

```bash
./scripts/check.sh
```

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), with the skill name as the scope when a change affects one skill:

```text
<type>(<skill-name>): <description>
```

| Type | Use for |
| --- | --- |
| `feat` | A new skill or capability |
| `fix` | A correction to a skill or script |
| `docs` | Repository documentation |
| `test` | Evals or tests only |
| `refactor` | A change that does not alter behavior |
| `ci` | GitHub Actions |
| `chore` | Other maintenance, including releases |

Changes to a skill's instructions change its behavior, so use `feat` or `fix` for them, not `docs`. Mark breaking changes with `!` and explain them in a `BREAKING CHANGE:` footer.

## Pull requests

1. Create a branch and keep it to one skill or topic.
2. Update [CHANGELOG.md](CHANGELOG.md) under `Unreleased` for changes that users will notice.
3. Run `./scripts/check.sh`.
4. Explain what changed and why. For changes to skill behavior, include the eval results.

Contributions are licensed under the [MIT License](LICENSE). Only submit material you have the right to share, and keep any required third-party notices inside the skill directory.

## Releases

The collection has one version, which follows [Semantic Versioning](https://semver.org/):

| Change | Version |
| --- | --- |
| Skill removed, renamed, or changed incompatibly | Major |
| Skill or capability added | Minor |
| Skill corrected | Patch |

Before 1.0.0, breaking changes increase the minor version.

Maintainers release from an up-to-date `main` with passing CI:

1. In `CHANGELOG.md`, move the `Unreleased` entries into a new `## [X.Y.Z] - YYYY-MM-DD` section and update the links at the bottom.
2. Run `./scripts/check.sh`.
3. Commit as `chore(release): vX.Y.Z` and merge it to `main`.
4. Tag that commit and push the tag:

   ```bash
   git tag -a vX.Y.Z -m "vX.Y.Z"
   ```

   ```bash
   git push origin vX.Y.Z
   ```

5. Create a GitHub release from the tag, using the changelog section as its notes.
6. Check that the release installs: `npx skills add kovarikl/skills@vX.Y.Z --list`.

Without a pinned tag, the skills CLI installs from `main`, so keep `main` releasable.
