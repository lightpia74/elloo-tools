#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rebuild the Elloo Tools homepage and stage the FLAT repo layout for GitHub (elloo-tools) → Vercel.

Repo layout (flat, so a single GitHub web "upload files" commit can carry all demos):
  /index.html, /en/index.html, /assets/*, /<slug>.html (75 demos + legacy), /<slug>-en.html (3 English subpages),
  /middleware.js, /vercel.json (cleanUrls + rewrites /<slug>/ → /<slug>.html), /package.json,
  /sitemap.xml, /robots.txt, /llms.txt, /README.md, /_build/*

Output: /workspace/work/elloo_tools_deploy_flat/  (+ upload_plan.json)
Usage:
  python3 publish_hub.py                # build hub + stage flat deploy folder
  python3 publish_hub.py --skip-build   # stage the existing build only
Note: pushing directly with `git push` is denied for the Pickle GitHub app (read-only Contents);
upload the staged files through the logged-in GitHub web UI (upload/main, upload/main/assets, ...).
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEPLOY = os.environ.get("DEPLOY_DIR", "/workspace/work/elloo_tools_deploy_flat")

ROOT_FILES = ["index.html", "middleware.js", "vercel.json", "package.json", "README.md", "sitemap.xml", "robots.txt", "llms.txt"]
EN_SUB_SLUGS = ("quotekit-demo", "fieldlog", "yearend-kit")


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    skip_build = "--skip-build" in sys.argv
    if not skip_build:
        subprocess.run([sys.executable, os.path.join(HERE, "build_hub.py")], cwd=HERE, check=True)

    manifest = json.load(open(os.path.join(HERE, "demo_manifest.json"), encoding="utf-8"))
    demos = manifest["demos"]

    if os.path.isdir(DEPLOY):
        shutil.rmtree(DEPLOY)
    os.makedirs(os.path.join(DEPLOY, "assets"))
    os.makedirs(os.path.join(DEPLOY, "en"))
    os.makedirs(os.path.join(DEPLOY, "_build"))

    # ---- root files ----
    for f in ROOT_FILES:
        shutil.copyfile(os.path.join(HERE, f), os.path.join(DEPLOY, f))

    # ---- assets ----
    for f in sorted(os.listdir(os.path.join(HERE, "assets"))):
        src = os.path.join(HERE, "assets", f)
        if os.path.isfile(src):
            shutil.copyfile(src, os.path.join(DEPLOY, "assets", f))

    # ---- en homepage ----
    shutil.copyfile(os.path.join(HERE, "en", "index.html"), os.path.join(DEPLOY, "en", "index.html"))

    # ---- demos flattened: <slug>.html (+ <slug>-en.html) ----
    root_html = []
    changed_rel = 0
    for d in demos:
        slug = d["slug"]
        src = os.path.join(HERE, slug, "index.html")
        html = open(src, encoding="utf-8", errors="ignore").read()
        if os.path.exists(os.path.join(HERE, slug, "en", "index.html")):
            # make the English subpage link absolute so it works with or without trailing slash
            new = html.replace('href="en/"', f'href="/{slug}/en/"')
            changed_rel += (new != html)
            html = new
        with open(os.path.join(DEPLOY, slug + ".html"), "w", encoding="utf-8") as fh:
            fh.write(html)
        root_html.append(slug + ".html")
        enp = os.path.join(HERE, slug, "en", "index.html")
        if os.path.exists(enp):
            ehtml = open(enp, encoding="utf-8", errors="ignore").read()
            ehtml2 = ehtml.replace('href="../"', f'href="/{slug}/"')
            changed_rel += (ehtml2 != ehtml)
            with open(os.path.join(DEPLOY, slug + "-en.html"), "w", encoding="utf-8") as fh:
                fh.write(ehtml2)
            root_html.append(slug + "-en.html")

    # ---- returncs redirect page (was /returncs/index.html) ----
    rc = os.path.join(HERE, "returncs", "index.html")
    if os.path.exists(rc):
        shutil.copyfile(rc, os.path.join(DEPLOY, "returncs.html"))
        root_html.append("returncs.html")

    # ---- _build snapshot ----
    for f in ("build_hub.py", "asset_prep.py", "publish_hub.py"):
        shutil.copyfile(os.path.join(HERE, f), os.path.join(DEPLOY, "_build", f))

    # ---- upload plan (groups mirror GitHub upload targets) ----
    def files_in(*names):
        out = []
        for n in names:
            p = os.path.join(DEPLOY, n)
            if os.path.isfile(p):
                out.append({"name": n, "path": os.path.relpath(p, "/workspace"), "bytes": os.path.getsize(p), "sha256": sha(p)})
        return out

    plan = {
        "deploy_dir": DEPLOY,
        "groups": {
            "assets": files_in(*sorted(os.listdir(os.path.join(DEPLOY, "assets"))) if False else [f"assets/{x}" for x in sorted(os.listdir(os.path.join(DEPLOY, "assets")))]),
            "en": files_in("en/index.html"),
            "_build": files_in("_build/build_hub.py", "_build/asset_prep.py", "_build/publish_hub.py"),
            "root": files_in(*ROOT_FILES, *root_html),
        },
        "relative_links_absolutized": changed_rel,
        "root_file_count": len(ROOT_FILES) + len(root_html),
    }
    json.dump(plan, open(os.path.join(DEPLOY, "upload_plan.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: len(v) if isinstance(v, list) else v for k, v in plan.items()}, ensure_ascii=False))


if __name__ == "__main__":
    main()
