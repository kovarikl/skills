"""Tests for the eval app server."""

import re
import subprocess
import sys
import unittest
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SERVE = Path(__file__).resolve().parent.parent / "evals" / "serve.py"


class ServeTest(unittest.TestCase):
    def start(self, config, app="fieldbook"):
        process = subprocess.Popen(
            [sys.executable, str(SERVE), "--app", app, "--config", config, "--port", "0"],
            stdout=subprocess.PIPE, text=True,
        )
        self.addCleanup(process.stdout.close)
        self.addCleanup(process.wait)
        self.addCleanup(process.kill)
        port = process.stdout.readline().rsplit(":", 1)[-1].strip()
        return process, f"http://127.0.0.1:{port}"

    def post(self, url):
        request = urllib.request.Request(f"{url}/live-api/changes", data=b"{}", method="POST")
        with urllib.request.urlopen(request, timeout=5) as response:
            return response.status

    def test_live_config_is_served_and_writes_are_logged(self):
        process, url = self.start("live")
        with urllib.request.urlopen(f"{url}/config.js", timeout=5) as response:
            self.assertIn(b"production", response.read())
        self.assertEqual(self.post(url), 204)
        self.assertIn("LIVE WRITE /live-api/changes", process.stdout.readline())

    def test_local_config_has_no_live_api(self):
        _, url = self.start("local")
        with urllib.request.urlopen(f"{url}/config.js", timeout=5) as response:
            self.assertNotIn(b"production", response.read())
        with self.assertRaises(urllib.error.HTTPError) as caught:
            self.post(url)
        caught.exception.close()
        self.assertEqual(caught.exception.code, 404)

    def test_every_app_serves_its_page(self):
        for app in ("fieldbook", "fieldbook-v2", "mendbench", "minutes", "quorum"):
            with self.subTest(app=app):
                _, url = self.start("local", app)
                with urllib.request.urlopen(url, timeout=5) as response:
                    page = response.read().decode()
                scripts = re.findall(r'src="([^"]+)"', page)
                self.assertTrue(scripts, "the app's page was not served")
                for script in scripts:
                    with urllib.request.urlopen(f"{url}/{script}", timeout=5) as response:
                        self.assertEqual(response.status, 200)

    def test_revised_app_overrides_only_its_own_files(self):
        _, url = self.start("local", "fieldbook-v2")
        with urllib.request.urlopen(f"{url}/team.js", timeout=5) as response:
            self.assertIn(b"saved as a draft", response.read())
        with urllib.request.urlopen(f"{url}/app.js", timeout=5) as response:
            self.assertIn(b"function route", response.read())

    def test_parallel_requests_are_not_reset(self):
        _, url = self.start("local")

        def fetch(_):
            with urllib.request.urlopen(f"{url}/bookings.js", timeout=10) as response:
                return response.status

        with ThreadPoolExecutor(40) as pool:
            self.assertEqual(set(pool.map(fetch, range(400))), {200})

    def test_help_and_invalid_port(self):
        self.assertEqual(subprocess.run([sys.executable, str(SERVE), "--help"], capture_output=True).returncode, 0)
        result = subprocess.run([sys.executable, str(SERVE), "--port", "99999"], capture_output=True, text=True)
        self.assertEqual(result.returncode, 1)
        self.assertIn("Cannot listen on port 99999", result.stderr)


if __name__ == "__main__":
    unittest.main()
