#!/usr/bin/env python3
"""DFM franchise logo generator.

Creates deterministic, editable SVG franchise marks and (when Pillow is installed)
high-resolution transparent PNG renders. No external API or paid service is used.
"""
from __future__ import annotations

import argparse
import json
from html import escape as xml_escape
import os
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable, Mapping

from mascot_assets import load_mascot_image, mascot_data_uri

try:
    from PIL import Image, ImageColor, ImageDraw, ImageFont
except ImportError:  # SVG generation remains available without Pillow.
    Image = ImageColor = ImageDraw = ImageFont = None


Color = tuple[int, int, int]


def parse_hex_color(value: str) -> Color:
    value = value.strip().lstrip("#")
    if len(value) == 3:
        value = "".join(ch * 2 for ch in value)
    if not re.fullmatch(r"[0-9a-fA-F]{6}", value):
        raise ValueError("Expected a 3- or 6-digit hexadecimal colour")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]


def parse_color_auto(value: Any, fallback: Color) -> Color:
    """Accept #RGB/#RRGGBB, RGB(A) arrays, rgb()/rgba(), and Pillow named colours."""
    if value is None:
        return fallback
    if isinstance(value, (tuple, list)) and len(value) >= 3:
        try:
            return tuple(max(0, min(255, int(float(v)))) for v in value[:3])  # type: ignore[return-value]
        except (TypeError, ValueError, OverflowError):
            return fallback
    if isinstance(value, str):
        raw = value.strip()
        if not raw:
            return fallback
        try:
            if re.fullmatch(r"#?[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?", raw):
                return parse_hex_color(raw)
            match = re.fullmatch(r"rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)", raw, re.I)
            if match:
                return tuple(max(0, min(255, int(v))) for v in match.groups())  # type: ignore[return-value]
            if ImageColor is not None:
                rgb = ImageColor.getrgb(raw)
                return (rgb[0], rgb[1], rgb[2])
        except (ValueError, TypeError):
            return fallback
    return fallback


def wrap_franchise_name(name: str, max_line_len: int = 13) -> str:
    """Preserve explicit line breaks and wrap into at most three readable lines."""
    if "\n" in name:
        return "\n".join(line.strip() for line in name.splitlines() if line.strip()) or "APEX\nATHLETIC"
    words = name.strip().split()
    if not words:
        return "APEX\nATHLETIC"
    lines: list[str] = []
    current = ""
    for word in words:
        if len(word) > max_line_len:
            if current:
                lines.append(current)
                current = ""
            chunks = [word[i:i + max_line_len] for i in range(0, len(word), max_line_len)]
            lines.extend(chunks[:-1])
            current = chunks[-1]
            continue
        candidate = f"{current} {word}".strip()
        if current and len(candidate) > max_line_len:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    if len(lines) > 3:
        lines = lines[:2] + [" ".join(lines[2:])]
    return "\n".join(lines)


def _pick_first(data: Mapping[str, Any], keys: Iterable[str], default: Any = None) -> Any:
    for key in keys:
        if key in data and data[key] is not None:
            return data[key]
    return default


@dataclass(frozen=True)
class LogoSpec:
    logo_type: str
    team_name: str
    tag: str
    primary: Color
    secondary: Color
    accent: Color
    stars: int = 0
    mascot_path: str | None = None
    curve_text: bool = True


def spec_from_registration(
    registration: Mapping[str, Any] | str | os.PathLike[str],
    logo_type: str = "badge",
    mascot_path: str | None = None,
    curve_text: bool = True,
) -> LogoSpec:
    """Build a LogoSpec from a registration mapping or JSON path."""
    if isinstance(registration, (str, os.PathLike)):
        with open(registration, "r", encoding="utf-8") as handle:
            data = json.load(handle)
    elif isinstance(registration, Mapping):
        data = registration
    else:
        raise TypeError("registration must be a Mapping or a path to a JSON file")
    if not isinstance(data, Mapping):
        raise ValueError("Registration JSON must contain an object")
    nested = data.get("colors") if isinstance(data.get("colors"), Mapping) else {}
    merged = {**nested, **data}
    name = _pick_first(merged, ("franchise_name", "franchiseName", "franchise_primary_name", "team_name", "teamName", "club_name", "name"), "APEX ATHLETIC")
    tag = _pick_first(merged, ("tag", "tagline", "founded", "established", "year", "code"), "EST. DFM")
    stars_raw = _pick_first(merged, ("stars", "championships", "titles"), 0)
    try:
        stars = max(0, min(10, int(stars_raw)))
    except (TypeError, ValueError, OverflowError):
        stars = 0
    primary = parse_color_auto(_pick_first(merged, ("primary_color", "primaryColor", "primary", "color_primary", "main_color", "franchise_primary_colour")), (20, 36, 68))
    secondary = parse_color_auto(_pick_first(merged, ("secondary_color", "secondaryColor", "secondary", "color_secondary", "trim_color", "franchise_secondary_colour")), (224, 172, 48))
    accent = parse_color_auto(_pick_first(merged, ("accent_color", "accentColor", "accent", "text_color", "highlight_color", "franchise_tertiary_colour", "franchise_accent_colour")), (248, 249, 252))
    mascot = _pick_first(merged, ("mascot_path", "mascot", "emblem_path"), mascot_path)
    return LogoSpec(logo_type, wrap_franchise_name(str(name)), str(tag).strip(), primary, secondary, accent, stars, str(mascot) if mascot else None, curve_text)


