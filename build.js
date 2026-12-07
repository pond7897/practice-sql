// Writes the static site to docs/ for GitHub Pages.
const fs = require('fs');
const path = require('path');

const out = path.join(__dirname, 'docs');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);

const cm = 'node_modules/codemirror';
for (const file of [
  `${cm}/lib/codemirror.js`, `${cm}/lib/codemirror.css`, `${cm}/mode/sql/sql.js`, `${cm}/addon/runmode/runmode.js`,
  `${cm}/addon/hint/show-hint.js`, `${cm}/addon/hint/show-hint.css`, `${cm}/addon/edit/matchbrackets.js`,
  `${cm}/addon/edit/closebrackets.js`, `${cm}/LICENSE`, 'node_modules/sql.js/dist/sql-wasm.js', 'node_modules/sql.js/dist/sql-wasm.wasm', 'editor.js',
]) fs.copyFileSync(path.join(__dirname, file), path.join(out, path.basename(file)));

const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
const modules = ['content', 'demos', 'lessons', 'cheatsheet', 'grade', 'browser-api']
  .map((name) => `load('${name}', (module, require) => {\n${read(`${name}.js`)}});`).join('\n');
fs.writeFileSync(path.join(out, 'lab.js'), `(() => {
const loaded = {};
const load = (name, body) => {
  const module = { exports: {} };
  body(module, (path) => loaded[path.slice(2)]);
  loaded[name] = module.exports;
};
${modules}
const ready = initSqlJs({ locateFile: (file) => file }).then((SQL) =>
  loaded['browser-api'].createApi(SQL, { ...loaded.content, ...loaded.lessons, ...loaded.grade, ...loaded.cheatsheet }));
window.staticApi = async (url, data) => (await ready)(url, data);
})();
`);

const html = read('index.html')
  .replace('<script src="editor.js"></script>', '<script src="editor.js"></script>\n<script src="sql-wasm.js"></script>\n<script src="lab.js"></script>')
  .replace('ต้นแบบ ฐานข้อมูล MySQL จริง', 'รันในเบราว์เซอร์ด้วย SQLite ที่รับ syntax แบบ MySQL (บางจุดอาจต่างจาก MySQL จริง)');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('built docs/');
