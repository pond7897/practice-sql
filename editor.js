const SNIPPETS = [
  ['sel', 'SELECT ___\nFROM ___'],
  ['selw', 'SELECT ___\nFROM ___\nWHERE ___'],
  ['join', 'JOIN ___ ON ___ = ___'],
  ['ljoin', 'LEFT JOIN ___ ON ___ = ___'],
  ['group', 'GROUP BY ___\nHAVING ___'],
  ['cte', 'WITH ___ AS (\n  SELECT ___\n  FROM ___\n)\nSELECT ___\nFROM ___'],
  ['rownum', 'ROW_NUMBER() OVER (PARTITION BY ___ ORDER BY ___)'],
  ['sumover', 'SUM(___) OVER (ORDER BY ___)'],
  ['exists', 'NOT EXISTS (SELECT 1 FROM ___ WHERE ___)'],
];
const KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'BETWEEN', 'IS NULL', 'AS', 'ON', 'JOIN', 'LEFT JOIN',
  'GROUP BY', 'HAVING', 'ORDER BY', 'ASC', 'DESC', 'LIMIT', 'DISTINCT', 'WITH', 'OVER', 'PARTITION BY', 'EXISTS', 'INTERVAL', 'MINUTE',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROW_NUMBER', 'RANK', 'DATE', 'HOUR', 'TIMESTAMPDIFF', 'SECOND'];

function sqlHint(schema) {
  return (cm) => {
    const cursor = cm.getCursor();
    const before = cm.getLine(cursor.line).slice(0, cursor.ch);
    const [, owner, word] = before.match(/(?:(\w+)\.)?(\w*)$/);
    const typed = word.toLowerCase();
    const item = (text, kind) => ({ text, displayText: `${text.padEnd(16)} ${kind}` });
    let items;
    if (owner) {
      const aliases = {};
      for (const [, table, alias] of cm.getValue().matchAll(/(?:from|join|,)\s+(\w+)(?:\s+(?:as\s+)?(\w+))?/gi)) {
        if (schema[table] && alias) aliases[alias] = table;
      }
      const columns = schema[aliases[owner] || owner] || [...new Set(Object.values(schema).flat())];
      items = columns.map((c) => item(c, 'คอลัมน์'));
    } else {
      if (!typed || KEYWORDS.some((k) => k.toLowerCase() === typed) && !SNIPPETS.some(([key]) => key === typed)) return null;
      items = [
        ...SNIPPETS.map(([key, body]) => ({ text: body, key, displayText: `${key.padEnd(16)} ${body.replace(/\s+/g, ' ')}`, hint: insertSnippet })),
        ...Object.keys(schema).map((t) => item(t, 'ตาราง')),
        ...[...new Set(Object.values(schema).flat())].map((c) => item(c, 'คอลัมน์')),
        ...KEYWORDS.map((k) => item(k, '')),
      ];
    }
    const list = items.filter((i) => (i.key || i.text).toLowerCase().startsWith(typed));
    return { list, from: CodeMirror.Pos(cursor.line, cursor.ch - word.length), to: cursor };
  };
}

function nextBlank(cm, from) {
  const text = cm.getValue();
  let at = text.indexOf('___', cm.indexFromPos(from));
  if (at < 0) at = text.indexOf('___');
  if (at < 0) return false;
  cm.setSelection(cm.posFromIndex(at), cm.posFromIndex(at + 3));
  return true;
}

function insertSnippet(cm, data, completion) {
  cm.replaceRange(completion.text, data.from, data.to, 'complete');
  nextBlank(cm, data.from);
}

function createEditor(parent, { label, schema, onRun }) {
  const hint = sqlHint(schema);
  const open = (cm) => cm.showHint({ hint, completeSingle: false });
  const cm = CodeMirror(parent, {
    mode: 'text/x-mysql', lineNumbers: true, lineWrapping: true, matchBrackets: true, autoCloseBrackets: true, indentUnit: 2,
    viewportMargin: Infinity, screenReaderLabel: label,
    extraKeys: {
      'Ctrl-Space': open,
      'Cmd-Enter': onRun,
      'Ctrl-Enter': onRun,
      Tab: (c) => { if (!nextBlank(c, c.getCursor('to'))) c.replaceSelection('  '); },
      Esc: (c) => c.getInputField().blur(),
    },
  });
  cm.on('inputRead', (c, change) => { if (/[\w.]$/.test(change.text.join(''))) open(c); });
  return cm;
}
