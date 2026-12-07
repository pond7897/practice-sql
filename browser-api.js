// Runs the lab in the browser on SQLite, accepting the MySQL syntax the lessons teach.
const MAX_ROWS = 500;
const UNIT_SECONDS = { SECOND: 1, MINUTE: 60, HOUR: 3600, DAY: 86400 };

function fromMysql(sql) {
  return sql
    .replace(/'(\d{4}-\d\d-\d\d \d\d:\d\d)'/g, "'$1:00'")
    .replace(/([\w.]+)\s*([+-])\s*INTERVAL\s+(\d+)\s+(SECOND|MINUTE|HOUR|DAY)\b/gi, (_, value, sign, n, unit) => `datetime(${value}, '${sign}${n} ${unit.toLowerCase()}s')`)
    .replace(/\bTIMESTAMPDIFF\s*\(\s*(SECOND|MINUTE|HOUR|DAY)\s*,/gi, (_, unit) => `TIMESTAMPDIFF('${unit.toUpperCase()}',`);
}

function createApi(SQL, { seed, lessons, requirements, verdict, cheatsheet }) {
  const db = new SQL.Database();
  const epoch = (text) => Date.parse(text.replace(' ', 'T') + 'Z') / 1000;
  db.create_function('HOUR', (time) => (time === null ? null : new Date(epoch(time) * 1000).getUTCHours()));
  db.create_function('TIMESTAMPDIFF', (unit, from, to) => (from === null || to === null ? null : Math.trunc((epoch(to) - epoch(from)) / UNIT_SECONDS[unit])));
  for (const statement of seed) db.run(statement.replace(/DECIMAL\(\d+,\d+\)/g, 'REAL'));
  db.run('PRAGMA query_only = ON');

  const graded = [...lessons.flatMap((l) => l.exercises), ...requirements];

  function run(sql) {
    const text = String(sql).replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, ' ').trim().replace(/;+\s*$/, '');
    if (!/^\(*\s*(SELECT|WITH)\b/i.test(text)) throw new Error('ใช้ได้เฉพาะคำสั่ง SELECT หรือ WITH');
    if (text.replace(/'(?:[^']|'')*'/g, "''").includes(';')) throw new Error('รันได้ครั้งละ 1 คำสั่ง');
    const statement = db.prepare(fromMysql(text));
    try {
      const rows = [];
      while (rows.length <= MAX_ROWS && statement.step()) rows.push(statement.get());
      return { columns: statement.getColumnNames(), rows };
    } finally {
      statement.free();
    }
  }

  const routes = {
    '/api/lesson': () => {
      const tables = {};
      for (const name of ['customers', 'accounts', 'transactions']) tables[name] = run(`SELECT * FROM ${name}`);
      const publicFields = ({ id, title, from, prompt }) => ({ id, title, from, prompt });
      return { tables, cheatsheet, lessons: lessons.map((l) => ({ ...l, exercises: l.exercises.map(publicFields) })), requirements: requirements.map(publicFields) };
    },
    '/api/run': ({ sql }) => run(sql),
    '/api/check': ({ id, sql, attempt }) => {
      const exercise = graded.find((e) => e.id === id);
      if (!exercise) throw new Error('ไม่พบโจทย์');
      return verdict(run(sql), run(exercise.solution), exercise, attempt);
    },
  };

  return async (url, data) => {
    try {
      return routes[url](data || {});
    } catch (error) {
      return { error: error.message };
    }
  };
}

if (typeof module !== 'undefined') module.exports = { createApi };
