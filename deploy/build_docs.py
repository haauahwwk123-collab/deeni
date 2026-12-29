#!/usr/bin/env python3
"""Lay the released Deeni APK's assets/site out as a GitHub Pages site in docs/.

Run from the repo root after unzipping the APK to /tmp/apkx.
Pages cannot serve the flat names the APK uses (quran__2), so every page is
written as <name>/index.html, and the hadith data files keep the directory the
app fetches (/hadith-data/bukhari).
"""
import json
import os
import shutil
import sys

SRC = "/tmp/apkx/assets/site"
DST = "docs"
CODE = 22
NAME = "22"
APK_URL = "https://github.com/haauahwwk123-collab/deeni/releases/download/v22.0/deeni-v22.apk"

if not os.path.isdir(SRC):
    sys.exit("missing %s - unzip the APK first" % SRC)


def page_target(name):
    if name == "index":
        return "index.html"
    if name.startswith("quran__"):
        return "quran/%s/index.html" % name[7:]
    if name.startswith("hadith__"):
        return "hadith/%s/index.html" % name[8:]
    return "%s/index.html" % name


def asset_target(name):
    if name.startswith("hadith-data__"):
        return "hadith-data/%s" % name[13:]
    return name


pages, assets = [], []
for name in sorted(os.listdir(SRC)):
    path = os.path.join(SRC, name)
    if not os.path.isfile(path):
        continue
    with open(path, "rb") as fh:
        head = fh.read(4000)
    (pages if b"<html" in head else assets).append(name)

shutil.rmtree(DST, ignore_errors=True)
os.makedirs(DST, exist_ok=True)


def place(src_name, rel):
    out = os.path.join(DST, rel)
    parent = os.path.dirname(out)
    if parent:
        os.makedirs(parent, exist_ok=True)
    shutil.copy2(os.path.join(SRC, src_name), out)


import re as _re

for name in pages:
    place(name, page_target(name))

# The version the pages show must come from the APK's own versionCode, never a
# hand-edited literal: rewrite DEEN_VERSION in every page to CODE.
for name in pages:
    out = os.path.join(DST, page_target(name))
    with open(out, encoding="utf-8") as fh:
        text = fh.read()
    if "DEEN_VERSION" not in text:
        # pages that never carried the constant still need the web build's version,
        # otherwise the web stub reports 0 and offers an update that does not exist
        if "</head>" in text:
            text = text.replace("</head>", "<script>var DEEN_VERSION = %d;</script>\n</head>" % CODE, 1)
        else:
            text = "<script>var DEEN_VERSION = %d;</script>\n" % CODE + text
    else:
        text = _re.sub(r"var DEEN_VERSION = \d+;", "var DEEN_VERSION = %d;" % CODE, text)
    with open(out, "w", encoding="utf-8") as fh:
        fh.write(text)
for name in assets:
    place(name, asset_target(name))

open(os.path.join(DST, ".nojekyll"), "w").close()

sw = os.path.join(DST, "sw.js")
with open(sw, encoding="utf-8") as fh:
    text = fh.read()
with open(sw, "w", encoding="utf-8") as fh:
    fh.write(_re.sub(r"deeni-web-v\d+", "deeni-web-v%d" % CODE, text))

inj = os.path.join(DST, "inject.js")
with open(inj, encoding="utf-8") as fh:
    text = fh.read()
old = "if (d && d.code > code && localStorage"
new = "if (d && window.DeeniNative && window.DeeniNative.versionCode && d.code > code && localStorage"
if old not in text:
    sys.exit("inject.js update check not found - refusing to write a wrong guard")
with open(inj, "w", encoding="utf-8") as fh:
    fh.write(text.replace(old, new, 1))

def apk_version_code(path):
    """Read versionCode straight out of the APK's binary AndroidManifest.xml."""
    import struct
    import zipfile
    with zipfile.ZipFile(path) as z:
        data = z.read("AndroidManifest.xml")
    def chunks():
        typ, hsz, size = struct.unpack_from("<HHI", data, 0)
        off = hsz
        while off < size:
            t, h, s = struct.unpack_from("<HHI", data, off)
            yield t, off, h, s
            if s == 0:
                return
            off += s
    pool = resmap = None
    for t, off, h, s in chunks():
        if t == 0x0001 and pool is None:
            strCount, _sc, flags, stringsStart, _st = struct.unpack_from("<IIIII", data, off + 8)
            pool = (list(struct.unpack_from("<%dI" % strCount, data, off + h)), off + stringsStart, bool(flags & (1 << 8)))
        elif t == 0x0180:
            resmap = (off, h, s)
    offs, base, utf8 = pool
    ids = list(struct.unpack_from("<%dI" % ((resmap[2] - resmap[1]) // 4), data, resmap[0] + resmap[1]))
    for t, off, h, s in chunks():
        if t != 0x0102:
            continue
        attrStart, attrSize, attrCount = struct.unpack_from("<HHH", data, off + 24)
        for i in range(attrCount):
            a = off + 16 + attrStart + i * attrSize
            aname = struct.unpack_from("<I", data, a + 4)[0]
            rid = ids[aname] if aname < len(ids) else None
            if rid == 0x0101021b:
                return struct.unpack_from("<I", data, a + 16)[0]
    raise SystemExit("versionCode attribute not found in AndroidManifest.xml")

if os.path.isfile("/tmp/deeni.apk"):
    _code = apk_version_code("/tmp/deeni.apk")
    if _code != CODE:
        sys.exit("version mismatch: the APK is %d but build_docs.py says %d" % (_code, CODE))
    print("apk versionCode %d matches CODE" % _code)

ver = os.path.join(DST, "app-version.json")
with open(ver, encoding="utf-8") as fh:
    data = json.load(fh)
data["code"] = CODE
data["name"] = NAME
data["apk"] = APK_URL
with open(ver, "w", encoding="utf-8") as fh:
    json.dump(data, fh, ensure_ascii=False)

count = sum(len(files) for _, _, files in os.walk(DST))
print("pages %d assets %d total %d" % (len(pages), len(assets), count))
