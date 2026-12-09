"""把 font/ 裡的原始字型切成網頁用的 woff2，輸出到 public/fonts/，並產生 src/app/fonts.css。

每套字型切兩塊（靠 unicode-range，瀏覽器只下載頁面真的用到的那塊）：
  core：ASCII、標點、以及 src/ 內所有出現過的中日文字 —— 幾乎每頁都會用到，檔案小
  ext ：Big5 常用＋次常用字扣掉 core —— 之後新增文案沒重跑腳本時當備援，平常不會被下載；
        依碼位每 400 字切一塊（ext01、ext02…），遇到罕用字只下載它所在的那一塊

改了文案後重跑：  python scripts/subset-fonts.py
需要：pip install fonttools brotli
"""
import glob
import os
import shutil

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "font")
OUT = os.path.join(ROOT, "public", "fonts")
CSS = os.path.join(ROOT, "src", "app", "fonts.css")

# (CSS 字族名, 原始檔, 輸出檔名前綴, font-weight, 是否允許切子集)
FONTS = [
    # 內文：源樣黑體 TW（思源黑體衍生，OFL）
    ("Ripple Body", "genyog-font-master/otf/TW/GenYoGothic2TW-R.otf", "genyo-400", "100 400", True),
    ("Ripple Body", "genyog-font-master/otf/TW/GenYoGothic2TW-M.otf", "genyo-500", "500", True),
    ("Ripple Body", "genyog-font-master/otf/TW/GenYoGothic2TW-B.otf", "genyo-700", "600 900", True),
    # 備用：大波浪圓體（font-round）
    ("Ripple Round", "pop-gothic-master/CJK TC/PopGothicCjkTc-Regular.ttf", "popgothic-400", "100 500", True),
    ("Ripple Round", "pop-gothic-master/CJK TC/PopGothicCjkTc-Bold.ttf", "popgothic-700", "600 900", True),
    # 標題：jf open 粉圓 2.1（OFL；2026-12-02 依序由 851 マカポップ → 芫荽 → 源樣明體，2026-12-09 改粉圓）
    # 粉圓只有 Regular 一個字重；宣告成 100 900，標題的 font-black 不會被瀏覽器假加粗
    ("Ripple Display", "jf-openhuninn-2.1.ttf", "huninn", "100 900", True),
    ("Ripple Name", "ChenYuluoyan-2.0-Thin.ttf", "chenyuluoyan", "100 900", True),
    ("Ripple Hand", "MODI_mushin_2021_1104/mushin.otf", "mushin", "100 900", True),
    # cinecaption 授權不允許修改字形，但官網說明可以切子集與壓縮（2026-12-01 使用者確認）
    ("Ripple Film", "cinecaption2.26/cinecaption226.ttf", "cinecaption", "100 900", True),
    # 俐方體 11 號官方已提供 woff2，直接用
    ("Ripple Pixel", "Cubic-11-main/fonts/web/Cubic_11.woff2", "cubic11", "100 900", False),
]

LICENSES = {
    "OFL-GenYoGothic.txt": "genyog-font-master/SIL_Open_Font_License_1.1.txt",
    "OFL-PopGothic.txt": "pop-gothic-master/SIL_Open_Font_License_1.1.txt",
    "OFL-Cubic11.txt": "Cubic-11-main/OFL.txt",
    "readme-mushin.txt": "MODI_mushin_2021_1104/readme.txt",
    "readme-cinecaption.txt": "cinecaption2.26/cinecaption2.26.txt",
}


def site_chars():
    chars = set(chr(c) for c in range(0x20, 0x7F))
    chars |= set("　、。，．・：；？！「」『』（）《》〈〉【】〔〕—–…‧·｜／～＋－＝％＃＆＊＠°×÷←→↑↓★☆♪♫")
    for p in glob.glob(os.path.join(ROOT, "src", "**", "*.*"), recursive=True):
        if not os.path.isfile(p) or not p.endswith((".ts", ".tsx", ".css", ".json", ".md", ".txt")):
            continue
        with open(p, encoding="utf-8", errors="ignore") as f:
            chars |= {c for c in f.read() if ord(c) >= 0x2000}
    # 非斷行連字號（Feng‑I）交給 Inter／系統字型，圓體的字形太寬
    chars.discard("‑")
    return chars


def big5_chars():
    out = set()
    for hi in range(0xA4, 0xFA):
        for lo in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
            try:
                out.add(bytes([hi, lo]).decode("cp950"))
            except UnicodeDecodeError:
                pass
    return out


