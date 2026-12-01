"""Install the website's root routing while preserving hosting directives."""

import argparse
import os
from pathlib import Path
import re
import stat
import tempfile


BEGIN = b'# BEGIN abhinavkr website routing'
END = b'# END abhinavkr website routing'


def routing_block():
    return r'''# BEGIN abhinavkr website routing
DirectoryIndex index.php index.html index.htm
RewriteEngine On

# Keep externally requested physical folders out of the public page address.
RewriteCond %{THE_REQUEST} "\s/+[^\s?]*homepage(?:[/\s?])"
RewriteCond %{REQUEST_URI} ^(.*)/homepage(?:/|$)
RewriteRule ^homepage/?(?:index\.htm)?$ %1/ [R=302,L]

RewriteCond %{THE_REQUEST} "\s/+[^\s?]*wordpress/"
RewriteCond %{REQUEST_URI} ^(.*)/wordpress/
RewriteRule ^wordpress/(blog|musings|personal|spsdarj)(?:/(.*))?$ %1/$1/$2 [R=302,L]

# Normalize blog directory URLs before mapping them to the physical folders.
RewriteCond %{REQUEST_URI} ^(.*/)(?:blog|musings|personal|spsdarj)$
RewriteRule ^(blog|musings|personal|spsdarj)$ %1$1/ [R=302,L]

RewriteRule ^(?:index\.html?|index\.php)?$ homepage/index.htm [L]
RewriteRule ^((?:css|image)(?:/.*)?)$ homepage/$1 [L]

# The filesystem check also permits local copies with blogs at the web root.
RewriteCond %{REQUEST_FILENAME} ^(.+?)/(?:blog|musings|personal|spsdarj)(?:/.*)?$
RewriteCond %1/wordpress/$1/index.php -f
RewriteRule ^(blog|musings|personal|spsdarj)(?:/(.*))?$ wordpress/$1/$2 [L]
# END abhinavkr website routing
'''.encode('utf-8')


def configure(root, check=False):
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
    updated = routing_block() + remaining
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
    args = parser.parse_args()
    configure(args.document_root, args.check)
