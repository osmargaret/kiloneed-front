import os
from PIL import Image, ImageDraw

src_img_path = r"C:\Users\cleme\.gemini\antigravity-ide\brain\4c33d1be-daba-41a3-9695-1d855f1257a5\.user_uploaded\media_1793316009454.jpg"
android_res = r"c:\Users\cleme\Desktop\projects\launch\Kiloneed\kiloneed-front\android\app\src\main\res"
public_dir = r"c:\Users\cleme\Desktop\projects\launch\Kiloneed\kiloneed-front\public"
src_assets = r"c:\Users\cleme\Desktop\projects\launch\Kiloneed\kiloneed-front\src\assets"

os.makedirs(src_assets, exist_ok=True)
os.makedirs(public_dir, exist_ok=True)

img = Image.open(src_img_path).convert("RGBA")

# 1. Save logo.png to assets and public
img.save(os.path.join(src_assets, "logo.png"), "PNG")
img.save(os.path.join(public_dir, "logo.png"), "PNG")

# 2. Save favicon
fav_img = img.resize((64, 64), Image.Resampling.LANCZOS)
fav_img.save(os.path.join(public_dir, "favicon.ico"), format="ICO", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
fav_img.save(os.path.join(public_dir, "favicon.png"), "PNG")

# Standard launcher icon sizes (dp: 48, 72, 96, 144, 192)
sizes = {
    "mipmap-mdpi": (48, 108),
    "mipmap-hdpi": (72, 162),
    "mipmap-xhdpi": (96, 216),
    "mipmap-xxhdpi": (144, 324),
    "mipmap-xxxhdpi": (192, 432)
}

def make_round(im):
    size = im.size
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0) + size, fill=255)
    output = Image.new('RGBA', size, (0, 0, 0, 0))
    output.paste(im, (0, 0))
    output.putalpha(mask)
    return output

for folder, (size, fg_size) in sizes.items():
    folder_path = os.path.join(android_res, folder)
    os.makedirs(folder_path, exist_ok=True)
    
    # 1. ic_launcher.png (square with subtle rounded corner or direct resize)
    square_icon = img.resize((size, size), Image.Resampling.LANCZOS)
    square_icon.save(os.path.join(folder_path, "ic_launcher.png"), "PNG")
    
    # 2. ic_launcher_round.png (circular mask)
    round_icon = make_round(square_icon)
    round_icon.save(os.path.join(folder_path, "ic_launcher_round.png"), "PNG")
    
    # 3. ic_launcher_foreground.png (for adaptive icons, centered in 108dp canvas)
    fg_canvas = Image.new("RGBA", (fg_size, fg_size), (0, 0, 0, 0))
    # Place scaled logo inside safe zone (72% of fg_size)
    inner_size = int(fg_size * 0.76)
    inner_logo = img.resize((inner_size, inner_size), Image.Resampling.LANCZOS)
    offset = (fg_size - inner_size) // 2
    fg_canvas.paste(inner_logo, (offset, offset))
    fg_canvas.save(os.path.join(folder_path, "ic_launcher_foreground.png"), "PNG")

print("All Android launcher icons and favicons generated successfully!")
