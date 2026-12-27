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
APK_URL = "https://github.com/haauahwwk123-collab/deeni/releases/download/v19.0/deeni-v19.apk"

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
        return "hadith-data/%s" % name[12:]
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


for name in pages:
    place(name, page_target(name))
for name in assets:
    place(name, asset_target(name))

open(os.path.join(DST, ".nojekyll"), "w").close()

# service worker: new cache name so every client drops the v18 pages
sw = os.path.join(DST, "sw.js")
with open(sw, encoding="utf-8") as fh:
    text = fh.read()
with open(sw, "w", encoding="utf-8") as fh:
    fh.write(text.replace("deeni-web-v18", "deeni-web-v19"))

# the update modal hands out an APK, so it must never fire outside the app
inj = os.path.join(DST, "inject.js")
with open(inj, encoding="utf-8") as fh:
    text = fh.read()
old = "if (d && d.code > code && localStorage"
new = "if (d && window.DeeniNative && window.DeeniNative.versionCode && d.code > code && localStorage"
if old not in text:
    sys.exit("inject.js update check not found - refusing to write a wrong guard")
with open(inj, "w", encoding="utf-8") as fh:
    fh.write(text.replace(old, new, 1))

# keep the version file at 18 until the deploy is verified; the APK link is the release
ver = os.path.join(DST, "app-version.json")
with open(ver, encoding="utf-8") as fh:
    data = json.load(fh)
data["code"] = 18
data["name"] = "18"
data["apk"] = APK_URL
with open(ver, "w", encoding="utf-8") as fh:
    json.dump(data, fh, ensure_ascii=False)

count = sum(len(files) for _, _, files in os.walk(DST))
print("pages %d assets %d total %d" % (len(pages), len(assets), count))
