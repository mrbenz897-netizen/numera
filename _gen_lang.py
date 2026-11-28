#!/usr/bin/env python3
# Generates i18n-<lang>.js from en_flat.txt (key order + escaping) + TRANS dict.
import json, sys, io

LANG = sys.argv[1]
PART_FILES = [f"/home/user/calculator-site/_{LANG}_a.py",
              f"/home/user/calculator-site/_{LANG}_b.py"]

TRANS = {}
for pf in PART_FILES:
    try:
        ns = {}
        exec(open(pf, encoding="utf-8").read(), ns)
        TRANS.update(ns.get("TRANS", {}))
    except FileNotFoundError:
        pass

# read en_flat.txt for key order
order = []
for line in open("/tmp/en_flat.txt", encoding="utf-8"):
    line = line.rstrip("\n")
    if not line:
        continue
    k = line.split("=", 1)[0]
    order.append(k)

missing = [k for k in order if k not in TRANS]
out = io.StringIO()
out.write(f"/* Numera — {LANG} translations */\nI18N.{LANG} = {{\n")
for k in order:
    val = TRANS.get(k)  # fallback None -> use english
    if val is None:
        en_line = [l for l in open("/tmp/en_flat.txt", encoding="utf-8") if l.startswith(k+"=")]
        val = en_line[0].split("=", 1)[1] if en_line else ""
    out.write(f'{k}:{json.dumps(val, ensure_ascii=False)},\n')
out.write("};\n")

open(f"/home/user/calculator-site/i18n-{LANG}.js", "w", encoding="utf-8").write(out.getvalue())
print(f"{LANG}: {len(order)} keys written, {len(TRANS)} translated, {len(missing)} missing (fallback to en)")
if missing:
    print("  missing:", missing[:40])
