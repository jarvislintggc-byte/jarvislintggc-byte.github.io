from pathlib import Path
from html.parser import HTMLParser
import html
import re
import json
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent


class Meta(HTMLParser):
    def __init__(self):
        super().__init__()
        self.keys = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'meta':
            key = attrs.get('property', attrs.get('name', ''))
            if key.startswith(('og:', 'twitter:')):
                self.keys.append(key)


class MaintenanceTests(unittest.TestCase):
    def test_home_share_metadata_is_unambiguous(self):
        for name in ['index.html', 'zh/index.html', 'ja/index.html']:
            with self.subTest(page=name):
                parser = Meta()
                parser.feed((ROOT / name).read_text(encoding='utf-8').split('</head>')[0])
                self.assertEqual(len(parser.keys), len(set(parser.keys)))
                self.assertIn('og:image', parser.keys)
                self.assertIn('twitter:card', parser.keys)


    def test_shared_portfolio(self):
        source = (ROOT / "portfolio-content.js").read_text(encoding="utf-8")
        data = json.loads(source.split(" = ", 1)[1].strip().removesuffix(";"))
        pages = [ROOT / "index.html", *(ROOT / "projects").rglob("index.html")]
        for file in pages:
            with self.subTest(page=file.relative_to(ROOT)):
                page = file.read_text(encoding="utf-8")
                for script in ("portfolio.js", "portfolio-content.js"):
                    self.assertEqual(page.count(f'<script src="/{script}?'), 1)
                self.assertNotIn("function installExperience(", page)
        home = pages[0].read_text(encoding="utf-8")
        self.assertEqual(home.count('id="main"'), 1)
        self.assertEqual(home.count("data-framer-root="), 1)
        for n in range(1, 6):
            self.assertEqual(home.count(f'id="section-{n}"'), 1)
        initial = home.split('<div id="main"', 1)[1].split("<script>", 1)[0]
        initial_text = html.unescape(re.sub("<[^>]*>", "", initial))
        for key, value in data["paragraphSets"]["zh-Hant"].items():
            with self.subTest(paragraph=key):
                self.assertIn(value, initial_text)
        for lang in ("en", "ja"):
            self.assertEqual(data["paragraphSets"][lang].keys(), data["paragraphSets"]["zh-Hant"].keys())
        for item in data["articles"]:
            self.assertEqual(initial.count(f'data-apex-article="{item["id"]}"'), 1, item["id"])


if __name__ == '__main__':
    unittest.main()
