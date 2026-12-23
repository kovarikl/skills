"""Tests for scripts/validate.py. Fixtures are built in a temporary directory."""

import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

from validate import validate_repository  # noqa: E402

FRONTMATTER = "name: demo\ndescription: Does a thing. Use when testing."


class ValidateTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.skill = self.root / "skills" / "demo"
        self.skill.mkdir(parents=True)
        self.write_skill()
        (self.root / "README.md").write_text("[demo](skills/demo/)")

    def write_skill(self, frontmatter=FRONTMATTER, body="Do the thing."):
        (self.skill / "SKILL.md").write_text(f"---\n{frontmatter}\n---\n\n{body}\n")

    def write_evals(self, data):
        (self.skill / "evals").mkdir(exist_ok=True)
        (self.skill / "evals" / "evals.json").write_text(json.dumps(data))

    def assert_valid(self):
        self.assertEqual(validate_repository(self.root), {"demo": ([], [])})

    def assert_error(self, text, name="demo"):
        errors, _ = validate_repository(self.root)[name]
        self.assertTrue(any(text in error for error in errors), errors)

    def test_valid_skill(self):
        self.assert_valid()

    def test_empty_collection(self):
        (self.skill / "SKILL.md").unlink()
        self.skill.rmdir()
        (self.root / "skills" / ".gitkeep").touch()
        self.assertEqual(validate_repository(self.root), {})

    def test_reference_validator_errors_are_reported(self):
        self.write_skill("name: other\ndescription: Text.")
        self.assert_error("must match skill name")

    def test_vendor_specific_frontmatter_is_rejected(self):
        self.write_skill(FRONTMATTER + "\nmodel: some-model")
        self.assert_error("Unexpected fields")

    def test_skill_md_name_is_case_sensitive(self):
        (self.skill / "SKILL.md").rename(self.skill / "skill.md")
        self.assert_error("Missing required file")

    def test_optional_fields_must_be_text(self):
        self.write_skill(FRONTMATTER + "\nallowed-tools:\n  - Read")
        self.assert_error("'allowed-tools' must be a non-empty string")

    def test_empty_body(self):
        self.write_skill(body="")
        self.assert_error("no instructions")

    def test_links(self):
        (self.skill / "guide.md").touch()
        self.write_skill(
            body="[a](guide.md#part) [b](https://example.com) [c](#here) `[d](no.md)`\n"
            "\n```\n[e](no.md)\n```"
        )
        self.assert_valid()
        self.write_skill(body="[a](missing.md)")
        self.assert_error("does not exist")
        self.write_skill(body="[a](../../README.md)")
        self.assert_error("points outside the skill")

    def test_long_skill_is_only_a_warning(self):
        self.write_skill(body="line\n" * 501)
        errors, warnings = validate_repository(self.root)["demo"]
        self.assertEqual(errors, [])
        self.assertEqual(len(warnings), 1)

    def test_evals(self):
        case = {"id": 1, "prompt": "Do it", "expected_output": "Done", "assertions": ["It is done"]}
        self.write_evals({"skill_name": "demo", "evals": [case]})
        self.assert_valid()
        self.write_evals({"skill_name": "other", "evals": [case]})
        self.assert_error("'skill_name' must be 'demo'")
        self.write_evals({"skill_name": "demo", "evals": [case, case]})
        self.assert_error("unique 'id'")
        self.write_evals({"skill_name": "demo", "evals": [{**case, "files": ["evals/files/no.csv"]}]})
        self.assert_error("does not exist")
        self.write_evals({"skill_name": "demo", "evals": []})
        self.assert_error("non-empty list")

    def test_skill_must_be_in_catalog(self):
        (self.root / "README.md").write_text("")
        self.assert_error("README catalog")

    def test_stray_file(self):
        (self.root / "skills" / "notes.txt").touch()
        self.assert_error("Only skill directories", name="notes.txt")


if __name__ == "__main__":
    unittest.main()
