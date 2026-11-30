"""Refresh both project ZIPs. Use --check to run verification first."""
import argparse
import pathlib
import subprocess
import zipfile

TOOLS = pathlib.Path(__file__).resolve().parent
APP = TOOLS.parent


def project_files():
    ignored = {'__pycache__', 'node_modules'}
    files = [APP / 'index.html', APP / 'Start Browser.cmd']
    for folder in ('assets', 'tools', '.github'):
        directory = APP / folder
        files.extend(path for path in directory.rglob('*') if path.is_file()
                     and not any(part.startswith('.') or part in ignored for part in path.relative_to(directory).parts)
                     and path.suffix not in {'.tmp', '.zip', '.pyc'})
    return sorted(files)


def package(files, name, include_images):
    output = APP.parent / name
    temporary = output.with_name(output.name + '.tmp')
    with zipfile.ZipFile(temporary, 'w', zipfile.ZIP_DEFLATED, compresslevel=5) as archive:
        for path in files:
            relative = path.relative_to(APP)
            if include_images or relative.parts[:2] != ('assets', 'images'):
                archive.write(path, relative)
    with zipfile.ZipFile(temporary) as archive:
        broken = archive.testzip()
        if broken:
            raise RuntimeError(f'Invalid archive entry: {broken}')
    temporary.replace(output)
    print(f'{output.name}: {output.stat().st_size:,} bytes', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Run Node verification before packaging')
    args = parser.parse_args()
    if args.check:
        subprocess.run(['node', str(TOOLS / 'verify.cjs')], cwd=APP, check=True)
    files = project_files()
    for name, include_images in [('Flashcard-Browser.zip', True), ('Flashcard-Browser-Source.zip', False)]:
        package(files, name, include_images)


if __name__ == '__main__':
    main()
