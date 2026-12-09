"""Compile a local, review-only gallery from saved original and revised images."""
import html
import json
import sys
from pathlib import Path

directory = Path(sys.argv[1]).resolve()
manifest = json.loads((directory / 'manifest.json').read_text())
esc = html.escape
title = f"Level {manifest['level']} Chapter {manifest['chapter']} — Figure corrections"
css = '''*{box-sizing:border-box}body{margin:0;background:#f4f1ea;color:#213d43;font:16px/1.5 system-ui,sans-serif}header{padding:28px max(22px,calc((100vw - 1380px)/2));background:#213d43;color:#fff}h1{margin:8px 0;font-size:30px}header p{max-width:900px}header a{color:#fff}.status{color:#fbdba4;font-size:14px;font-weight:700}nav{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}nav a{padding:6px 12px;border:1px solid #b4cbc8;border-radius:8px;text-decoration:none}main{max-width:1428px;margin:auto;padding:24px}article{scroll-margin-top:18px;margin:0 0 44px;background:#fff;border:1px solid #d2d8d3;border-radius:12px;overflow:hidden}.heading{padding:18px 22px}h2{margin:0;font-size:22px}.heading p{margin:6px 0 0}.compare{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:0 14px 14px}figure{margin:0;min-width:0}figcaption{font-size:13px;font-weight:700;margin:0 0 8px}img{display:block;width:100%;aspect-ratio:3/2;object-fit:contain;background:#eee}footer{padding:24px;text-align:center;color:#506265}@media(max-width:750px){.compare{grid-template-columns:1fr}header{padding:22px}main{padding:14px}h1{font-size:25px}}'''
parts = [f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title)}</title><style>{css}</style>']
parts.append(f'<header><div class="status">REVIEW ONLY · NOT INSERTED</div><h1>{esc(title)}</h1><p>{manifest["imagesRevised"]} revised figures. Compare each original with the revision; open either image for its full-size file. Lesson text, saved artwork references and student data are unchanged.</p><p>Created with built-in imagegen. <a href="prompts.json">Prompts</a> · <a href="manifest.json">Saved files and hashes</a></p><nav>')
for lesson in sorted({i['lesson'] for i in manifest['items']}):
    parts.append(f'<a href="#lesson-{lesson}">Lesson {lesson}</a>')
parts.append('</nav></header><main>')
seen = set()
for item in manifest['items']:
    anchor = f"lesson-{item['lesson']}" if item['lesson'] not in seen else f"lesson-{item['lesson']}-{item['key']}"
    seen.add(item['lesson'])
    label = f"Lesson {item['lesson']} · {item['label']}"
    parts.append(f'<article id="{anchor}"><div class="heading"><h2>{esc(label)}</h2><p>{esc(item["title"])}</p>')
    if item.get('sentence'):
        parts.append(f'<p>{esc(item["sentence"])}</p>')
    if item.get('reviewNote'):
        parts.append(f'<p>{esc(item["reviewNote"])}</p>')
    parts.append('</div><div class="compare">')
    for key, caption in [('before', 'Original'), ('after', 'Revised preview' if item['status'] != 'unchanged-reference' else 'Current — retained for context')]:
        url = esc(item[key], quote=True)
        parts.append(f'<figure><figcaption>{caption}</figcaption><a href="{url}" target="_blank"><img loading="lazy" src="{url}" alt="{esc(label, quote=True)} — {caption}"></a></figure>')
    parts.append('</div></article>')
parts.append('</main><footer>Preview files only. No images have been uploaded or inserted into lessons.</footer></html>')
(directory / 'index.html').write_text('\n'.join(parts))
print(f"Built review gallery: {len(manifest['items'])} comparisons")
