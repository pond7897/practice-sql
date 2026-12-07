const http = require('http');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { seed, requirements } = require('./content');
const { lessons } = require('./lessons');
const { verdict } = require('./grade');
const { cheatsheet } = require('./cheatsheet');
const graded = [...lessons.flatMap((l) => l.exercises), ...requirements];

const socketPath = process.env.LAB_SOCKET;
const port = Number(process.env.PORT || 4321);
const MAX_ROWS = 500;
const cm = 'node_modules/codemirror';
const assets = Object.fromEntries([
  `${cm}/lib/codemirror.js`, `${cm}/lib/codemirror.css`, `${cm}/mode/sql/sql.js`, `${cm}/addon/runmode/runmode.js`,
  `${cm}/addon/hint/show-hint.js`, `${cm}/addon/hint/show-hint.css`,
  `${cm}/addon/edit/matchbrackets.js`, `${cm}/addon/edit/closebrackets.js`, 'editor.js',
].map((file) => [`/${path.basename(file)}`, file]));

async function reset() {
  const db = await mysql.createConnection({ socketPath, user: 'root', charset: 'utf8mb4' });
  for (const sql of [
    'DROP DATABASE IF EXISTS fraudlab',
    'CREATE DATABASE fraudlab CHARACTER SET utf8mb4',
    'USE fraudlab',
    ...seed,
    "CREATE USER IF NOT EXISTS 'learner'@'localhost'",
    "GRANT SELECT ON fraudlab.* TO 'learner'@'localhost'",
  ]) await db.query(sql);
  await db.end();
}

async function run(sql) {
  const db = await mysql.createConnection({
    socketPath, user: 'learner', database: 'fraudlab', charset: 'utf8mb4', decimalNumbers: true, dateStrings: true,
  });
  try {
    await db.query(`SET SESSION max_execution_time = 3000, sql_select_limit = ${MAX_ROWS + 1}`);
    const [rows, fields] = await db.query({ sql, rowsAsArray: true });
    if (!fields) throw new Error('ต้องเป็นคำสั่ง SELECT ที่คืนผลลัพธ์');
    return { columns: fields.map((f) => f.name), rows };
  } finally {
    await db.end();
  }
}

const routes = {
  'GET /api/lesson': async () => {
    const tables = {};
    for (const name of ['customers', 'accounts', 'transactions']) tables[name] = await run(`SELECT * FROM ${name}`);
    const publicFields = ({ id, title, from, prompt }) => ({ id, title, from, prompt });
    return { tables, cheatsheet, lessons: lessons.map((l) => ({ ...l, exercises: l.exercises.map(publicFields) })), requirements: requirements.map(publicFields) };
  },
  'POST /api/run': async ({ sql }) => run(sql),
  'POST /api/check': async ({ id, sql, attempt }) => {
    const exercise = graded.find((e) => e.id === id);
    if (!exercise) throw new Error('ไม่พบโจทย์');
    const [got, want] = [await run(sql), await run(exercise.solution)];
    return verdict(got, want, exercise, attempt);
  },
};

async function body(req) {
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 20000) throw new Error('query ยาวเกินไป');
  }
  return text ? JSON.parse(text) : {};
}

reset().then(() => {
  http.createServer(async (req, res) => {
    const route = routes[`${req.method} ${req.url}`];
    if (!route) {
      if (req.method === 'GET' && Object.hasOwn(assets, req.url)) {
        res.writeHead(200, { 'content-type': `${req.url.endsWith('.css') ? 'text/css' : 'text/javascript'}; charset=utf-8` });
        return res.end(fs.readFileSync(path.join(__dirname, assets[req.url])));
      }
      if (req.url !== '/') return res.writeHead(404).end();
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
    }
    let payload;
    try {
      payload = await route(await body(req));
    } catch (error) {
      payload = { error: error.message };
    }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(payload));
  }).listen(port, '127.0.0.1', () => console.log(`เปิด http://localhost:${port}`));
});
