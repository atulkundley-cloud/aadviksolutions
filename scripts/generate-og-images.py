import os
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = "public/og"
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 1200, 630

FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_REG = r"C:\Windows\Fonts\segoeui.ttf"
FONT_LIGHT = r"C:\Windows\Fonts\segoeuisl.ttf"

logo_raw = Image.open("public/logo.png").convert("RGBA")

PAGES = [
    {
        "file": "aadvik-default.png",
        "eyebrow": "ADVERTISING  •  BRANDING  •  TECHNOLOGY",
        "title_lines": ["Infinite solutions.", "One vision."],
        "accent_line": 1,
        "subtitle": "Brand strategy, digital marketing, WhatsApp API automation, websites, and large-scale experiences.",
        "footer_right": "www.aadvik.solutions",
        "pills": ["Branding", "WhatsApp API", "Web & Growth"],
    },
    {
        "file": "business-consulting.png",
        "eyebrow": "BUSINESS CONSULTING & GROWTH INTELLIGENCE",
        "title_lines": ["Your Business Has Potential.", "Let's Unlock It."],
        "accent_line": 1,
        "subtitle": "Take the free Business Health Check, identify operational gaps, and get an actionable growth roadmap.",
        "footer_right": "aadvik.solutions/business-consulting",
        "pills": ["Free Health Check", "0–100 Score", "30/60/90 Roadmap"],
    },
    {
        "file": "whatsapp-automation.png",
        "eyebrow": "OFFICIAL META CLOUD API PLATFORM",
        "title_lines": ["Turn WhatsApp Into Your", "Growth Engine."],
        "accent_line": 1,
        "subtitle": "Automate conversations, capture leads, deploy AI chatbots, and launch campaigns with a 7-day free trial.",
        "footer_right": "aadvik.solutions/whatsapp-automation",
        "pills": ["Official API", "AI Chatbots", "7-Day Free Trial"],
    },
    {
        "file": "get-your-website.png",
        "eyebrow": "SELF-SERVICE WEBSITE BUILDER",
        "title_lines": ["Your Business Deserves", "a Professional Website."],
        "accent_line": 1,
        "subtitle": "Choose an industry template, add your details, preview live, and go online in minutes — no coding required.",
        "footer_right": "aadvik.solutions/get-your-website",
        "pills": ["12+ Templates", "Mobile Ready", "No Coding"],
    },
    {
        "file": "services.png",
        "eyebrow": "OUR EXPERTISE",
        "title_lines": ["Everything You Need to", "Build, Grow & Scale."],
        "accent_line": 1,
        "subtitle": "From brand identity and performance marketing to WhatsApp automation, web engineering, and mega events.",
        "footer_right": "aadvik.solutions/services",
        "pills": ["Brand Strategy", "Performance Ads", "Events & OOH"],
    },
    {
        "file": "portfolio.png",
        "eyebrow": "SELECTED WORKS",
        "title_lines": ["Ideas Into", "Experiences."],
        "accent_line": 1,
        "subtitle": "Explore brands we have partnered with, campaigns we have executed, and digital products we have delivered.",
        "footer_right": "aadvik.solutions/portfolio",
        "pills": ["Case Studies", "Brand Identity", "Digital Work"],
    },
    {
        "file": "about.png",
        "eyebrow": "THE BLUEPRINT & ABOUT",
        "title_lines": ["Architecting Brands That", "Dominate Markets."],
        "accent_line": 1,
        "subtitle": "Headquartered in Raipur, Chhattisgarh — uniting creative craft, ROI engineering, and high-velocity execution.",
        "footer_right": "aadvik.solutions/about",
        "pills": ["Raipur, CG", "ROI-First", "360° Partner"],
    },
    {
        "file": "contact.png",
        "eyebrow": "START A PROJECT",
        "title_lines": ["Let's Build Something", "Iconic Together."],
        "accent_line": 1,
        "subtitle": "Talk to Aadvik Solutions for branding, websites, WhatsApp automation, marketing, or business consulting.",
        "footer_right": "+91 75664 45566",
        "pills": ["Free Consultation", "Fast Response", "Raipur, India"],
    },
]


