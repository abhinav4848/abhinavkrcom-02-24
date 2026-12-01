"""Refresh both project ZIPs. Use --check to run verification first."""
import argparse
import pathlib
import subprocess
import zipfile

TOOLS = pathlib.Path(__file__).resolve().parent
REPOSITORY = TOOLS.parents[1]
REPOSITORY_APP = REPOSITORY / 'public_html/projects/sca-flashcards'
APP = REPOSITORY_APP if REPOSITORY_APP.is_dir() else TOOLS.parent
OUTPUT = REPOSITORY / 'local-only/packages' if REPOSITORY_APP.is_dir() else APP.parent


def project_files():
    files = [(APP / 'index.html', pathlib.Path('index.html'))]
    launcher = TOOLS / 'Start Browser.cmd' if REPOSITORY_APP.is_dir() else APP / 'Start Browser.cmd'
    files.append((launcher, pathlib.Path('Start Browser.cmd')))
    standalone = TOOLS / 'standalone/.github' if REPOSITORY_APP.is_dir() else APP / '.github'
    for directory, prefix in [(APP / 'assets', 'assets'), (TOOLS, 'tools'), (standalone, '.github')]:
        for source in directory.rglob('*'):
            relative = source.relative_to(directory)
            if not source.is_file() or any(part in {'__pycache__', 'node_modules', 'standalone'} for part in relative.parts):
                continue
            if source == launcher or source.suffix in {'.tmp', '.zip', '.pyc'}:
                continue
            files.append((source, pathlib.Path(prefix) / relative))
    return sorted(files, key=lambda item: item[1].as_posix())


def package(files, name, include_images):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    output = OUTPUT / name
    temporary = output.with_name(output.name + '.tmp')
    with zipfile.ZipFile(temporary, 'w', zipfile.ZIP_DEFLATED, compresslevel=5) as archive:
        for path, relative in files:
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
