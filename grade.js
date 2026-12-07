function difference(got, want, ordered) {
  if (got.columns.length !== want.columns.length) {
    return `จำนวนคอลัมน์ไม่ตรง ได้ ${got.columns.length} ต้องการ ${want.columns.length}`;
  }
  if (got.rows.length !== want.rows.length) {
    return `จำนวนแถวไม่ตรง ได้ ${got.rows.length} ต้องการ ${want.rows.length}`;
  }
  const keys = (r) => r.rows.map((row) => JSON.stringify(row));
  const a = keys(got);
  const b = keys(want);
  if ([...a].sort().join('\n') !== [...b].sort().join('\n')) return 'จำนวนแถวตรง แต่ค่าหรือลำดับคอลัมน์ไม่ตรง';
  if (ordered && a.join('\n') !== b.join('\n')) return 'ข้อมูลถูก แต่ลำดับแถวไม่ตรง';
  return null;
}

function verdict(got, want, exercise, attempt) {
  const reason = difference(got, want, exercise.ordered);
  const hint = reason && exercise.hints[Math.min(Math.max(attempt || 1, 1), exercise.hints.length) - 1];
  return { pass: !reason, reason, hint, result: got };
}

if (typeof module !== 'undefined') module.exports = { verdict };
