// ============================================================
// NERUVO — Moteurs d'exécution 100 % navigateur (zéro Docker)
// Portage TypeScript fidèle du prototype neruvo.html :
// - Python : Pyodide (WebAssembly) dans un Web Worker, fallback main thread
// - JS : iframe sandboxée + console capturée
// - HTML / CSS / p5 : iframe sandboxée + assertions DOM/getComputedStyle
// - SQL : sql.js (SQLite WebAssembly)
// - Shell & Git : système de fichiers virtuel simulé
// Module CLIENT uniquement (utilise document/Worker).
// ============================================================

export const PYODIDE_VER = "0.26.4";
export const SQLJS_VER = "1.11.0";
export const P5_VER = "1.9.4";
export const MONACO_VER = "0.52.2";

export interface ConsoleLine { level: "out" | "err"; text: string }
export interface RunResult { ok: boolean; stdout: string; error?: string | null; lines?: ConsoleLine[] }
export interface DomResult { label: string; ok: boolean }
export interface CanvasResult { label: string; ok: boolean; detail?: string }
export interface SqlResult { ok: boolean; columns?: string[]; rows?: unknown[][]; error?: string; empty?: boolean }
export interface GitCommit { msg: string; hash: string; files: string[]; branch: string }
export interface ShellLine { prompt?: string; cmd?: string; text?: string; err?: boolean }
export interface ShellState {
  cwd: string;
  user: string;
  history: string[];
  git: { inited: boolean; remote: { name: string; url: string } | null; branch: string; staged: Set<string>; commits: GitCommit[] };
}
export interface ShellSim {
  run(code: string): { transcript: ShellLine[]; cleared: boolean; state: ShellState };
  exists(p: string): boolean;
}

const _scriptCache: Record<string, Promise<void>> = {};
function loadScriptOnce(src: string): Promise<void> {
  if (!_scriptCache[src]) {
    _scriptCache[src] = new Promise<void>((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => res();
      s.onerror = () => rej(new Error("Chargement impossible : " + src));
      document.head.appendChild(s);
    });
  }
  return _scriptCache[src];
}

