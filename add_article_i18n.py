import json, re

files = ['article_i18n_ci.json', 'article_i18n_gp.json', 'article_i18n_hz.json', 'article_i18n_ct.json']
all_keys = {}
for fn in files:
    with open(fn, 'r', encoding='utf-8') as f:
        data = json.load(f)
    for k, vals in data.items():
        if len(vals) != 4:
            raise SystemExit(f"ERROR: {fn} key {k} has {len(vals)} values, expected 4")
        all_keys[k] = vals

with open('i18n.js', 'r', encoding='utf-8') as f:
    content = f.read()

lang_pattern = re.compile(r'(en:\{|ar:\{|de:\{|fr:\{)')
matches = list(lang_pattern.finditer(content))
for i in range(len(matches) - 1, -1, -1):
    insert_pos = matches[i].end()
    lang_idx = i
    lines = []
    for key, vals in all_keys.items():
        val = vals[lang_idx]
        val_escaped = val.replace('\\', '\\\\').replace('"', '\\"')
        lines.append(f'  {key}:"{val_escaped}",')
    block = '\n' + '\n'.join(lines) + '\n'
    content = content[:insert_pos] + block + content[insert_pos:]
    print(f"Inserted lang block {i} ({len(all_keys)} keys)")

with open('i18n.js', 'w', encoding='utf-8') as f:
    f.write(content)
print(f"DONE: inserted {len(all_keys)} article keys x 4 langs")