def draw_rounded_rect(draw, box, radius, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def make_banner(cfg):
    # Clean crisp editorial off-white background
    img = Image.new("RGBA", (W, H), (250, 250, 250, 255))
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    # Subtle architectural grid
    grid_color = (15, 23, 42, 11)
    for x in range(0, W, 60):
        od.line([(x, 0), (x, H)], fill=grid_color, width=1)
    for y in range(0, H, 60):
        od.line([(0, y), (W, y)], fill=grid_color, width=1)

    # Soft orange ambient corner glow (subtle, premium)
    for r in range(380, 0, -10):
        alpha = int(18 * (1 - r / 380) ** 1.6)
        od.ellipse([W - 180 - r, -40 - r, W - 180 + r, -40 + r], fill=(255, 107, 0, alpha))

    # Subtle decorative concentric ring on bottom-right
    od.ellipse([W - 430, H - 360, W + 90, H + 160], outline=(255, 107, 0, 42), width=2)
    od.ellipse([W - 360, H - 290, W + 20, H + 90], outline=(15, 23, 42, 22), width=1)

    img = Image.alpha_composite(img, overlay)
    draw = ImageDraw.Draw(img)

    # Top brand orange accent bar
    draw.rectangle([0, 0, W, 8], fill=(255, 107, 0, 255))

    # Main white inner editorial card margin (clean framing)
    left = 72
    top = 62

    # Header: Official Logo + Brand Name
    logo_h = 58
    logo_w = int(logo_raw.width * (logo_h / logo_raw.height))
    logo_resized = logo_raw.resize((logo_w, logo_h), Image.Resampling.LANCZOS)
    img.paste(logo_resized, (left, top), logo_resized)

    f_brand = ImageFont.truetype(FONT_BOLD, 28)
    f_tag = ImageFont.truetype(FONT_REG, 13)
    draw.text((left + logo_w + 16, top + 6), "Aadvik ", fill=(15, 23, 42), font=f_brand)
    aadvik_w = draw.textbbox((0, 0), "Aadvik ", font=f_brand)[2]
    draw.text((left + logo_w + 16 + aadvik_w, top + 6), "Solutions", fill=(234, 88, 12), font=f_brand)
    draw.text((left + logo_w + 16, top + 40), "INFINITE SOLUTIONS. ONE VISION.", fill=(100, 116, 139), font=f_tag)

    # Subtle divider under header
    draw.line([(left, top + 84), (W - left, top + 84)], fill=(226, 232, 240), width=1)

    # Eyebrow with orange bar
    eye_y = top + 114
    draw.rectangle([left, eye_y + 7, left + 28, eye_y + 10], fill=(255, 107, 0))
    f_eye = ImageFont.truetype(FONT_BOLD, 15)
    draw.text((left + 40, eye_y), cfg["eyebrow"], fill=(234, 88, 12), font=f_eye)

    # Main Headline
    f_title = ImageFont.truetype(FONT_BOLD, 60)
    y_cur = eye_y + 42
    for idx, line in enumerate(cfg["title_lines"]):
        color = (234, 88, 12) if idx == cfg["accent_line"] else (15, 23, 42)
        draw.text((left, y_cur), line, fill=color, font=f_title)
        y_cur += 72

    # Subtitle (wrapped nicely to max width)
    f_sub = ImageFont.truetype(FONT_REG, 22)
    max_sub_w = 880
    words = cfg["subtitle"].split(" ")
    sub_lines = []
    current = ""
    for word in words:
        test = (current + " " + word).strip()
        if draw.textbbox((0, 0), test, font=f_sub)[2] <= max_sub_w:
            current = test
        else:
            if current:
                sub_lines.append(current)
            current = word
    if current:
        sub_lines.append(current)

    y_sub = y_cur + 14
    for sline in sub_lines[:2]:
        draw.text((left, y_sub), sline, fill=(71, 85, 105), font=f_sub)
        y_sub += 32

    # Feature pills
    f_pill = ImageFont.truetype(FONT_BOLD, 15)
    px = left
    py = H - 146
    for pill in cfg["pills"]:
        tw = draw.textbbox((0, 0), pill, font=f_pill)[2]
        pw = tw + 38
        draw_rounded_rect(
            draw,
            [px, py, px + pw, py + 38],
            radius=19,
            fill=(255, 247, 237),
            outline=(253, 186, 116),
            width=1,
        )
        draw.ellipse([px + 14, py + 15, px + 22, py + 23], fill=(255, 107, 0))
        draw.text((px + 28, py + 9), pill, fill=(154, 52, 18), font=f_pill)
        px += pw + 12

    # Footer bar
    draw.rectangle([0, H - 68, W, H], fill=(15, 23, 42))
    f_foot = ImageFont.truetype(FONT_REG, 16)
    f_foot_bold = ImageFont.truetype(FONT_BOLD, 16)
    draw.text((left, H - 45), "Raipur, Chhattisgarh  •  India", fill=(203, 213, 225), font=f_foot)
    right_txt = cfg["footer_right"]
    rw = draw.textbbox((0, 0), right_txt, font=f_foot_bold)[2]
    draw.text((W - left - rw, H - 45), right_txt, fill=(255, 160, 102), font=f_foot_bold)

    out_path = os.path.join(OUT_DIR, cfg["file"])
    img.convert("RGB").save(out_path, "PNG", optimize=True)
    print(f"Generated {out_path} ({os.path.getsize(out_path) // 1024} KB)")


for page in PAGES:
    make_banner(page)
