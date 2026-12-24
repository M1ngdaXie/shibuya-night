"""把录音打包，并把所有文件合成一个可以直接发给别人的网页：python3 build.py → dist/shibuya-night.html"""
import base64
import json
import re
from pathlib import Path

root = Path(__file__).parent

# 录音转成 base64 写进 js/sounds.js：双击打开网页时浏览器不允许读取 mp3 文件
clips = {p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((root / "sounds").glob("*.mp3"))}
(root / "js" / "sounds.js").write_text(
    "// 由 build.py 从 sounds/ 生成，不要手改。来源与授权见 sounds/CREDITS.md\nconst SOUND_DATA = " + json.dumps(clips) + ";\n", "utf-8"
)

html = (root / "index.html").read_text("utf-8")
read = lambda path: (root / path).read_text("utf-8")
html = re.sub(r'<link rel="stylesheet" href="(.+?)" ?/?>', lambda m: f"<style>\n{read(m[1])}</style>", html)
html = re.sub(r'<script src="(.+?)"></script>', lambda m: f"<script>\n{read(m[1])}</script>", html)
out = root / "dist" / "shibuya-night.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, "utf-8")
print(f"{out}  {len(html) // 1024} KB")
