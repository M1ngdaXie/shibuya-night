"""把所有文件合成一个可以直接发给别人的网页：python3 build.py → dist/shibuya-night.html"""
import re
from pathlib import Path

root = Path(__file__).parent

html = (root / "index.html").read_text("utf-8")
read = lambda path: (root / path).read_text("utf-8")
html = re.sub(r'<link rel="stylesheet" href="(.+?)" ?/?>', lambda m: f"<style>\n{read(m[1])}</style>", html)
html = re.sub(r'<script src="(.+?)"></script>', lambda m: f"<script>\n{read(m[1])}</script>", html)
out = root / "dist" / "shibuya-night.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, "utf-8")
print(f"{out}  {len(html) // 1024} KB")