/* ==================== PYTHON (Pyodide) ==================== */
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VER}/full/`;
const _pyWorkerSrc = [
  "self.onmessage = async function(e) {",
  "  var id = e.data.id, code = e.data.code, inputs = e.data.inputs || [];",
  "  var out = [];",
  "  try {",
  "    if (!self.pyodide) {",
  `    importScripts("${PYODIDE_URL}pyodide.js");`,
  `    self.pyodide = await loadPyodide({ indexURL: "${PYODIDE_URL}" });`,
  "    }",
  "    var inputIdx = 0;",
  "    self.pyodide.setStdout({ batched: function(s) { out.push(s); } });",
  "    self.pyodide.setStderr({ batched: function(s) { out.push(s); } });",
  "    self.pyodide.setStdin({ stdin: function() { return inputIdx < inputs.length ? String(inputs[inputIdx++]) : \"\"; } });",
  "    await self.pyodide.loadPackagesFromImports(code);",
  "    await self.pyodide.runPythonAsync(code);",
  '    self.postMessage({ id: id, ok: true, stdout: out.join("\\n") });',
  "  } catch (err) {",
  "    var msg = String((err && err.message) || err);",
  '    self.postMessage({ id: id, ok: false, stdout: out.join("\\n"), error: msg });',
  "  }",
  "};",
].join("\n");

let _pyWorker: Worker & { _pending?: Map<number, (d: { ok: boolean; stdout: string; error?: string }) => void> } | null = null;
let _pyId = 0;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _pyMain: any = null;

function _newPyWorker() {
  const blob = new Blob([_pyWorkerSrc], { type: "text/javascript" });
  const w = new Worker(URL.createObjectURL(blob)) as Worker & { _pending?: Map<number, (d: never) => void> };
  const pending = new Map<number, (d: { ok: boolean; stdout: string; error?: string }) => void>();
  w.onmessage = (e: MessageEvent) => {
    const p = pending.get((e.data as { id: number }).id);
    if (p) {
      pending.delete((e.data as { id: number }).id);
      p(e.data as { ok: boolean; stdout: string; error?: string });
    }
  };
  w._pending = pending as never;
  return w as Worker & { _pending?: Map<number, (d: { ok: boolean; stdout: string; error?: string }) => void> };
}

function _pyRunWorker(code: string, inputs: string[], timeoutMs: number): Promise<RunResult> {
  return new Promise(resolve => {
    try {
      if (!_pyWorker) _pyWorker = _newPyWorker();
      const id = ++_pyId;
      const timer = setTimeout(() => {
        try { _pyWorker?.terminate(); } catch { /* déjà terminé */ }
        _pyWorker = null;
        resolve({ ok: false, stdout: "", error: `Temps dépassé (${Math.round(timeoutMs / 1000)} s). Une boucle infinie ? Le moteur a redémarré.` });
      }, timeoutMs);
      const pending = _pyWorker._pending!;
      pending.set(id, data => {
        clearTimeout(timer);
        resolve({ ok: data.ok, stdout: data.stdout, error: data.error ?? null });
      });
      _pyWorker.postMessage({ id, code, inputs });
    } catch (e) {
      resolve({ ok: false, stdout: "", error: "Worker indisponible : " + (e instanceof Error ? e.message : String(e)) });
    }
  });
}

async function _pyRunMain(code: string, inputs: string[]): Promise<RunResult> {
  await loadScriptOnce(`${PYODIDE_URL}pyodide.js`);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as unknown as { loadPyodide?: (o: { indexURL: string }) => Promise<any> };
  if (!_pyMain && w.loadPyodide) {
    _pyMain = await w.loadPyodide({ indexURL: PYODIDE_URL });
  }
  if (!_pyMain) return { ok: false, stdout: "", error: "Pyodide indisponible (hors-ligne ?)" };
  const out: string[] = [];
  _pyMain.setStdout({ batched: (s: string) => out.push(s) });
  _pyMain.setStderr({ batched: (s: string) => out.push(s) });
  let inputIdx = 0;
  _pyMain.setStdin({ stdin: () => (inputIdx < inputs.length ? String(inputs[inputIdx++]) : "") });
  try {
    await _pyMain.loadPackagesFromImports(code);
    await _pyMain.runPythonAsync(code);
    return { ok: true, stdout: out.join("\n") };
  } catch (err) {
    return { ok: false, stdout: out.join("\n"), error: String((err as Error)?.message ?? err) };
  }
}

export async function runPython(code: string, inputs: string[] = [], timeoutMs = 25_000): Promise<RunResult> {
  const r = await _pyRunWorker(code, inputs, timeoutMs);
  if (r.error && /Worker indisponible|importScripts|SecurityError/i.test(r.error)) {
    return _pyRunMain(code, inputs);
  }
  return r;
}

export function countInputs(code: string): number {
  return ((code || "").match(/input\s*\(/g) ?? []).length;
}

/* — Préchargement du moteur Python avec indicateur de statut réel —
   Rend « Moteur Python prêt » observable dans l'UI : le Worker charge
   Pyodide dès le montage de la leçon (code warm-up « pass »). */
export async function preloadPython(onStatus?: (status: string) => void): Promise<boolean> {
  onStatus?.("Téléchargement du moteur Python (WebAssembly)…");
  const warm = await new Promise<boolean>(resolve => {
    try {
      if (!_pyWorker) _pyWorker = _newPyWorker();
      const id = ++_pyId;
      const timer = setTimeout(() => resolve(false), 90_000);
      _pyWorker._pending!.set(id, data => {
        clearTimeout(timer);
        resolve(Boolean(data.ok));
      });
      _pyWorker.postMessage({ id, code: "pass", inputs: [] });
    } catch {
      resolve(false);
    }
  });
  if (warm) {
    onStatus?.("Moteur Python prêt");
    return true;
  }
  // Repli : chargement sur le thread principal (Worker indisponible)
  try {
    await _pyRunMain("pass", []);
    onStatus?.("Moteur Python prêt");
    return true;
  } catch {
    onStatus?.("Moteur Python indisponible (hors-ligne ?)");
    return false;
  }
}

/* — Traceback Python traduit et formaté (numéro de ligne + explication FR) — */
const PY_ERROR_FR: Record<string, string> = {
  NameError: "Nom inconnu : une variable ou une fonction est utilisée avant d'être définie (ou mal orthographiée).",
  SyntaxError: "Erreur de syntaxe : le code ne respecte pas la grammaire Python (deux-points oubliés, parenthèse ou guillemet non fermé ?).",
  IndentationError: "Erreur d'indentation : Python compte les espaces — aligne chaque bloc avec 4 espaces par niveau.",
  TabError: "Tabulation et espaces mélangés : utilise uniquement des espaces (4 par niveau d'indentation).",
  TypeError: "Types incompatibles : tu mélanges des types (ex : texte + nombre). Convertis avec str(), int() ou float().",
  ValueError: "Valeur invalide : le type est bon mais la valeur ne l'est pas (ex : int(\"abc\")).",
  IndexError: "Index hors limites : la liste est plus courte que l'index demandé — rappel, elle démarre à 0.",
  KeyError: "Clé absente : le dictionnaire ne contient pas cette clé — vérifie son orthographe exacte.",
  ZeroDivisionError: "Division par zéro : protège la division avec un if avant de diviser.",
  AttributeError: "Attribut inexistant : cette méthode ou propriété n'existe pas sur cet objet (vérifie le type réel).",
  ImportError: "Import impossible : vérifie l'orthographe exacte du module importé.",
  ModuleNotFoundError: "Module introuvable : ce module n'existe pas (ou n'est pas chargé dans le moteur) — vérifie le nom.",
  FileNotFoundError: "Fichier introuvable : le chemin est incorrect ou le fichier n'a pas été créé.",
};

export function formatPythonTraceback(error: string, code: string): string[] {
  const raw = String(error).split("\n").map(l => l.trimEnd()).filter(Boolean);
  const out: string[] = [];
  if (/Traceback/i.test(error)) out.push("Traceback Python (dernier appel en dernier) :");
  for (const line of raw) {
    const file = line.match(/File\s+\"<[^>]*>\",\s*line\s+(\d+)/);
    if (file) {
      const n = parseInt(file[1], 10);
      const src = code.split("\n")[n - 1];
      out.push(`Ligne ${n} : ${src ? src.trim() : "(source indisponible)"}`);
      continue;
    }
    const exc = line.match(/^([A-Za-z]*(?:Error|Exception))\b[:\s]*(.*)$/);
    if (exc) {
      out.push(`${exc[1]} : ${exc[2] || ""}`.trim());
      if (PY_ERROR_FR[exc[1]]) out.push(`    → ${PY_ERROR_FR[exc[1]]}`);
      continue;
    }
    if (!/Traceback|most recent call/i.test(line)) out.push(line);
  }
  return out.length ? out : [String(error)];
}

/* ==================== JS (iframe sandboxée) ==================== */
export function runJs(code: string): Promise<RunResult> {
  return new Promise(resolve => {
    const lines: ConsoleLine[] = [];
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { neruvoConsole?: boolean; level?: "out" | "err"; text?: string };
      if (d && d.neruvoConsole && d.level && d.text != null) lines.push({ level: d.level, text: d.text });
    };
    window.addEventListener("message", onMsg);
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";
    const safe = code.replace(/<\/script/gi, "<\\/script");
    iframe.srcdoc =
      "<!DOCTYPE html><html><head><meta charset=\"utf-8\"></head><body>" +
      "<scr" +
      "ipt>" +
      'function nfmt(v){ if (typeof v === "object" && v !== null) { try { return JSON.stringify(v); } catch(e) { return String(v); } } return String(v); }' +
      'function nsend(level, args){ try { parent.postMessage({ neruvoConsole: true, level: level, text: args.join(" ") }, "*"); } catch(e) {} }' +
      '["log","info","warn"].forEach(function(m){ console[m] = function(){ nsend("out", Array.prototype.map.call(arguments, nfmt)); }; });' +
      'console.error = function(){ nsend("err", Array.prototype.map.call(arguments, nfmt)); };' +
      'window.onerror = function(msg, src, line){ nsend("err", [msg + (line ? " — ligne " + line : "")]); return true; };' +
      "</scr" +
      "ipt>" +
      "<scr" +
      "ipt>try{\n" +
      safe +
      "\n}catch(e){ nsend(\"err\", [e.name + \": \" + e.message]); }</scr" +
      "ipt>" +
      "</body></html>";
    document.body.appendChild(iframe);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.removeEventListener("message", onMsg);
      setTimeout(() => iframe.remove(), 200);
      const stdout = lines.filter(l => l.level === "out").map(l => l.text).join("\n");
      const errLines = lines.filter(l => l.level === "err").map(l => l.text).join("\n");
      resolve({ ok: !errLines, stdout, error: errLines || null, lines });
    };
    let idle: ReturnType<typeof setTimeout> | null = null;
    const msgWatch = setInterval(() => {
      if (idle) clearTimeout(idle);
      idle = setTimeout(finish, 450);
    }, 150);
    setTimeout(() => {
      clearInterval(msgWatch);
      finish();
    }, 6000);
  });
}

/* ==================== HTML / CSS / p5 (iframe sandboxée, live) ==================== */
interface HtmlOpts { p5?: boolean; canvasMin?: number }
interface HtmlLiveResult { ok: boolean; domResults: DomResult[]; canvasResult: CanvasResult | null; iframe: HTMLIFrameElement }

export function runHtmlLive(htmlCode: string, domRules: DomRule[] = [], opts: HtmlOpts = {}): Promise<HtmlLiveResult> {
  return new Promise(resolve => {
    const iframe = document.createElement("iframe");
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { neruvoDom?: DomResult[]; neruvoCanvas?: CanvasResult };
      if (!d || (!d.neruvoDom && !d.neruvoCanvas)) return;
      window.removeEventListener("message", onMsg);
      clearTimeout(iv);
      resolve({ ok: true, domResults: d.neruvoDom ?? [], canvasResult: d.neruvoCanvas ?? null, iframe });
    };
    window.addEventListener("message", onMsg);
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.setAttribute("title", "aperçu");
    iframe.style.cssText = "width:100%;height:100%;border:none;background:#fff;flex:1;";
    const safeHtml = String(htmlCode).replace(/<\/script/gi, "<\\/script");
    // Pont console : capte console.log/warn/error du code de l'élève dans
    // l'aperçu en direct et les relaie à lesson-view (onglet « Console JS »).
    const bridge =
      "<scr" +
      "ipt>" +
      'function npfmt(v){ if (typeof v === "object" && v !== null) { try { return JSON.stringify(v); } catch(e) { return String(v); } } return String(v); }' +
      'function npsend(level, args){ try { parent.postMessage({ neruvoPreviewConsole: true, level: level, text: Array.prototype.map.call(args, npfmt).join(" ") }, "*"); } catch(e) {} }' +
      '["log","info","warn"].forEach(function(m){ console[m] = function(){ npsend("out", arguments); }; });' +
      'console.error = function(){ npsend("err", arguments); };' +
      'window.onerror = function(msg, src, line){ npsend("err", [msg + (line ? " — ligne " + line : "")]); return false; };' +
      "</scr" +
      "ipt>";
    const head = opts.p5
      ? `<meta charset="utf-8"><style>html,body{margin:0;padding:0;}</style><script src="https://cdn.jsdelivr.net/npm/p5@${P5_VER}/lib/p5.min.js"></` + "script>"
      : '<meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:18px;color:#101A3C;background:#FFFFFF;}</style>';
    let checker: string;
    if (opts.p5) {
      checker =
        "<scr" +
        "ipt>window.addEventListener(\"load\",function(){setTimeout(function(){" +
        'var c=document.querySelector("canvas");var diff=0;' +
        "if(c){try{var ctx=c.getContext(\"2d\");var d=ctx.getImageData(0,0,c.width,c.height).data;" +
        "for(var i=0;i<d.length;i+=16){if(Math.abs(d[i]-204)>25||Math.abs(d[i+1]-204)>25||Math.abs(d[i+2]-204)>25){diff++;}}}catch(e){}}" +
        `parent.postMessage({neruvoCanvas:{label:"Canvas réellement dessiné (pixels non vides)",ok:diff>${opts.canvasMin ?? 400},detail:diff+" pixels"}}, "*");` +
        "},700);});</scr" +
        "ipt>";
    } else {
      const rulesJson = JSON.stringify(domRules ?? []);
      checker =
        "<scr" +
        "ipt>window.addEventListener(\"load\",function(){setTimeout(function(){" +
        "var rules=" +
        rulesJson +
        ";" +
        'function ncs(v){return String(v).replace(/\\s+/g," ").trim();}' +
        "var results=rules.map(function(r){" +
        "var els=document.querySelectorAll(r.sel);" +
        'var ok=els.length>=(r.count||1);var label=(r.label||r.sel)+" — "+(r.count||1)+" requis, trouvé "+els.length;' +
        'if(ok&&r.text){ok=Array.prototype.some.call(els,function(el){return el.textContent.replace(/\\s+/g," ").trim().indexOf(r.text.replace(/\\s+/g," ").trim())!==-1;});label=(r.label||r.sel)+" contient « "+r.text+" »";}' +
        "if(ok&&r.style){var el=els[0];var cs=window.getComputedStyle(el);" +
        'Object.keys(r.style).forEach(function(p){var want=ncs(r.style[p]);var prop=p.replace(/[A-Z]/g,function(m){return "-"+m.toLowerCase();});var got=ncs(cs.getPropertyValue(prop)||cs[p]);' +
        'if(got!==want){ok=false;label=(r.label||r.sel)+" — "+p+" attendu "+want+", obtenu "+got;}});}' +
        "return {label:label,ok:ok};});" +
        'parent.postMessage({neruvoDom:results},"*");' +
        "},150);});</scr" +
        "ipt>";
    }
    iframe.srcdoc = `<!DOCTYPE html><html><head>${head}</head><body>${bridge}${safeHtml}${checker}</body></html>`;
    document.body.appendChild(iframe);
    const iv = setTimeout(() => {
      window.removeEventListener("message", onMsg);
      resolve({ ok: false, domResults: [{ label: "Aperçu introuvable ou trop lent (CDN p5 ?)", ok: false }], canvasResult: null, iframe });
    }, 12_000);
  });
}

export interface DomRule {
  sel: string;
  count?: number;
  text?: string;
  label?: string;
  style?: Record<string, string>;
}

/* ==================== SQL (sql.js) ============================ */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _sqlJs: any = null;
export interface SqlDbSpec { name: string; schema: string[] }

export async function runSql(query: string, dbSpec: SqlDbSpec): Promise<SqlResult> {
  try {
    if (!_sqlJs) {
      await loadScriptOnce(`https://cdn.jsdelivr.net/npm/sql.js@${SQLJS_VER}/dist/sql-wasm.js`);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as unknown as { initSqlJs?: (o: { locateFile: (f: string) => string }) => Promise<any> };
      if (!w.initSqlJs) throw new Error("sql.js indisponible (hors-ligne ?)");
      _sqlJs = await w.initSqlJs({ locateFile: f => `https://cdn.jsdelivr.net/npm/sql.js@${SQLJS_VER}/dist/${f}` });
    }
    const db = new _sqlJs.Database();
    dbSpec.schema.forEach((stmt: string) => db.run(stmt));
    const res = db.exec(query);
    db.close();
    if (!res.length) return { ok: true, columns: [], rows: [], empty: true };
    return { ok: true, columns: res[0].columns, rows: res[0].values };
  } catch (err) {
    return { ok: false, error: String((err as Error)?.message ?? err) };
  }
}

