"""Run after editing the lesson data file in data/: renames it to the hash of its content
and updates index.html and sw.js, so phones download it again only when it changed."""
import hashlib, os, re
f = [x for x in os.listdir('data') if x.startswith('d-')]
assert len(f) == 1, f
old = f[0]; s = open('data/' + old, 'rb').read()
new = 'd-' + hashlib.sha1(s).hexdigest()[:10] + '.js'
if new != old:
    os.rename('data/' + old, 'data/' + new)
    for p in ('index.html', 'sw.js'):
        t = open(p, encoding='utf8').read().replace('data/' + old, 'data/' + new)
        open(p, 'w', encoding='utf8').write(t)
print(new)
