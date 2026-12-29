import tempfile
import unittest
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import club_logo_generator as generator
import mascot_assets


class MascotAssetTests(unittest.TestCase):
    def test_png_mascot_is_embedded_in_svg_and_composited_in_png(self):
        if mascot_assets.Image is None:
            self.skipTest("Pillow is not installed")
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "mascot.png"
            artwork = mascot_assets.Image.new("RGBA", (80, 60), (220, 30, 40, 180))
            artwork.save(path)
            spec = generator.LogoSpec("mascot", "Harbour Wolves", "DFM", (1, 2, 3), (4, 5, 6), (255, 255, 255), mascot_path=str(path))
            svg = generator.generate_svg_logo(spec)
            self.assertIn('href="data:image/png;base64,', svg)
            rendered = generator.generate_raster_logo(spec, 512)
            self.assertEqual(rendered.mode, "RGBA")
            self.assertTrue(any(pixel[3] > 0 for pixel in rendered.getdata()))

    def test_missing_mascot_file_is_rejected(self):
        if mascot_assets.Image is None:
            self.skipTest("Pillow is not installed")
        with self.assertRaises(FileNotFoundError):
            mascot_assets.load_mascot_image("missing-mascot-file.png")

    def test_unsupported_asset_type_is_rejected(self):
        if mascot_assets.Image is None:
            self.skipTest("Pillow is not installed")
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "mascot.txt"
            path.write_text("not an image", encoding="utf-8")
            with self.assertRaises((ValueError, OSError)):
                mascot_assets.load_mascot_image(path)


if __name__ == "__main__":
    unittest.main()
