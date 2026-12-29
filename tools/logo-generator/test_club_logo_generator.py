import unittest
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import club_logo_generator as generator


class LogoGeneratorTests(unittest.TestCase):
    def test_registration_reads_dfm_colour_fields(self):
        spec = generator.spec_from_registration({
            "franchise_primary_name": "Harbour Wolves",
            "franchise_secondary_name": "Wolves",
            "franchise_primary_colour": "#123456",
            "franchise_secondary_colour": "rgb(10, 20, 30)",
            "franchise_tertiary_colour": "#abcdef",
        })
        self.assertEqual(spec.team_name, "Harbour Wolves")
        self.assertEqual(spec.primary, (18, 52, 86))
        self.assertEqual(spec.secondary, (10, 20, 30))
        self.assertEqual(spec.accent, (171, 205, 239))

    def test_registration_supports_nested_colour_aliases(self):
        spec = generator.spec_from_registration({
            "franchise_name": "Northern District",
            "colors": {"primary": "red", "secondary": "blue", "accent": "white"},
        })
        self.assertEqual(spec.primary, (255, 0, 0))
        self.assertEqual(spec.secondary, (0, 0, 255))
        self.assertEqual(spec.accent, (255, 255, 255))

    def test_invalid_colour_uses_fallback(self):
        self.assertEqual(generator.parse_color_auto("not-a-colour", (1, 2, 3)), (1, 2, 3))

    def test_long_names_are_wrapped_to_three_lines(self):
        name = generator.wrap_franchise_name("Northern Coastal Rugby League Football Club")
        self.assertLessEqual(len(name.splitlines()), 3)
        self.assertTrue(all(name.splitlines()))

    def test_svg_has_transparent_canvas_and_escaped_text(self):
        spec = generator.LogoSpec("crest", "Harbour & Wolves", "EST. <2026>", (1, 2, 3), (4, 5, 6), (255, 255, 255))
        svg = generator.generate_svg_logo(spec)
        self.assertIn('<svg xmlns="http://www.w3.org/2000/svg"', svg)
        self.assertIn("Harbour &amp; Wolves", svg)
        self.assertIn("EST. &lt;2026&gt;", svg)

    def test_logo_types_generate_distinct_shapes(self):
        outputs = {kind: generator.generate_svg_logo(generator.LogoSpec(kind, "Test Club", "DFM", (1, 2, 3), (4, 5, 6), (255, 255, 255))) for kind in ("crest", "roundel", "wordmark", "monogram")}
        self.assertEqual(len(set(outputs.values())), 4)

if __name__ == "__main__":
    unittest.main()