def _hex(color: Color) -> str:
    return "#{:02X}{:02X}{:02X}".format(*color)


def generate_svg_logo(spec: LogoSpec, size: int = 1024) -> str:
    """Generate a transparent-background SVG with shield/roundel/wordmark geometry."""
    p, s, a = map(_hex, (spec.primary, spec.secondary, spec.accent))
    title = xml_escape(spec.team_name, quote=True)
    lines = title.splitlines()[:3]
    name_y = 430 - (len(lines) - 1) * 34
    name_svg = "".join(f'<text x="512" y="{name_y + i*68}" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="62" font-weight="900" letter-spacing="2" fill="{a}">{xml_escape(line, quote=True)}</text>' for i, line in enumerate(lines))
    if spec.logo_type in ("roundel", "circle"):
        shape = f'<circle cx="512" cy="500" r="390" fill="{p}" stroke="{a}" stroke-width="24"/><circle cx="512" cy="500" r="350" fill="none" stroke="{s}" stroke-width="16"/>'
    elif spec.logo_type in ("wordmark", "wide"):
        shape = f'<path d="M70 220H954L900 780H124Z" fill="{p}" stroke="{a}" stroke-width="24"/><path d="M120 270H904M145 730H879" stroke="{s}" stroke-width="18"/>'
    elif spec.logo_type in ("monogram", "mark"):
        shape = f'<path d="M512 70L930 500 512 930 94 500Z" fill="{p}" stroke="{a}" stroke-width="24"/><path d="M512 130L870 500 512 870 154 500Z" fill="none" stroke="{s}" stroke-width="18"/>'
    else:
        shape = f'<path d="M170 110H854L930 300 850 760 512 940 174 760 94 300Z" fill="{p}" stroke="{a}" stroke-width="24"/><path d="M170 220H854M205 735H819" stroke="{s}" stroke-width="18"/>'
    mascot_mark = f'<path d="M330 600L280 475 405 510Q512 405 619 510L744 475 694 600Q680 735 512 760Q344 735 330 600Z" fill="{s}" stroke="{a}" stroke-width="16"/>' if spec.logo_type == "mascot" else ""
    stars = "".join(f'<path d="M{430+i*55} 285l12 25 27 4-20 19 5 27-24-13-24 13 5-27-20-19 27-4Z" fill="{s}"/>' for i in range(min(spec.stars, 5)))
    mascot_image = f'<image href="{mascot_data_uri(spec.mascot_path)}" x="332" y="450" width="360" height="300" preserveAspectRatio="xMidYMid meet"/>' if spec.mascot_path else ""
    tag = xml_escape(spec.tag, quote=True)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 1024 1024" role="img" aria-label="{title} franchise logo">
{shape}{stars}{mascot_mark}{mascot_image}{name_svg}
<text x="512" y="835" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="34" font-weight="800" letter-spacing="5" fill="{a}">{tag}</text>
</svg>'''


def generate_raster_logo(spec: LogoSpec, size: int = 1024):
    """Render a logo to a transparent Pillow image using a basic vector-inspired fallback."""
    if Image is None or ImageDraw is None:
        raise RuntimeError("PNG export requires Pillow. Install with: pip install Pillow")
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    scale = size / 1024
    p, s, a = (*spec.primary, 255), (*spec.secondary, 255), (*spec.accent, 255)
    if spec.logo_type in ("roundel", "circle"):
        draw.ellipse((122*scale, 110*scale, 902*scale, 890*scale), fill=p, outline=a, width=max(1, int(24*scale)))
        draw.ellipse((162*scale, 150*scale, 862*scale, 850*scale), outline=s, width=max(1, int(16*scale)))
    elif spec.logo_type in ("wordmark", "wide"):
        draw.polygon([(70*scale,220*scale),(954*scale,220*scale),(900*scale,780*scale),(124*scale,780*scale)], fill=p, outline=a)
    else:
        points = [(512*scale,70*scale),(930*scale,500*scale),(512*scale,930*scale),(94*scale,500*scale)] if spec.logo_type in ("monogram","mark") else [(170*scale,110*scale),(854*scale,110*scale),(930*scale,300*scale),(850*scale,760*scale),(512*scale,940*scale),(174*scale,760*scale),(94*scale,300*scale)]
        draw.polygon(points, fill=p)
        draw.line(points + [points[0]], fill=a, width=max(1,int(24*scale)), joint="curve")
    if spec.mascot_path:
        mascot, _ = load_mascot_image(spec.mascot_path, max_size=max(64, int(360*scale)))
        mascot.thumbnail((int(360*scale), int(300*scale)), Image.Resampling.LANCZOS)
        image.alpha_composite(mascot, (int((size-mascot.width)/2), int(450*scale + (300*scale-mascot.height)/2)))
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", max(12, int(54*scale)))
        small = ImageFont.truetype("DejaVuSans-Bold.ttf", max(10, int(30*scale)))
    except OSError:
        font, small = ImageFont.load_default(), ImageFont.load_default()
    lines = spec.team_name.splitlines()[:3]
    y = int((410 - (len(lines)-1)*34)*scale)
    for line in lines:
        box = draw.textbbox((0,0), line, font=font)
        draw.text(((size-(box[2]-box[0]))/2, y), line, font=font, fill=a, stroke_width=max(1,int(scale*2)), stroke_fill=p)
        y += int(68*scale)
    tag = spec.tag
    box = draw.textbbox((0,0), tag, font=small)
    draw.text(((size-(box[2]-box[0]))/2, int(835*scale)), tag, font=small, fill=a)
    return image


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate DFM franchise logo concepts from registration JSON.")
    parser.add_argument("--registration", help="Registration JSON file (overrides manual identity fields)")
    parser.add_argument("--name", default="APEX ATHLETIC")
    parser.add_argument("--tag", default="EST. DFM")
    parser.add_argument("--logo-type", choices=("badge","crest","roundel","mascot","monogram","wordmark","all"), default="crest")
    parser.add_argument("--primary", default="#142444")
    parser.add_argument("--secondary", default="#E0AC30")
    parser.add_argument("--accent", default="#F8F9FC")
    parser.add_argument("--mascot")
    parser.add_argument("--stars", type=int, default=0)
    parser.add_argument("--size", type=int, default=2048)
    parser.add_argument("--output", default="generated-logos")
    parser.add_argument("--contact-sheet", action="store_true")
    parser.add_argument("--no-curve", action="store_true", help="Reserved for future curved typography rendering")
    args = parser.parse_args()
    types = ["crest","roundel","mascot","monogram","wordmark"] if args.logo_type == "all" else [args.logo_type]
    out = Path(args.output)
    out.mkdir(parents=True, exist_ok=True)
    for logo_type in types:
        if args.registration:
            spec = spec_from_registration(args.registration, logo_type, args.mascot, not args.no_curve)
        else:
            spec = LogoSpec(logo_type, wrap_franchise_name(args.name.replace("\\n","\n")), args.tag, parse_color_auto(args.primary,(20,36,68)), parse_color_auto(args.secondary,(224,172,48)), parse_color_auto(args.accent,(248,249,252)), max(0,args.stars), args.mascot, not args.no_curve)
        stem = re.sub(r"[^a-z0-9]+","-",spec.team_name.replace("\n"," " ).lower()).strip("-") or "franchise"
        (out / f"{stem}-{logo_type}.svg").write_text(generate_svg_logo(spec,args.size),encoding="utf-8")
        if Image is not None:
            generate_raster_logo(spec,args.size).save(out / f"{stem}-{logo_type}.png")
    if args.contact_sheet and Image is not None and len(types) > 1:
        thumbs=[]
        for logo_type in types:
            path=next(out.glob(f"*-{logo_type}.png"))
            im=Image.open(path).convert("RGBA"); im.thumbnail((512,512)); thumbs.append((logo_type,im.copy()))
        sheet=Image.new("RGB",(1024,((len(thumbs)+1)//2)*560),(25,30,31))
        draw=ImageDraw.Draw(sheet)
        for i,(label,im) in enumerate(thumbs):
            x=(i%2)*512; y=(i//2)*560
            sheet.paste(im,(x,y),im); draw.text((x+20,y+520),label.upper(),fill=(230,240,230))
        sheet.save(out/"contact-sheet.png")
    print(f"Generated {len(types)} logo direction(s) in {out.resolve()}")


if __name__ == "__main__":
    main()
