// Usage : npm install katex@0.16 (dans un dossier de travail), puis
//   node compiler.js <source.src.html> <sortie.html>
// Les sources maths écrivent les formules en LaTeX : \( … \) en ligne, \[ … \] en bloc.
// Compile les pages : \( ... \) (en ligne) et \[ ... \] (bloc) -> KaTeX pré-rendu.
const fs = require("fs"), katex = require("katex");
const macros = { "\\R": "\\mathbb{R}", "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}", "\\D": "\\mathbb{D}", "\\Q": "\\mathbb{Q}" };
const [src, out] = process.argv.slice(2);
let s = fs.readFileSync(src, "utf8"), n = 0;
const rend = (tex, display) => { n++; try { return katex.renderToString(tex.trim(), { displayMode: display, throwOnError: true, macros, strict: "ignore", output: "html" }); } catch (e) { console.error("ERREUR TeX :", tex, "\n", e.message); process.exit(1); } };
s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => rend(t, true));
// une formule suivie d'une ponctuation ne doit pas en être séparée en fin de ligne
s = s.replace(/\\\(((?:(?!\\\))[\s\S])+?)\\\)([.,;:!?)»]+)/g, (_, t, p) => '<span class="nw">\\(' + t + '\\)' + p + '</span>');
s = s.replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => rend(t, false));
// typographie française : espaces insécables avant : ; ! ? » et après «
s = s.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]+>|[^<]+/g, m => m[0] === "<" ? m : m.replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"));
fs.writeFileSync(out, s);
console.log(out, n, "formules");
