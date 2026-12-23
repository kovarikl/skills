#!/usr/bin/env python3
"""Validate every skill in skills/.

Specification compliance is delegated to the official reference validator
(skills-ref). The checks below cover only what it does not: a few gaps in its
type checking, and this repository's own conventions.
"""

import json
import re
import sys
from pathlib import Path

try:
    from skills_ref import validate as validate_spec
    from skills_ref.parser import parse_frontmatter
except ImportError:
    sys.exit("skills-ref is not installed. Run: python3 -m pip install -r requirements-dev.txt")

REPO_ROOT = Path(__file__).resolve().parent.parent
MAX_SKILL_LINES = 500

CODE = re.compile(r"^(```|~~~).*?^\1|`[^`\n]+`", re.MULTILINE | re.DOTALL)
LINK = re.compile(r"\]\(<?([^)>\s]+)")
EXTERNAL = re.compile(r"[a-z][a-z0-9+.-]*:|#|//", re.IGNORECASE)


def is_text(value):
    return isinstance(value, str) and bool(value.strip())


def check_path(skill_dir, target):
    """Return a problem with a bundled path, or None if it is usable."""
    root = skill_dir.resolve()
    path = (root / target).resolve()
    if not path.is_relative_to(root):
        return f"'{target}' points outside the skill, so it breaks once installed"
    if not path.exists():
        return f"'{target}' does not exist"
    return None


def check_skill_md(skill_dir):
    """Return (errors, warnings) for a SKILL.md that passed the reference validator."""
    errors, warnings = [], []
    text = (skill_dir / "SKILL.md").read_text(encoding="utf-8")
    metadata, body = parse_frontmatter(text)

    for field in ("license", "compatibility", "allowed-tools"):
        if field in metadata and not is_text(metadata[field]):
            errors.append(f"Field '{field}' must be a non-empty string")
    if not isinstance(metadata.get("metadata", {}), dict):
        errors.append("Field 'metadata' must be a mapping")
    if not body:
        errors.append("SKILL.md has no instructions after the frontmatter")

    for target in LINK.findall(CODE.sub("", body)):
        if EXTERNAL.match(target):
            continue
        problem = check_path(skill_dir, target.split("#")[0])
        if problem:
            errors.append(f"SKILL.md link {problem}")

    lines = len(text.splitlines())
    if lines > MAX_SKILL_LINES:
        warnings.append(f"SKILL.md has {lines} lines; the specification recommends under {MAX_SKILL_LINES}")
    return errors, warnings


def check_evals(skill_dir):
    """Check the shape of evals/evals.json, if the skill has one."""
    path = skill_dir / "evals" / "evals.json"
    if not path.exists():
        return []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as error:
        return [f"evals.json is not valid JSON: {error}"]
    if not isinstance(data, dict):
        return ["evals.json must contain an object"]

    errors = []
    if data.get("skill_name") != skill_dir.name:
        errors.append(f"evals.json 'skill_name' must be '{skill_dir.name}'")
    evals = data.get("evals")
    if not isinstance(evals, list) or not evals:
        return errors + ["evals.json 'evals' must be a non-empty list"]

    seen = []
    for index, case in enumerate(evals):
        where = f"evals.json evals[{index}]"
        if not isinstance(case, dict):
            errors.append(f"{where} must be an object")
            continue
        case_id = case.get("id")
        if case_id is None or case_id in seen:
            errors.append(f"{where} needs a unique 'id'")
        seen.append(case_id)
        for field in ("prompt", "expected_output"):
            if not is_text(case.get(field)):
                errors.append(f"{where} needs a non-empty '{field}'")
        for field in ("files", "assertions"):
            values = case.get(field, [])
            if not isinstance(values, list) or not all(is_text(value) for value in values):
                errors.append(f"{where} '{field}' must be a list of non-empty strings")
            elif field == "files":
                problems = (check_path(skill_dir, value) for value in values)
                errors.extend(f"{where} file {problem}" for problem in problems if problem)
    return errors


def validate_skill(skill_dir):
    """Return (errors, warnings) for one skill directory."""
    # Checked by exact name: skills-ref also accepts skill.md, but the
    # specification does not.
    if "SKILL.md" not in [entry.name for entry in skill_dir.iterdir()]:
        return ["Missing required file: SKILL.md"], []

    errors, warnings = list(validate_spec(skill_dir)), []
    if not errors:
        errors, warnings = check_skill_md(skill_dir)
    return errors + check_evals(skill_dir), warnings


def validate_repository(root):
    """Return {skill name: (errors, warnings)} for every entry in skills/."""
    readme = (root / "README.md").read_text(encoding="utf-8")
    results = {}
    for entry in sorted((root / "skills").iterdir()):
        if not entry.is_dir():
            if not entry.name.startswith("."):
                results[entry.name] = (["Only skill directories belong in skills/"], [])
            continue
        errors, warnings = validate_skill(entry)
        if f"](skills/{entry.name}/)" not in readme:
            errors.append(f"Not in the README catalog; add a link to skills/{entry.name}/")
        results[entry.name] = (errors, warnings)
    return results


def main():
    results = validate_repository(REPO_ROOT)
    if not results:
        print("No skills to validate: skills/ is empty.")
        return 0

    failed = 0
    for name, (errors, warnings) in results.items():
        failed += bool(errors)
        print(f"{'FAIL' if errors else 'ok  '} {name}")
        for message in errors:
            print(f"     error: {message}")
        for message in warnings:
            print(f"     warning: {message}")
    print(f"\n{len(results)} checked, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
