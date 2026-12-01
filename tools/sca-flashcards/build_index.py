"""Build the browser from original cards, OCR source and shared configuration.

Python 3 standard library only. Original image bytes are never modified.
"""
import collections
import hashlib
import json
import pathlib
import re
import shutil

TOOLS = pathlib.Path(__file__).resolve().parent
REPOSITORY = TOOLS.parents[1]
REPOSITORY_APP = REPOSITORY / 'public_html/projects/sca-flashcards'
APP = REPOSITORY_APP if REPOSITORY_APP.is_dir() else TOOLS.parent
ASSETS = APP / 'assets'
DATA = ASSETS / 'data'
IMAGES = ASSETS / 'images'
OCR = ASSETS / 'ocr'
ORIGINALS = REPOSITORY / 'local-only/flashcard-originals' if REPOSITORY_APP.is_dir() else APP.parent / 'Original filenames'


def encode_json(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def write_atomic(path, content):
    temporary = path.with_name(path.name + '.tmp')
    temporary.write_text(content, encoding='utf-8', newline='\n')
    temporary.replace(path)


def normalize(value):
    return re.sub(r'[^a-z0-9]+', ' ', value.lower()).strip()


def contains(title, term):
    title, term = normalize(title), normalize(term)
    return f' {term} ' in f' {title} ' if len(term) <= 3 else term in title


def classify(title, groups):
    return [name for name, terms in groups.items() if any(contains(title, term) for term in terms)]


def clean_ocr_lines(lines, width, height, settings):
    """Exclude source credits and branding without filtering clinical vocabulary."""
    cleaned = []
    for line in lines:
        compact = re.sub(r'[^a-z0-9]', '', line['text'].lower())
        if compact in {'arora', 'canpasswillpass', 'notformedicaladvice'}:
            continue
        if re.fullmatch(r'[oc]?aroramedicaleducation', compact) or compact.startswith('sourcedetails'):
            continue
        words = line.get('words', [])
        is_logo_caption = words and (
            min(word['y'] for word in words) >= height * settings['footerTopRatio']
            and max(word['x'] + word['w'] for word in words) <= width * settings['logoRightRatio']
        )
        if not is_logo_caption:
            cleaned.append({
                'text': re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', line['text']),
                'words': words,
            })
    return cleaned


def load_ocr(source, config):
    rows = [json.loads(line) for line in source.read_text(encoding='utf-8-sig').splitlines() if line.strip()]
    removed = 0
    for row in rows:
        before = row.get('lines', [])
        row['lines'] = clean_ocr_lines(
            before, row.get('width', config['display']['defaultImageWidth']),
            row.get('height', config['display']['defaultImageHeight']), config['ocr'],
        )
        removed += len(before) - len(row['lines'])
        row['text'] = '\n'.join(line['text'] for line in row['lines'])
    return rows, removed


def natural_key(path):
    return [int(part) if part.isdigit() else part for part in re.split(r'(\d+)', str(path).lower())]


def original_images(sections):
    for section in sections:
        folder = ORIGINALS / section
        if not folder.is_dir():
            raise SystemExit(f'Original card folder is missing: {folder}')
        for path in sorted(folder.rglob('*'), key=natural_key):
            if path.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp'}:
                continue
            if any('duplicate' in part.lower() for part in path.relative_to(folder).parts[:-1]):
                continue
            yield section, path


def build_card(path, section, digest, row, config):
    title = re.sub(r'^\d+[a-z]?\.\s*', '', path.stem)
    topic = re.sub(r'\s*\([a-z]\)\s*$', '', title, flags=re.I)
    topic = re.sub(r'\s+(?:management|presentation|diagnosis|treatment|features|investigations)(?:\b.*)?$', '', topic, flags=re.I)
    number = re.match(r'^(\d+[a-z]?)\.', path.stem)
    display = config['display']
    height = row.get('height', display['defaultImageHeight'])
    body_bottom = max((word['y'] + word['h'] for line in row['lines'] for word in line['words']), default=0)
    return {
        'id': digest[:20], 'title': title, 'number': number.group(1) if number else '',
        'section': section, 'topic': normalize(topic),
        'concepts': classify(title, config['concepts']),
        'systems': classify(title, config['systems']),
        'image': (IMAGES / f'{digest[:20]}{path.suffix.lower()}').relative_to(APP).as_posix(),
        'source': path.relative_to(ORIGINALS).as_posix(), 'text': row['text'],
        'width': row.get('width', display['defaultImageWidth']), 'height': height,
        'displayHeight': min(height, max(round(height * display['cropRatio']), body_bottom + display['cropTextMargin'])),
        'contents': 'contents' in title.lower(),
    }


def build_catalog(rows, config):
    by_hash = {row['sha256']: row for row in rows if row.get('sha256')}
    cards, assets, missing = [], [], []
    for section, path in original_images(config['sections']):
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        row = by_hash.get(digest)
        if not row or not row.get('text'):
            missing.append(str(path))
            continue
        card = build_card(path, section, digest, row, config)
        cards.append(card)
        assets.append((path, card, row['lines']))
    if missing:
        raise SystemExit('Missing OCR; no index written:\n' + '\n'.join(missing))
    if not cards:
        raise SystemExit('No flashcards found; no index written.')
    catalog = {'version': 1, 'sections': config['sections'], 'systems': list(config['systems']),
               'count': len(cards), 'cards': cards}
    return catalog, assets


def write_outputs(catalog, assets, rows, source, config):
    for folder in (IMAGES, OCR, DATA):
        folder.mkdir(parents=True, exist_ok=True)
    for original, card, lines in assets:
        image = APP / card['image']
        if not image.exists():
            shutil.copy2(original, image)
        detail = encode_json({'lines': lines})
        write_atomic(OCR / f"{card['id']}.js",
                     f"window.SCA_OCR=window.SCA_OCR||{{}};window.SCA_OCR['{card['id']}']={detail};")
    encoded_catalog = encode_json(catalog)
    write_atomic(TOOLS / 'catalog.json', encoded_catalog)
    write_atomic(DATA / 'catalog.js', 'window.SCA_CATALOG=' + encoded_catalog + ';')
    write_atomic(DATA / 'config.js', 'window.SCA_CONFIG=' + encode_json(config) + ';\n')
    write_atomic(source, '\n'.join(encode_json(row) for row in rows) + '\n')


def main():
    config = json.loads((TOOLS / 'config.json').read_text(encoding='utf-8'))
    source = TOOLS / 'ocr-source.jsonl'
    rows, removed = load_ocr(source, config)
    catalog, assets = build_catalog(rows, config)
    write_outputs(catalog, assets, rows, source, config)
    print(json.dumps({
        'indexed': catalog['count'], 'full_text_characters': sum(len(card['text']) for card in catalog['cards']),
        'footer_lines_removed': removed,
        'sections': dict(collections.Counter(card['section'] for card in catalog['cards'])),
        'missing_ocr': [],
    }, indent=2))


if __name__ == '__main__':
    main()