def ranges(cps):
    cps = sorted(cps)
    out, start, prev = [], None, None
    for c in cps:
        if start is None:
            start = prev = c
        elif c == prev + 1:
            prev = c
        else:
            out.append((start, prev))
            start = prev = c
    if start is not None:
        out.append((start, prev))
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in out)


def make_subset(src, dst, cps, flavor="woff2"):
    opts = subset.Options()
    opts.flavor = flavor
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.hinting = False
    # 已不保留 hinting，gasp（hinting 的渲染提示）也用不到；cinecaption 的 gasp 表格式有誤，fontTools 讀不了
    opts.drop_tables += ["gasp"]
    opts.ignore_missing_unicodes = True
    font = subset.load_font(src, opts)
    s = subset.Subsetter(opts)
    s.populate(unicodes=cps)
    s.subset(font)
    subset.save_font(font, dst, opts)
    font.close()  # Windows 上檔案沒關就刪不掉 ext 暫存檔


# 罕用字（ext）每塊的字數：一個罕用字只會下載它所在的那一塊（約 100–300 KB），不必下載整包
EXT_CHUNK = 400
# ext 的 @font-face 另外收集，寫檔時放在所有 core 之前（見 main 結尾的說明）
EXT_FACES = []


def write_parts(family, src, prefix, weight, core, ext, css, size_adjust=None, holes=frozenset()):
    """core 一個檔；ext 依碼位排序後每 EXT_CHUNK 字切一塊（ext01、ext02…）。

    core 的 unicode-range 逐字列出（精準，網站每頁都會用到）；ext 只寫這一塊的起訖範圍 U+起-迄，
    不逐字列出（罕用字碼位很分散，逐字列會讓 fonts.css 暴增到 500 KB 以上，而它是每頁都要先載完的 CSS）。
    holes：網站有用到、但這個字族沒有的字。從 ext 範圍挖掉，否則瀏覽器會為了找這些字白白下載 ext。
    """
    jobs = []
    if core:
        jobs.append(("core", core, src))
    if ext:
        # 先把整包 ext 切成一個暫存字型，再從這個小很多的檔切各塊，比每塊都重讀原檔快
        tmp = os.path.join(OUT, f".{prefix}-ext.tmp.ttf")
        make_subset(src, tmp, ext, flavor=None)
        s = sorted(ext)
        for i in range(0, len(s), EXT_CHUNK):
            jobs.append((f"ext{i // EXT_CHUNK + 1:02d}", set(s[i : i + EXT_CHUNK]), tmp))
    for part, cps, from_src in jobs:
        name = f"{prefix}-{part}.woff2"
        make_subset(from_src, os.path.join(OUT, name), cps)
        if part == "core":
            css.append(face(family, f"/fonts/{name}", weight, "woff2", ranges(cps), size_adjust))
        else:
            span = set(range(min(cps), max(cps) + 1)) - holes
            EXT_FACES.append(face(family, f"/fonts/{name}", weight, "woff2", ranges(span), size_adjust, ext=True))
        print(f"{family:15} {name:28} {os.path.getsize(os.path.join(OUT, name)) // 1024:>6} KB, {len(cps)} 字")
    if ext:
        os.remove(tmp)


