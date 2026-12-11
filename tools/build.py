#!/usr/bin/env python3
"""Website product name, in one place.

site.json holds the name. The pages are plain static files (GitHub Pages, no build server), so this script
writes the name into them: it replaces the name the pages use now (tools/site-applied.json) with the name in
site.json, in every text file, and renames the product folder (/<old slug>/ -> /<new slug>/). It also bumps the
?v= asset version so browsers load the new files.

Safe by default: without --apply it only lists what would change (dry run). Running it twice changes nothing.
Usage:  python3 tools/build.py            (dry run)
        python3 tools/build.py --apply    (write the changes)
"""
import json, os, re, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG = os.path.join(ROOT, 'site.json')
APPLIED = os.path.join(ROOT, 'tools', 'site-applied.json')
TEXT_EXT = ('.html', '.css', '.js', '.txt', '.md', '.json', '.xml', '.svg')
TEXT_NAMES = ('LICENSE',)   # text files without an extension
SKIP_DIRS = {'.git'}
SKIP_FILES = {CONFIG, APPLIED}
SLUG_OK = re.compile(r'^[a-z0-9][a-z0-9-]*$')


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def variants(old, new):
    """Pairs to replace: Name, lower-case slug, UPPER CASE."""
    return [(old['name'], new['name']), (old['slug'], new['slug']), (old['name'].upper(), new['name'].upper())]


def main(apply):
    new, old = load(CONFIG), load(APPLIED)
    if not new.get('name') or not SLUG_OK.match(new.get('slug', '')):
        sys.exit('site.json needs "name" and a "slug" made of lower-case letters, digits and hyphens.')
    if (new['name'], new['slug']) == (old['name'], old['slug']):
        print('Nothing to do: the pages already use', new['name']); return
    pairs = [p for p in variants(old, new) if p[0] != p[1]]
    version = datetime.datetime.now().strftime('%Y%m%d-%H%M')   # new every run, so browsers reload the files
    changed = 0
    for d, dirs, files in os.walk(ROOT):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for fn in files:
            p = os.path.join(d, fn)
            if p in SKIP_FILES or not (fn.lower().endswith(TEXT_EXT) or fn in TEXT_NAMES) or p == os.path.abspath(__file__): continue
            with open(p, encoding='utf-8') as f: s = f.read()
            t = s
            for a, b in pairs: t = t.replace(a, b)
            t = re.sub(r'\?v=\d{8}-\d+', '?v=' + version, t) if t != s or '?v=' in t else t
            if t != s:
                changed += 1
                print(('write  ' if apply else 'would write  ') + os.path.relpath(p, ROOT))
                if apply:
                    with open(p, 'w', encoding='utf-8') as f: f.write(t)
    src, dst = os.path.join(ROOT, old['slug']), os.path.join(ROOT, new['slug'])
    if old['slug'] != new['slug'] and os.path.isdir(src):
        if os.path.exists(dst): sys.exit(f'Stop: folder {new["slug"]}/ already exists. Move it away and run again.')
        print(('rename ' if apply else 'would rename ') + f'{old["slug"]}/ -> {new["slug"]}/')
        if apply: os.rename(src, dst)
    if apply:
        with open(APPLIED, 'w', encoding='utf-8') as f:
            json.dump({'_note': old.get('_note', ''), 'name': new['name'], 'slug': new['slug']}, f, indent=2, ensure_ascii=False); f.write('\n')
        print(f'Done: {changed} files now say {new["name"]}. Commit and push to publish.')
    else:
        print(f'Dry run: {changed} files would change. Run with --apply to write them.')


if __name__ == '__main__':
    main('--apply' in sys.argv)
