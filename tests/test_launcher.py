"""Check Windows startup without launching a service."""

import os
import unittest
from unittest.mock import patch

import launcher


@patch.dict(os.environ, OLLAMA_HOST="")
@patch("launcher.subprocess.Popen")
class LauncherTests(unittest.TestCase):
    def test_reuses_running_service(self, spawn):
        with patch("launcher.ollama_ready", return_value=True):
            launcher.start_local_ollama()
        spawn.assert_not_called()

    def test_leaves_custom_server_alone(self, spawn):
        os.environ["OLLAMA_HOST"] = "http://localhost:11435"
        with patch("launcher.ollama_ready") as probe:
            launcher.start_local_ollama()
        probe.assert_not_called()
        spawn.assert_not_called()

    def test_starts_installed_service_and_checks_readiness(self, spawn):
        with (
            patch("launcher.ollama_ready", side_effect=[False, True]) as probe,
            patch("launcher.Path.is_file", return_value=False),
            patch("launcher.shutil.which", return_value="bin/ollama.exe"),
            patch("launcher.subprocess.CREATE_NO_WINDOW", 0, create=True),
        ):
            launcher.start_local_ollama()
        spawn.assert_called_once()
        self.assertEqual(spawn.call_args.args[0], ["bin/ollama.exe", "serve"])
        self.assertEqual(probe.call_count, 2)
