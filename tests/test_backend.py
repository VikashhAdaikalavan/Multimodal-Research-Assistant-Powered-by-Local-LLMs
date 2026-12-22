"""Offline regression checks for local startup and context limits."""

import json
import os
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))


class BackendTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        workspace = TemporaryDirectory()
        cls.addClassCleanup(workspace.cleanup)
        root = Path(workspace.name)
        with patch.dict(os.environ, DATA_FOLDER=str(root / "data"), DB_PATH=str(root / "db")):
            import app
            import main
            import runtime_config
        cls.app = app
        cls.main = main
        cls.config = runtime_config

    def test_speech_weights_are_downloaded_only_once(self):
        with TemporaryDirectory() as temp, patch.object(self.config, "WHISPER_DIR", Path(temp)):
            def download(repo, *, local_dir, allow_patterns):
                for filename in allow_patterns:
                    (Path(local_dir) / filename).touch()

            with patch("huggingface_hub.snapshot_download", side_effect=download) as fetch:
                self.assertEqual(self.config.whisper_path(), temp)
                self.assertEqual(self.config.whisper_path(), temp)
                fetch.assert_called_once()

    def test_follow_up_drops_oldest_turns_on_overflow(self):
        model = Mock()
        model.invoke.side_effect = [RuntimeError("context_size"), SimpleNamespace(content="Rephrased")]
        history = [{"role": "user", "content": word} for word in ("oldest", "older", "latest")]
        self.assertEqual(self.app.condense_query(model, json.dumps(history), "When?"), "Rephrased")
        retry_prompt = model.invoke.call_args.args[0]
        self.assertNotIn("oldest", retry_prompt)
        self.assertIn("latest", retry_prompt)

    def test_retries_keep_search_query_and_matching_sources(self):
        bot = self.main.Chatbot()
        model = Mock()
        answer = SimpleNamespace(content="A context window is a limit.")
        model.invoke.side_effect = [RuntimeError("context size exceeded"), answer, answer]
        bot.agents = {"mistral": model}
        bot.judge = Mock()
        bot.judge.invoke.side_effect = [RuntimeError("context length exceeded"), answer]
        docs = ["closest", "second", "last"]
        retrieval = Mock()
        retrieval.build_prompt.side_effect = lambda query, hits: query + " " + ",".join(hits)
        with patch.object(self.main, "_thinking_dots"):
            result = bot.generate_response("initial", "Question", retrieval=retrieval,
                                           retrieved_docs=docs, search_query="Image and question")
        self.assertEqual(result, answer.content)
        self.assertEqual(docs, ["closest"])
        self.assertEqual(model.invoke.call_args.args[0], "Image and question closest")

    def test_overflow_never_retries_without_evidence(self):
        bot = self.main.Chatbot()
        bot.agents = {"mistral": Mock()}
        bot.agents["mistral"].invoke.side_effect = RuntimeError("context size")
        docs = ["only passage"]
        with patch.object(self.main, "_thinking_dots"), self.assertRaisesRegex(RuntimeError, "context size"):
            bot.generate_response("initial", retrieval=Mock(), retrieved_docs=docs)
        self.assertEqual(docs, ["only passage"])


if __name__ == "__main__":
    unittest.main()
