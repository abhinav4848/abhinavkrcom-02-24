"""Check that repeated homepage publication preserves hosting configuration."""

from contextlib import redirect_stdout
import io
from pathlib import Path
import runpy
import tempfile
import unittest


configure = runpy.run_path(str(Path(__file__).with_name('configure-site-routing.py')))['configure']


class RoutingConfigurationTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)
        (self.root / 'homepage').mkdir()
        (self.root / 'homepage/index.htm').write_text('Homepage')
        self.target = self.root / '.htaccess'
        self.hosting = b'# cPanel handler\r\nAddHandler application/x-httpd-ea-php84___lsphp .php\r\n'
        self.target.write_bytes(self.hosting)

    def configure(self, **options):
        with redirect_stdout(io.StringIO()):
            configure(self.root, **options)

    def test_repeat_publication_preserves_hosting_directives(self):
        self.configure()
        first = self.target.read_bytes()
        self.assertTrue(first.endswith(self.hosting))
        self.assertEqual(first.count(b'# BEGIN abhinavkr website routing'), 1)
        self.configure()
        self.assertEqual(self.target.read_bytes(), first)

    def test_dry_run_preserves_the_original_file(self):
        self.configure(check=True)
        self.assertEqual(self.target.read_bytes(), self.hosting)

    def test_incomplete_routing_block_requires_review(self):
        original = b'# BEGIN abhinavkr website routing\n' + self.hosting
        self.target.write_bytes(original)
        with self.assertRaises(RuntimeError):
            self.configure()
        self.assertEqual(self.target.read_bytes(), original)


if __name__ == '__main__':
    unittest.main()
