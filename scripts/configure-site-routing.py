"""Install the website's root routing while preserving hosting directives."""

import argparse
import base64
import os
from pathlib import Path
import re
import stat
import tempfile


BEGIN = b'# BEGIN abhinavkr website routing'
END = b'# END abhinavkr website routing'


def routing_block(source=None):
    if source is None:
        source = (Path(__file__).resolve().parent.parent / 'public_html/.htaccess').read_bytes()
    source = source.replace(b'\r\n', b'\n')
    if source.count(BEGIN) != 1 or source.count(END) != 1 or not source.startswith(BEGIN + b'\n') or not source.rstrip().endswith(END):
        raise RuntimeError('The source .htaccess must contain one complete managed routing block.')
    return source.rstrip() + b'\n'


def configure(root, check=False, routing=None):
    root = Path(root)
    if root.is_symlink():
        raise RuntimeError('The web root must be a regular directory.')
    root = root.resolve(strict=True)
    if not (root / 'homepage/index.htm').is_file():
        raise RuntimeError('Expected a web root containing homepage/index.htm.')
    target = root / '.htaccess'
    if target.is_symlink():
        raise RuntimeError('The root .htaccess must be a regular file.')
    existed = target.exists()
    original = target.read_bytes() if existed else b''
    if original.count(BEGIN) != original.count(END) or original.count(BEGIN) > 1:
        raise RuntimeError('The existing routing block needs review.')
    pattern = re.compile(rb'(?ms)^' + re.escape(BEGIN) + rb'\r?\n.*?^' + re.escape(END) + rb'\r?\n?')
    if BEGIN in original and not pattern.search(original):
        raise RuntimeError('The existing routing block needs review.')
    remaining = pattern.sub(b'', original)
    updated = routing_block(routing) + remaining
    if updated == original:
        print('Website routing already matches the published layout.')
        return
    if check:
        print('Website routing would be updated.')
        return
    descriptor, candidate = tempfile.mkstemp(prefix='.website-routing-', dir=root)
    try:
        with os.fdopen(descriptor, 'wb') as output:
            output.write(updated)
            output.flush()
            os.fsync(output.fileno())
        mode = stat.S_IMODE(target.stat().st_mode) if target.exists() else 0o644
        os.chmod(candidate, mode)
        if target.exists() != existed or (existed and target.read_bytes() != original):
            raise RuntimeError('The hosting configuration changed during publishing.')
        os.replace(candidate, target)
    finally:
        if os.path.exists(candidate):
            os.unlink(candidate)
    print('Updated root routing and preserved the hosting directives.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('document_root', type=Path)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--routing-base64', help='Source routing block when this script runs over SSH stdin')
    args = parser.parse_args()
    routing = base64.b64decode(args.routing_base64, validate=True) if args.routing_base64 else None
    configure(args.document_root, args.check, routing)
