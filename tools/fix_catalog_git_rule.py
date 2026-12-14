#!/usr/bin/env python3
# Corrige l'incohérence détectée par l'audit : la règle state.commits=2 de la
# leçon git/01-introduction/04-git-workflow contredit à la fois sa solution de
# référence (1 seul commit) et ses propres motifs cmds (1 seul git commit).
# Application aux deux copies du catalogue (prisma/ et src/data/).
import json, sys

FIX = {("git", "01-introduction", "04-git-workflow"): {"state.commits": 1}}

for target in sys.argv[1:]:
    with open(target, encoding="utf-8") as f:
        data = json.load(f)
    n = 0
    for c in data["courses"]:
        for ch in c["chapters"]:
            for l in ch["lessons"]:
                key = (c["slug"], ch["slug"], l["slug"])
                if key in FIX:
                    for path, val in FIX[key].items():
                        section, field = path.split(".")
                        old = l["rules"].get(section, {}).get(field)
                        l["rules"][section][field] = val
                        print(f"{target}: {key[2]} — {section}.{field} {old} → {val}")
                        n += 1
    with open(target, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"  ({n} correction(s) appliquée(s) à {target})")
