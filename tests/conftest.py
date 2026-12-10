import importlib
import os
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("CYBER_DB_PATH", str(tmp_path / "test.db"))
    monkeypatch.setenv("CYBER_AI_ENABLED", "0")
    monkeypatch.setenv("CYBER_PUBLIC", "0")
    monkeypatch.setenv("GEMINI_API_KEY", "")

    sys.modules.pop("app", None)
    module = importlib.import_module("app")
    module.app.config.update(TESTING=True)

    with module.app.test_client() as test_client:
        test_client.module = module
        yield test_client