/* ==================== SHELL & GIT simulés ==================== */
function uid(n: number): string {
  return Math.random().toString(36).slice(2, 2 + n);
}

export interface ShellSeed {
  cwd?: string;
  files?: Record<string, string>;
  dirs?: string[];
  git?: { inited?: boolean; branch?: string; commits?: GitCommit[]; staged?: string[] };
}

export function makeShell(seed: ShellSeed): ShellSim {
  const fs: { files: Record<string, string>; dirs: Set<string> } = {
    files: Object.assign({}, seed.files ?? {}),
    dirs: new Set(seed.dirs ?? []),
  };
  const st: ShellState = {
    cwd: seed.cwd ?? "/home/awa",
    user: "awa",
    history: [],
    git: {
      inited: seed.git?.inited ?? false,
      remote: null,
      branch: seed.git?.branch ?? "main",
      staged: new Set(seed.git?.staged ?? []),
      commits: [...(seed.git?.commits ?? [])],
    },
  };
  const HOME = "/home/awa";

  function resolve(p: string): string {
    if (!p || p === "~") return st.cwd;
    let q = p.replace(/^~(?=\/|$)/, HOME);
    if (!q.startsWith("/")) q = st.cwd + "/" + q;
    const parts: string[] = [];
    q.split("/").forEach(seg => {
      if (!seg || seg === ".") return;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    });
    return "/" + parts.join("/");
  }
  const parent = (p: string) => {
    const q = resolve(p).split("/").slice(0, -1).join("/");
    return q || "/";
  };
  const baseName = (p: string) => resolve(p).split("/").pop() ?? "";
  const isDir = (p: string) => fs.dirs.has(resolve(p));
  const shortPath = (p: string) => (p === HOME ? "~" : p.startsWith(HOME + "/") ? "~/" + p.slice(HOME.length + 1) : p);

  function listDir(path: string, all: boolean): string[] | null {
    const target = resolve(path || ".");
    if (!isDir(target)) return null;
    const names: string[] = [];
    fs.dirs.forEach(d => {
      if (d === target) return;
      if (parent(d) === target) {
        const n = baseName(d);
        if (all || !n.startsWith(".")) names.push(n + "/");
      }
    });
    Object.keys(fs.files).forEach(f => {
      if (parent(f) === target) {
        const n = baseName(f);
        if (all || !n.startsWith(".")) names.push(n);
      }
    });
    return names.sort((a, b) => a.localeCompare(b));
  }

  function tokenize(line: string): string[] {
    const toks: string[] = [];
    const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(line))) toks.push(m[1] != null ? m[1] : (m[2] != null ? m[2] : m[3]));
    return toks;
  }

  interface LineResult { out: string[]; error?: string; clear?: boolean }

  function runLine(line: string): LineResult {
    st.history.push(line);
    const toks = tokenize(line.trim());
    const O: string[] = [];
    if (!toks.length) return { out: [] };
    const cmd = toks[0];
    const args = toks.slice(1);
    const err = (msg: string): LineResult => ({ out: O, error: msg });
    switch (cmd) {
      case "help":
        return { out: ["Commandes : pwd, ls [-a], cd, mkdir, touch, cat, echo [texte] > fichier, mv, cp, rm [-r], rmdir, clear, whoami,", "git : init, --version, status, add, commit -m \"msg\", log, branch, remote add, push"] };
      case "clear":
        return { out: [], clear: true };
      case "whoami":
        return { out: [st.user] };
      case "pwd":
        return { out: [st.cwd] };
      case "echo": {
        const gi = args.indexOf(">");
        if (gi === -1) return { out: [args.join(" ")] };
        const text = args.slice(0, gi).join(" ");
        const file = resolve(args[gi + 1] ?? "");
        if (!file || !baseName(file)) return err("echo : nom de fichier manquant après >");
        fs.files[file] = text + "\n";
        return { out: [] };
      }
      case "ls": {
        const all = args.includes("-a") || args.includes("-la") || args.includes("-al");
        const target = args.find(a => !a.startsWith("-")) ?? ".";
        const names = listDir(target, all);
        if (names === null) return err("ls : impossible d'accéder à " + target);
        return { out: names.length ? [names.join("  ")] : ["(dossier vide)"] };
      }
      case "cd": {
        const target = resolve(args[0] ?? "~");
        if (!isDir(target)) return err("cd : aucun dossier " + (args[0] ?? ""));
        st.cwd = target;
        return { out: [] };
      }
      case "mkdir": {
        if (!args.length) return err("mkdir : nom de dossier manquant");
        args.forEach(a => fs.dirs.add(resolve(a)));
        return { out: [] };
      }
      case "touch": {
        if (!args.length) return err("touch : nom de fichier manquant");
        args.forEach(a => {
          const f = resolve(a);
          if (!fs.files[f]) fs.files[f] = "";
        });
        return { out: [] };
      }
      case "cat": {
        if (!args.length) return err("cat : fichier manquant");
        const f = fs.files[resolve(args[0])];
        if (f === undefined) return err("cat : " + args[0] + " : aucun fichier de ce type");
        return { out: f.replace(/\n$/, "").split("\n") };
      }
      case "mv":
      case "cp": {
        if (args.length < 2) return err(cmd + " : source et destination requises");
        const src = resolve(args[0]);
        let dst = resolve(args[1]);
        const content = fs.files[src];
        if (content === undefined && !isDir(src)) return err(cmd + " : " + args[0] + " introuvable");
        if (isDir(dst)) dst = dst + "/" + baseName(src);
        if (content !== undefined) {
          fs.files[dst] = content;
          if (cmd === "mv") delete fs.files[src];
        }
        return { out: [] };
      }
      case "rm": {
        const rec = args.includes("-r") || args.includes("-rf");
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return err("rm : cible manquante");
        for (const t of targets) {
          const p = resolve(t);
          if (fs.files[p] !== undefined) delete fs.files[p];
          else if (isDir(p) && rec) {
            fs.dirs.delete(p);
            fs.dirs.forEach(d => {
              if (d.startsWith(p + "/")) fs.dirs.delete(d);
            });
            Object.keys(fs.files).forEach(f => {
              if (f.startsWith(p + "/")) delete fs.files[f];
            });
          } else return err("rm : " + t + " introuvable (utilise rm -r pour un dossier)");
        }
        return { out: [] };
      }
      case "rmdir": {
        const p = resolve(args[0] ?? "");
        if (!isDir(p)) return err("rmdir : " + (args[0] ?? "") + " n'est pas un dossier");
        if ((listDir(p, true) ?? []).length > 0) return err("rmdir : " + (args[0] ?? "") + " n'est pas vide");
        fs.dirs.delete(p);
        return { out: [] };
      }
      case "git": {
        const g = st.git;
        const sub = args[0];
        if (sub === "--version") return { out: ["git version 2.45.1 (simulateur NERUVO)"] };
        if (!g.inited && sub !== "init") return err("git : ce dossier n'est pas un dépôt — lance d'abord « git init »");
        if (sub === "init") {
          if (g.inited) return { out: ["Dépôt Git déjà initialisé dans " + shortPath(st.cwd)] };
          g.inited = true;
          return { out: ["Dépôt Git vide initialisé dans " + shortPath(st.cwd) + "/.git/"] };
        }
        if (sub === "status") {
          const untracked = Object.keys(fs.files).filter(f => parent(f) === st.cwd && !baseName(f).startsWith("."));
          const lines = ["Sur la branche " + g.branch];
          if (g.staged.size) lines.push("Modifications indexées :", ...Array.from(g.staged).map(f => "  + " + baseName(f)));
          const unstaged = untracked.filter(f => !g.staged.has(f) && !g.commits.some(c => c.files.includes(f)));
          if (unstaged.length) lines.push("Fichiers non suivis :", ...unstaged.map(f => "  ? " + baseName(f)));
          if (!g.staged.size && !unstaged.length) lines.push("Rien à committer, arborescence propre ✓");
          return { out: lines };
        }
        if (sub === "add") {
          const targets = args.slice(1);
          if (!targets.length) return err("git add : fichier manquant");
          targets.forEach(t => {
            if (t === ".") {
              Object.keys(fs.files).forEach(f => {
                if (parent(f) === st.cwd) g.staged.add(f);
              });
            } else {
              const p = resolve(t);
              if (fs.files[p] === undefined) O.push("fatal : " + t + " introuvable");
              else g.staged.add(p);
            }
          });
          return { out: O };
        }
        if (sub === "commit") {
          const mi = args.indexOf("-m");
          if (mi === -1 || !args[mi + 1]) return err('git commit : message requis (git commit -m "message")');
          if (!g.staged.size) return err("git commit : rien à committer (fais d'abord git add)");
          g.commits.push({ msg: args[mi + 1], hash: uid(7).toLowerCase(), files: Array.from(g.staged), branch: g.branch });
          g.staged.clear();
          const c = g.commits[g.commits.length - 1];
          return { out: ["[" + c.branch + " " + c.hash + "] " + c.msg, c.files.length + " fichier(s) commité(s)"] };
        }
        if (sub === "log") {
          if (!g.commits.length) return err("git log : aucun commit pour l'instant");
          return { out: [...g.commits].reverse().map(c => `commit ${c.hash}\nAuteur : ${st.user} <${st.user}@neruvo.app>\n\n    ${c.msg}`) };
        }
        if (sub === "branch") {
          if (args[1]) {
            g.branch = args[1];
            return { out: ["Branche créée et activée : " + args[1]] };
          }
          return { out: ["* " + g.branch] };
        }
        if (sub === "remote") {
          if (args[1] === "add" && args[2] && args[3]) {
            g.remote = { name: args[2], url: args[3] };
            return { out: [] };
          }
          if (args[1] === "-v") return g.remote ? { out: [g.remote.name + "\t" + g.remote.url] } : err("git remote : aucun remote configuré");
          return err("git remote : usage — git remote add <nom> <url>");
        }
        if (sub === "push") {
          if (!g.remote) return err("git push : aucun remote — fais d'abord git remote add origin <url>");
          if (!g.commits.length) return err("git push : aucun commit à pousser");
          return { out: ["Énumération des objets : " + g.commits.length * 3 + ", terminé.", "Écriture des objets : 100% (terminé)", "Vers " + g.remote.url, " * [nouvelle branche] " + g.branch + " -> " + g.branch, "Branche " + g.branch + " à jour avec origin/" + g.branch + " ✓"] };
        }
        return err("git : sous-commande inconnue « " + (sub ?? "") + " »");
      }
      default:
        return err(cmd + " : commande introuvable. Tape « help » pour la liste.");
    }
  }

  return {
    run(code: string) {
      const lines = String(code).split("\n");
      const transcript: ShellLine[] = [];
      let cleared = false;
      for (const raw of lines) {
        if (!raw.trim()) continue;
        transcript.push({ prompt: `${st.user}@neruvo:${shortPath(st.cwd)}$`, cmd: raw });
        const res = runLine(raw);
        if (res.clear) {
          cleared = true;
          transcript.length = 0;
          continue;
        }
        (res.out ?? []).forEach(l => transcript.push({ text: l }));
        if (res.error) transcript.push({ text: res.error, err: true });
      }
      return { transcript, cleared, state: st };
    },
    exists(p: string) {
      let abs = String(p ?? "").replace(/^~(?=\/|$)/, HOME);
      if (!abs.startsWith("/")) abs = (seed.cwd ?? "/home/awa") + "/" + abs;
      const parts: string[] = [];
      abs.split("/").forEach(seg => {
        if (!seg || seg === ".") return;
        if (seg === "..") parts.pop();
        else parts.push(seg);
      });
      const full = "/" + parts.join("/");
      return Object.prototype.hasOwnProperty.call(fs.files, full);
    },
  };
}
