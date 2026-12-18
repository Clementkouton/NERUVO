// ============================================================
// Migration NERUVO : @tabler/icons-react → @/lib/icons (Papicons)
//  1. Réécrit les imports `@tabler/icons-react` vers `@/lib/icons`
//     (fusion dédupliquée si le fichier importe déjà `@/lib/icons`)
//  2. Supprime les props `stroke={...}` (Papicons = icônes remplies,
//     trait géré en interne). Les `stroke="..."` (chaînes, tracés SVG
//     de la carte du monde) ne sont PAS touchés.
//  3. Nettoie les types `stroke?: number` des ComponentType locaux
//  4. Remplace les mentions « Tabler » des commentaires par « Papicons »
// ============================================================
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SRC = new URL("../src", import.meta.url).pathname;

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(tsx?|jsx?)$/.test(name)) acc.push(p);
  }
  return acc;
}

const files = walk(SRC).filter(f => !f.endsWith("src/lib/icons.tsx"));
let touched = 0;

for (const file of files) {
  let code = readFileSync(file, "utf8");
  const before = code;

  // --- 1. Collecter les imports tabler (support multi-lignes) ---
  const tablerRe = /import\s+(type\s+)?\{([^}]*)\}\s+from\s+["']@tabler\/icons-react["'];?/g;
  const imports = [...code.matchAll(tablerRe)];
  if (imports.length === 0) {
    // Fichier sans import tabler mais peut-être avec des mentions stroke/types
  } else {
    const names = [];
    for (const m of imports) {
      for (const raw of m[2].split(",")) {
        const n = raw.trim().replace(/\/\*.*?\*\//g, "").trim();
        if (n) names.push(n);
      }
    }
    // Supprimer tous les blocs tabler
    code = code.replace(tablerRe, "");

    // Fusion avec un import @/lib/icons existant éventuel
    const libIconsRe = /import\s+\{([^}]*)\}\s+from\s+["']@\/lib\/icons["'];?/;
    const existing = code.match(libIconsRe);
    if (existing) {
      const existingNames = existing[1].split(",").map(s => s.trim()).filter(Boolean);
      const merged = [...existingNames];
      for (const n of names) if (!merged.includes(n)) merged.push(n);
      code = code.replace(
        libIconsRe,
        `import { ${merged.join(", ")} } from "@/lib/icons";`
      );
    } else {
      // Réinsérer l'import à la place du premier bloc supprimé
      const stmt = `import {\n  ${names.join(",\n  ")},\n} from "@/lib/icons";`;
      // Trouver la première ligne vide laissée par la suppression (ou insérer après le dernier import existant)
      const lastImportEnd = code.lastIndexOf(/^import[\s\S]*?;$/m.exec(code)?.[0] ?? "");
      if (lastImportEnd >= 0 && /^import[\s\S]*?;$/m.exec(code)) {
        const m2 = /^import[\s\S]*?;$/m.exec(code);
        const idx = m2.index + m2[0].length;
        code = code.slice(0, idx) + "\n" + stmt + code.slice(idx);
      } else {
        code = stmt + "\n" + code;
      }
    }
    // Nettoyer les doubles lignes vides laissées par les suppressions
    code = code.replace(/\n{3,}/g, "\n\n");
  }

  // --- 2. Supprimer les props stroke={...} (forme accolades uniquement) ---
  code = code.replace(/ stroke=\{[^{}]+\}/g, "");

  // --- 3. Types ComponentType locaux : retirer `stroke?: number;` ---
  code = code.replace(/ stroke\?: number; ?/g, "");

  // --- 4. Commentaires : Tabler → Papicons ---
  code = code.replace(/icônes Tabler exclusivement/g, "icônes Papicons (@getpapillon/papicons) exclusivement");
  code = code.replace(/composant Tabler/g, "composant Papicons");
  code = code.replace(/Icônes exclusives Tabler/g, "Icônes exclusives Papicons");

  if (code !== before) {
    writeFileSync(file, code);
    touched++;
    console.log("✔", relative(process.cwd(), file));
  }
}

console.log(`\n${touched} fichier(s) modifié(s).`);
