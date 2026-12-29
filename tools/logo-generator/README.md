# DFM Franchise Logo Generator

A deterministic, no-paid-API logo asset generator for Digital Franchise Manager. It reads franchise identity fields from a JSON registration export and creates editable SVG concepts plus transparent PNG renders when Pillow is installed.

## Install

```bash
python -m pip install -r tools/logo-generator/requirements.txt
```

## Registration JSON

The generator accepts a simple export or DFM registration metadata. Example:

```json
{
  "franchise_primary_name": "Southern Cross Athletics",
  "franchise_secondary_name": "Southern Cross",
  "franchise_primary_colour": "#0f294a",
  "franchise_secondary_colour": "rgb(232, 178, 52)",
  "franchise_tertiary_colour": "white"
}
```

It also recognises `franchise_name`, `franchiseName`, `team_name`, and common primary/secondary/accent aliases. A nested `colors` object is supported.

## Generate concepts

```bash
python tools/logo-generator/club_logo_generator.py --registration registration.json --logo-type all --contact-sheet
```

By default, assets are written to `generated-logos/`. Choose an alternate output folder or raster size:

```bash
python tools/logo-generator/club_logo_generator.py --registration registration.json --logo-type crest --size 2048 --output generated-logos
```

Manual mode is also available:

```bash
python tools/logo-generator/club_logo_generator.py --name "Western Harbour" --primary "#124840" --secondary gold --accent white --logo-type roundel
```

## Output and limitations

- SVG: editable vector file with transparent background.
- PNG: transparent raster render (requires Pillow).
- Contact sheet: PNG comparison sheet for multi-direction runs (requires Pillow).
- No external service, API key, or paid generation provider is used.

This is a deterministic template-based identity generator, not a generative-AI illustration model. It creates structured badge/crest, roundel, mascot-mark, monogram, and wordmark directions. Optional mascot artwork can be supplied with `--mascot path/to/mascot.png` or the `mascot_path` registration field. PNG, JPEG and WebP inputs are normalised to transparent PNG and embedded safely in SVG output and composited into PNG output. Inputs are limited to 12 MiB and 24 megapixels. Pillow is required for this asset pipeline. The web Logo Design Studio remains a browser-based preview and does not execute Python on the client. Connecting this generator to a hosted backend requires a separately reviewed server execution and asset-storage design; this change does not touch production Supabase or Cloudflare.
