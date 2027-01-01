"""One-off generator for the Voxel Sitemap Audit icon and social-preview assets.

Not part of the app build: it renders PNGs from the approved cube logo
(web/public/brand/voxel-logo.png) and the Billing typefaces, then the results
are committed. Run it only when the brand assets change:

    docker run --rm -v "$PWD/web/public:/pub" -v /tmp:/tmp python:3.12-slim \
      sh -ec "pip install -q pillow && python /tmp/gen_assets.py"
"""

from PIL import Image, ImageDraw, ImageFilter, ImageFont

PUB = "/pub"
BRAND = f"{PUB}/brand"

INK = (20, 20, 20)
MUTED = (81, 89, 103)
LINE = (211, 217, 225)
VIOLET = (122, 50, 189)
PINK = (255, 0, 104)

mark_full = Image.open(f"{BRAND}/voxel-logo.png").convert("RGBA")
mark = mark_full.crop(mark_full.getbbox())


def square(size: int, background=None, inset: float = 0.0) -> Image.Image:
    """The cube mark centred on a square canvas."""
    canvas = Image.new("RGBA", (size, size), background or (0, 0, 0, 0))
    target = int(size * (1 - 2 * inset))
    scale = target / max(mark.size)
    resized = mark.resize(
        (max(1, round(mark.width * scale)), max(1, round(mark.height * scale))),
        Image.LANCZOS,
    )
    canvas.alpha_composite(resized, ((size - resized.width) // 2, (size - resized.height) // 2))
    return canvas


square(16).save(f"{PUB}/favicon-16.png")
square(32).save(f"{PUB}/favicon-32.png")
square(180, (255, 255, 255, 255), 0.14).convert("RGB").save(f"{PUB}/apple-touch-icon.png")
square(512, (255, 255, 255, 255), 0.14).convert("RGB").save(f"{PUB}/icon-512.png")
square(256).save(f"{PUB}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

# --- Social preview: 1200x630 Open Graph card -------------------------------
W, H = 1200, 630
card = Image.new("RGB", (W, H), (255, 255, 255))

glow = Image.new("RGB", (W, H), (255, 255, 255))
glow_draw = ImageDraw.Draw(glow)
glow_draw.ellipse((-180, -260, 620, 300), fill=(255, 232, 241))
glow_draw.ellipse((760, -300, 1400, 240), fill=(238, 232, 252))
glow = glow.filter(ImageFilter.GaussianBlur(150))
card.paste(glow, (0, 0))

draw = ImageDraw.Draw(card)
display = ImageFont.truetype("/tmp/bricolage-800.ttf", 78)
display_small = ImageFont.truetype("/tmp/bricolage-800.ttf", 44)
body = ImageFont.truetype("/tmp/manrope-500.ttf", 30)
label = ImageFont.truetype("/tmp/manrope-500.ttf", 25)

# Wordmark row
cube = square(96)
card.paste(cube, (72, 62), cube)
word_y = 74
draw.text((184, word_y), "Voxel", font=display_small, fill=INK)
voxel_w = draw.textlength("Voxel", font=display_small)
draw.text((184 + voxel_w + 16, word_y + 14), "Sitemap Audit", font=label, fill=MUTED)
draw.ellipse(
    (184 + voxel_w + 16 + draw.textlength("Sitemap Audit", font=label) + 12, word_y + 34,
     184 + voxel_w + 16 + draw.textlength("Sitemap Audit", font=label) + 24, word_y + 46),
    fill=PINK,
)

# Headline
draw.text((72, 236), "Catch sitemap errors", font=display, fill=INK)
draw.text((72, 330), "before they ship.", font=display, fill=VIOLET)

# Supporting line
draw.text((72, 462), "15 checks · parsed on your device · no uploads · MIT licensed", font=body, fill=MUTED)

# Footer rule and product line
draw.line((72, 536, W - 72, 536), fill=LINE, width=2)
draw.text((72, 562), "voxel_sitemap_audit.py  +  browser workspace", font=label, fill=MUTED)
footer_right = "Voxel Networks"
draw.text((W - 72 - draw.textlength(footer_right, font=label), 562), footer_right, font=label, fill=INK)

card.save(f"{PUB}/og.png", optimize=True)
print("wrote icons and og.png")
