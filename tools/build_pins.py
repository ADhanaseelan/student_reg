"""Builds src/data/pins/*.json: every PIN code with its state and place names, one file per first two digits.

Usage: python build_pins.py NEW.json.gz OLD.json
NEW is data/pincodes.json.gz from the npm package india-pincode (India Post directory, 2025).
OLD is pincodes.json from the npm package india-pincode-lookup (an earlier directory, which adds taluks and older district names).
"""
import collections, gzip, json, pathlib, re, sys

new, old = json.load(gzip.open(sys.argv[1])), json.load(open(sys.argv[2]))
STATES = {'THE DADRA AND NAGAR HAVELI AND DAMAN AND DIU': 'Dadra and Nagar Haveli and Daman and Diu'}
def title(v): return ' '.join(w if w == 'and' else w.capitalize() for w in v.lower().split())
def clean(v):
    v = re.sub(r'\(.*?\)', ' ', v)
    v = re.sub(r'\s+(B\.?O|S\.?O|H\.?O|G\.?P\.?O|NDSO|MDG|Division|HQ|Taluk)\.?\s*$', '', v.strip(), flags=re.I)
    v = re.sub(r'\s+', ' ', v).strip(' .,')
    return '' if v.upper() in ('NA', 'N/A', 'NULL') else (title(v) if v.isupper() or v.islower() else v)

pins = collections.defaultdict(lambda: {'state': collections.Counter(), 'main': [], 'rest': []})
for r in new:
    p = pins[r['p']]
    if r['s'] and r['s'] != 'NA': p['state'][STATES.get(r['s'], title(r['s']))] += 1
    p['main'].append(clean(r['i']))
    p['rest'] += [(r['t'] == 'BO', clean(r['o'])), (True, clean(r['v']))]
for r in old:
    p = pins[str(r['pincode'])]
    p['rest'] += [(True, clean(r['taluk'])), (True, clean(r['districtName'])), (True, clean(r['officeName']))]

files = collections.defaultdict(dict)
for pin, p in sorted(pins.items()):
    if not re.fullmatch(r'[1-9]\d{5}', pin): continue
    seen, names = set(), []
    # District first, then the larger offices, then the rest. The first names are shown as examples.
    for n in p['main'] + [n for _, n in sorted(p['rest'], key=lambda x: x[0])]:
        if n and n.lower() not in seen: seen.add(n.lower()); names.append(n)
    files[pin[:2]][pin] = [p['state'].most_common(1)[0][0] if p['state'] else ''] + names
out = pathlib.Path(__file__).parent.parent / 'src/data/pins'
for k, v in files.items(): (out / f'{k}.json').write_text(json.dumps(v, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(files), 'files', sum(map(len, files.values())), 'PIN codes')