def face(family, url, weight, fmt, urange=None, size_adjust=None, ext=False):
    lines = [
        "@font-face {",
        f'  font-family: "{family}";',
        f'  src: url("{url}") format("{fmt}");',
        f"  font-weight: {weight};",
        "  font-style: normal;",
        "  font-display: swap;",
    ]
    if size_adjust:
        lines.append(f"  size-adjust: {size_adjust};")
    if ext:
        # 標記罕用字塊（字距本來就預設開啟，不影響顯示）。document.fonts.load(字型, 文字) 會下載
        # 範圍涵蓋那些字的「所有」字型檔，而 ext 用整段範圍、會涵蓋常用字；所以 JS 預載字型時
        # 改成只載入 featureSettings 為 normal 的 core（src/lib/loadCoreFonts.ts、Splash.tsx）
        lines.append('  font-feature-settings: "kern";')
    if urange:
        lines.append(f"  unicode-range: {urange};")
    lines.append("}")
    return "\n".join(lines)


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, "licenses"))
    core_all = {ord(c) for c in site_chars()}
    ext_all = {ord(c) for c in big5_chars()} - core_all
    css = [
        "/* 由 scripts/subset-fonts.py 產生，請勿手改；改了文案後重跑腳本 */",
    ]
    # cinecaption 是日文字型，缺不少繁中字（例如「孩」）：缺的字以同一個字族名「Ripple Film」補上，
    # 瀏覽器只會在缺字時下載這些小檔。用小賴字體（Xiaolai，瀨戶字體系；2026-12-01 使用者從候選中選定，最像字幕體），
    # 小賴也沒有的再用 mushin（目前只剩 emoji，mushin 也沒有）。各補字檔的 unicode-range 互不重疊。
    film_src = os.path.join(SRC, "cinecaption2.26/cinecaption226.ttf")
    # 第三欄 size-adjust：補字和字幕體字身大小不同時用來對齊（瀏覽器實測後設定）
    patches = [
        ("film-patch", os.path.join(SRC, "Xiaolai-Regular.ttf"), None),
        ("film-patch2", os.path.join(SRC, "MODI_mushin_2021_1104/mushin.otf"), None),
    ]
    # Ripple Film 由字幕體＋補字組成，「這個字族沒有的字」要看全部成員
    film_union = set(TTFont(film_src, lazy=True).getBestCmap())
    for _, p, _ in patches:
        film_union |= set(TTFont(p, lazy=True).getBestCmap())
    film_holes = core_all - film_union
    for family, rel, prefix, weight, can_subset in FONTS:
        src = os.path.join(SRC, rel)
        if not can_subset:
            ext = os.path.splitext(rel)[1]
            name = prefix + ext
            shutil.copyfile(src, os.path.join(OUT, name))
            fmt = "woff2" if ext == ".woff2" else "truetype"
            css.append(face(family, f"/fonts/{name}", weight, fmt))
            print(f"{family:15} {name:28} {os.path.getsize(os.path.join(OUT, name)) // 1024:>6} KB (原檔)")
            continue
        cmap = set(TTFont(src, lazy=True).getBestCmap())
        holes = film_holes if family == "Ripple Film" else core_all - cmap
        write_parts(family, src, prefix, weight, core_all & cmap, ext_all & cmap, css, holes=holes)
    covered = set(TTFont(film_src, lazy=True).getBestCmap())
    for prefix, patch_src, adjust in patches:
        patch_cmap = set(TTFont(patch_src, lazy=True).getBestCmap())
        core = (core_all - covered) & patch_cmap
        ext = (ext_all - covered) & patch_cmap
        write_parts("Ripple Film", patch_src, prefix, "100 900", core, ext, css, adjust, holes=film_holes)
        covered |= patch_cmap
    # 小賴只有 ttf（授權寫在字型 name 表）：OFL 全文借用源樣黑體附的那份，前面換成小賴的版權聲明
    with open(os.path.join(SRC, LICENSES["OFL-GenYoGothic.txt"]), encoding="utf-8") as f:
        ofl = f.read()
    ofl = ofl[ofl.find("This Font Software is licensed") :]
    with open(os.path.join(OUT, "licenses", "OFL-Xiaolai.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write(
            "Copyright 2020-2024 LXGW (https://github.com/lxgw/kose-font)\n"
            "Copyright 2014 Nozomi Seto (https://ja.osdn.net/projects/setofont/)\n\n" + ofl
        )
    # 粉圓只有 ttf（授權寫在字型 name 表）：同樣借用 OFL 全文，前面換成粉圓的版權聲明
    with open(os.path.join(OUT, "licenses", "OFL-jf-openhuninn.txt"), "w", encoding="utf-8", newline="\n") as f:
        f.write(
            "Copyright (c) 2019-2024 justfont (https://justfont.com/huninn/)\n"
            "Based on Kosugi Maru (Copyright (c) 2010 MOTOYA CO.,LTD.) and Varela Round "
            "(Copyright (c) 2011-2016 The Varela Round Project Authors)\n\n" + ofl
        )
    for dst, rel in LICENSES.items():
        shutil.copyfile(os.path.join(SRC, rel), os.path.join(OUT, "licenses", dst))
    # 同一字族有多個 @font-face 時，瀏覽器從「最後宣告的」往前找涵蓋該字的那個。
    # ext 用的是整段範圍，範圍內也夾著 core 的字；所以 ext 全部宣告在 core 之前，
    # 常用字會先被（精準範圍的）core 接住，不會誤觸下載 ext。
    with open(CSS, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n\n".join(css[:1] + EXT_FACES + css[1:]) + "\n")
    print("寫入", os.path.relpath(CSS, ROOT))


if __name__ == "__main__":
    main()
