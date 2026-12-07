const { requirements } = require('./content');
const { lessons } = require('./lessons');
const all = [...lessons.flatMap((l) => l.exercises), ...requirements];
const base = `http://localhost:${process.env.PORT || 4321}`;
let api = async (url, data) => (await fetch(base + url, { method: 'POST', body: JSON.stringify(data) })).json();
const check = (id, sql) => api('/api/check', { id, sql, attempt: 1 });

(async () => {
  if (process.argv.includes('--static')) {
    const SQL = await require('sql.js')();
    api = require('./browser-api').createApi(SQL, { ...require('./content'), lessons, ...require('./grade') });
  }
  let failures = 0;
  const expect = (ok, label, r) => {
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}  ${r.error || r.reason || ''}`);
    if (!ok) failures++;
  };
  for (const e of all) {
    let r = await check(e.id, e.solution);
    expect(r.pass === true && r.result.rows.length > 0, `${e.id}: solution passes`, r);
    for (const sql of e.alsoRight) {
      r = await check(e.id, sql);
      expect(r.pass === true, `${e.id}: other correct query passes`, r);
    }
    for (const [i, sql] of e.wrong.entries()) {
      r = await check(e.id, sql);
      expect(r.pass === false && !!r.hint, `${e.id}: wrong #${i + 1} rejected`, r);
    }
  }
  for (const e of all) {
    const r = await check(e.id, `${e.solution};`);
    expect(r.pass === true, `${e.id}: solution with trailing ; passes`, r);
  }
  for (const section of lessons.flatMap((l) => l.sections)) {
    const r = await api('/api/run', { sql: section.example });
    expect(!r.error && r.rows.length > 0, `example runs: ${section.heading}`, r);
  }
  for (const sql of ['DELETE FROM transactions', 'DROP TABLE accounts', 'SELECT 1; DROP TABLE accounts']) {
    const r = await check('owner', sql);
    expect(!!r.error, `blocked: ${sql}`, r);
  }
  const r = await check('owner', all.find((e) => e.id === 'owner').solution);
  expect(r.pass === true, 'data intact after blocked statements', r);
  console.log(failures ? `${failures} FAILED` : 'ALL PASSED');
  process.exit(failures ? 1 : 0);
})();
