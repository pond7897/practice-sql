// Before and after pairs for every command. `key` colours matching rows across both tables.
const d = (before, after, note, extra = {}) => ({ before, after, note, ...extra });
const tx = 'SELECT id, amount\nFROM transactions';
const customers = 'SELECT full_name, risk_level\nFROM customers';

const demos = {
  'SELECT ... FROM': [d('SELECT *\nFROM customers;', 'SELECT full_name, province\nFROM customers;', 'ระบุชื่อคอลัมน์ จะเห็นเฉพาะที่ขอ จำนวนแถวเท่าเดิม')],
  '*': [d('SELECT account_no\nFROM accounts;', 'SELECT *\nFROM accounts;', '* ดึงทุกคอลัมน์ของตาราง')],
  AS: [
    d('SELECT full_name, province\nFROM customers;', 'SELECT full_name AS customer_name,\n  province AS home_province\nFROM customers;', 'alias คือชื่อเล่น เขียนว่า ชื่อจริง AS ชื่อเล่น\nเปลี่ยนแค่หัวคอลัมน์ในผลลัพธ์ ข้อมูลและตารางจริงไม่เปลี่ยน\nอยากใช้ชื่อไทยหรือมีเว้นวรรค ครอบด้วย ` ` เช่น AS `ชื่อลูกค้า`', { title: '1. ตั้งชื่อคอลัมน์' }),
    d('SELECT COUNT(*), SUM(amount)\nFROM transactions;', 'SELECT COUNT(*) AS tx_count,\n  SUM(amount) AS total_amount\nFROM transactions;', 'ค่าที่คำนวณขึ้นมาจะได้หัวคอลัมน์อ่านยาก ตั้งชื่อให้คนอ่านรายงานเข้าใจ', { title: '2. ตั้งชื่อค่าที่คำนวณ' }),
    d('SELECT accounts.account_no, customers.full_name\nFROM accounts\nJOIN customers\n  ON customers.id = accounts.customer_id;', 'SELECT a.account_no, c.full_name\nFROM accounts AS a\nJOIN customers AS c\n  ON c.id = a.customer_id;', 'ผลเหมือนกันทุกแถว แต่เขียนสั้นลง\nเมื่อตั้งชื่อเล่นแล้ว ต้องใช้ a. และ c. ตลอดทั้ง query\nคำว่า AS ละได้: FROM accounts a ความหมายเดียวกัน', { title: '3. ตั้งชื่อย่อให้ตาราง', labels: ['ชื่อเต็ม', 'ใช้ AS'] }),
    d('SELECT to_account_id, SUM(amount)\nFROM transactions\nGROUP BY to_account_id\nORDER BY SUM(amount) DESC;', 'SELECT to_account_id, SUM(amount) AS total\nFROM transactions\nGROUP BY to_account_id\nORDER BY total DESC;', 'ใช้ชื่อเล่นต่อใน ORDER BY ได้\nแต่ใช้ใน WHERE ไม่ได้ใน MySQL เพราะ WHERE ทำงานก่อนตั้งชื่อ', { title: '4. เอาชื่อเล่นไปเรียงลำดับ', labels: ['ไม่ใช้ AS', 'ใช้ AS'] }),
  ],
  DISTINCT: [
    d('SELECT bank_name\nFROM accounts;', 'SELECT DISTINCT bank_name\nFROM accounts;', 'ยังไม่ใช้: ได้ 1 แถวต่อ 1 บัญชี ชื่อธนาคารจึงซ้ำ\nใช้แล้ว: แถวที่สีเดียวกันถูกยุบเหลือแถวเดียว', { title: 'คอลัมน์เดียว: มีธนาคารอะไรบ้าง', key: ['bank_name'] }),
    d('SELECT from_account_id, to_account_id\nFROM transactions;', 'SELECT DISTINCT from_account_id, to_account_id\nFROM transactions;', 'DISTINCT ดูทั้งแถว ยุบเฉพาะแถวที่ผู้โอนและผู้รับตรงกันทั้งคู่\nข้อควรระวัง: ยอดและเวลาของรายการที่ถูกยุบจะไม่เห็น ถ้าจะนับหรือรวมยอดให้ใช้ GROUP BY', { title: 'สองคอลัมน์: ใครเคยโอนให้ใคร', key: ['from_account_id', 'to_account_id'] }),
  ],
  '--': [d('SELECT id, account_no\nFROM accounts;', '-- รายการบัญชีทั้งหมด\nSELECT id, account_no -- เลขภายใน และเลขบัญชี\nFROM accounts;', 'ผลลัพธ์เหมือนเดิมทุกแถว หมายเหตุมีไว้ให้คนอ่าน')],
  WHERE: [d(`${customers};`, `${customers}\nWHERE risk_level = 'high';`, 'แถวที่ขีดฆ่าคือแถวที่ไม่เข้าเงื่อนไข จึงถูกตัดออก')],
  '= <> > < >= <=': [
    d(`${tx};`, `${tx}\nWHERE amount >= 30000;`, '>= รวมค่า 30,000 ด้วย', { title: '>= ตั้งแต่ค่านี้ขึ้นไป' }),
    d(`${tx};`, `${tx}\nWHERE amount > 30000;`, '> ไม่รวม 30,000 พอดี รายการนั้นจึงหายไป', { title: '> มากกว่าเท่านั้น' }),
  ],
  AND: [d(`SELECT full_name, province\nFROM customers\nWHERE risk_level = 'high';`, `SELECT full_name, province\nFROM customers\nWHERE risk_level = 'high'\n  AND province = 'สงขลา';`, 'เพิ่ม AND = เงื่อนไขเข้มขึ้น แถวน้อยลง')],
  OR: [d(`SELECT full_name, province\nFROM customers\nWHERE province = 'ระยอง';`, `SELECT full_name, province\nFROM customers\nWHERE province = 'ระยอง'\n   OR province = 'สงขลา';`, 'เพิ่ม OR = เปิดรับอีกทาง แถวมากขึ้น (แถวสีเขียวคือที่เพิ่มมา)')],
  NOT: [d(`${customers};`, `${customers}\nWHERE NOT risk_level = 'low';`, 'เอาทุกแถวที่ "ไม่ใช่" low')],
  IN: [d(`${customers};`, `${customers}\nWHERE risk_level IN ('high', 'medium');`, 'เขียนสั้นกว่า risk_level = \'high\' OR risk_level = \'medium\'')],
  BETWEEN: [d(`${tx};`, `${tx}\nWHERE amount BETWEEN 19000 AND 30000;`, 'รวมค่าหัวและท้าย: 19,000 และ 30,000 อยู่ในผลลัพธ์')],
  LIKE: [d('SELECT full_name\nFROM customers;', "SELECT full_name\nFROM customers\nWHERE full_name LIKE 'ส%';", "'ส%' = ขึ้นต้นด้วย ส\n'%ดี' = ลงท้ายด้วย ดี, '%ใจ%' = มีคำว่า ใจ อยู่ตรงไหนก็ได้")],
  'IS NULL / IS NOT NULL': [d('SELECT c.full_name, a.account_no\nFROM customers c\nLEFT JOIN accounts a ON a.customer_id = c.id;', 'SELECT c.full_name, a.account_no\nFROM customers c\nLEFT JOIN accounts a ON a.customer_id = c.id\nWHERE a.account_no IS NULL;', 'เหลือเฉพาะลูกค้าที่ไม่มีบัญชี\n= NULL จะไม่ได้แถวใดเลย ต้องใช้ IS NULL')],
  'ORDER BY': [d(`${tx};`, `${tx}\nORDER BY amount;`, 'ข้อมูลเท่าเดิม สลับลำดับแถว (ดูสีของแต่ละ id ย้ายที่)', { key: ['id'] })],
  'ASC / DESC': [d(`${tx}\nORDER BY amount ASC, id;`, `${tx}\nORDER BY amount DESC, id;`, 'ASC น้อยไปมาก, DESC มากไปน้อย\n, id คือตัวตัดสินเมื่อยอดเท่ากัน', { key: ['id'], labels: ['ASC', 'DESC'] })],
  LIMIT: [d(`${tx}\nORDER BY amount DESC, id;`, `${tx}\nORDER BY amount DESC, id\nLIMIT 3;`, 'เรียงก่อน แล้วตัดเอา 3 แถวบนสุด = 3 รายการยอดสูงสุด')],
  COUNT: [d(`${tx};`, 'SELECT COUNT(*) AS n\nFROM transactions;', 'หลายแถวยุบเป็นตัวเลขเดียว: จำนวนแถว')],
  SUM: [d(`${tx};`, 'SELECT SUM(amount) AS total\nFROM transactions;', 'บวก amount ทุกแถว')],
  AVG: [d(`${tx};`, 'SELECT AVG(amount) AS average\nFROM transactions;', 'ผลรวมหารจำนวนแถว')],
  'MIN / MAX': [d(`${tx};`, 'SELECT MIN(amount) AS smallest, MAX(amount) AS biggest\nFROM transactions;', 'หาค่าต่ำสุดและสูงสุดจากทุกแถว')],
  'GROUP BY': [d('SELECT from_account_id, amount\nFROM transactions\nORDER BY from_account_id;', 'SELECT from_account_id, SUM(amount) AS total\nFROM transactions\nGROUP BY from_account_id\nORDER BY from_account_id;', 'แถวสีเดียวกัน (บัญชีเดียวกัน) ถูกยุบเป็นแถวเดียว แล้วบวกยอด', { key: ['from_account_id'] })],
  HAVING: [d('SELECT to_account_id, COUNT(*) AS n\nFROM transactions\nGROUP BY to_account_id;', 'SELECT to_account_id, COUNT(*) AS n\nFROM transactions\nGROUP BY to_account_id\nHAVING COUNT(*) >= 2;', 'กรองหลังจัดกลุ่มแล้ว กลุ่มที่นับได้ไม่ถึง 2 ถูกตัด')],
  'JOIN ... ON': [d('SELECT account_no, customer_id\nFROM accounts;', 'SELECT a.account_no, a.customer_id, c.full_name\nFROM accounts a\nJOIN customers c ON c.id = a.customer_id;', 'ใช้ customer_id ไปหาชื่อจากตาราง customers มาต่อข้างๆ (คอลัมน์สีเหลือง)')],
  'LEFT JOIN': [d('SELECT c.full_name, a.account_no\nFROM customers c\nJOIN accounts a ON a.customer_id = c.id;', 'SELECT c.full_name, a.account_no\nFROM customers c\nLEFT JOIN accounts a ON a.customer_id = c.id;', 'JOIN ทิ้งลูกค้าที่ไม่มีบัญชี\nLEFT JOIN เก็บไว้ ช่องบัญชีเป็น NULL (แถวสีเขียว)', { labels: ['JOIN', 'LEFT JOIN'] })],
  alias: [d('SELECT id, from_account_id, to_account_id\nFROM transactions;', 'SELECT t.id, src.account_no AS from_acc, dst.account_no AS to_acc\nFROM transactions t\nJOIN accounts src ON src.id = t.from_account_id\nJOIN accounts dst ON dst.id = t.to_account_id;', 'ต่อตาราง accounts สองรอบ ตั้งชื่อ src (ต้นทาง) และ dst (ปลายทาง) จากเลข id กลายเป็นเลขบัญชี')],
  subquery: [d(`${tx};`, `${tx}\nWHERE amount > (\n  SELECT AVG(amount) FROM transactions\n);`, 'ขั้น 1 ในวงเล็บได้ค่าเฉลี่ย 24,830\nขั้น 2 ข้างนอกเก็บแถวที่มากกว่าค่านั้น')],
  'subquery IN': [d('SELECT account_no, customer_id\nFROM accounts;', "SELECT account_no, customer_id\nFROM accounts\nWHERE customer_id IN (\n  SELECT id FROM customers\n  WHERE province = 'ชลบุรี'\n);", 'ขั้น 1 ในวงเล็บได้ id ลูกค้าจังหวัดชลบุรี\nขั้น 2 เก็บบัญชีที่ customer_id อยู่ในรายการนั้น')],
  EXISTS: [d('SELECT full_name\nFROM customers;', 'SELECT full_name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM accounts a\n  WHERE a.customer_id = c.id\n);', 'ถามทีละลูกค้า: "มีบัญชีไหม" มี = เก็บ')],
  'NOT EXISTS': [d('SELECT full_name\nFROM customers;', 'SELECT full_name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM accounts a\n  WHERE a.customer_id = c.id\n);', 'กลับกัน: ไม่มีบัญชีเลย = เก็บ')],
  'WITH (CTE)': [d('SELECT to_account_id, SUM(amount) AS total\nFROM transactions\nGROUP BY to_account_id;', 'WITH received AS (\n  SELECT to_account_id, SUM(amount) AS total\n  FROM transactions\n  GROUP BY to_account_id\n)\nSELECT to_account_id, total\nFROM received\nWHERE total > 40000;', 'ผลฝั่งซ้ายถูกตั้งชื่อว่า received แล้วเอามากรองต่อเหมือนเป็นตาราง', { labels: ['ขั้นใน CTE', 'ผลสุดท้าย'] })],
  OVER: [d(`${tx};`, 'SELECT id, amount,\n  SUM(amount) OVER () AS total\nFROM transactions;', 'แถวไม่ถูกยุบ (ต่างจาก SUM เฉยๆ) ทุกแถวได้ยอดรวมติดมาข้างๆ')],
  'PARTITION BY': [d('SELECT from_account_id, amount,\n  SUM(amount) OVER () AS total\nFROM transactions\nORDER BY from_account_id;', 'SELECT from_account_id, amount,\n  SUM(amount) OVER (PARTITION BY from_account_id) AS total\nFROM transactions\nORDER BY from_account_id;', 'ฝั่งซ้าย total คือยอดของทุกคน ฝั่งขวาแยกคิดทีละบัญชี (แยกตามสี)', { key: ['from_account_id'], labels: ['ไม่แยกกลุ่ม', 'แยกตามบัญชี'] })],
  'ORDER BY ใน OVER': [d('SELECT id, amount,\n  SUM(amount) OVER () AS running\nFROM transactions\nORDER BY tx_time;', 'SELECT id, amount,\n  SUM(amount) OVER (ORDER BY tx_time) AS running\nFROM transactions\nORDER BY tx_time;', 'ใส่ ORDER BY แล้ว running บวกสะสมทีละแถวตามเวลา', { key: ['id'] })],
  'ROW_NUMBER()': [d(`${tx}\nORDER BY amount DESC, id;`, 'SELECT id, amount,\n  ROW_NUMBER() OVER (ORDER BY amount DESC, id) AS pos\nFROM transactions\nORDER BY pos;', 'ได้เลขลำดับ 1, 2, 3 ไม่ซ้ำ แม้ยอดเท่ากัน')],
  'RANK()': [d('SELECT amount,\n  ROW_NUMBER() OVER (ORDER BY amount DESC) AS pos\nFROM transactions;', 'SELECT amount,\n  RANK() OVER (ORDER BY amount DESC) AS pos\nFROM transactions;', 'ยอด 50,000 สองรายการ: RANK ให้ที่ 1 ทั้งคู่ แล้วข้ามไปที่ 3', { key: ['amount'], labels: ['ROW_NUMBER', 'RANK'] })],
  'DATE()': [d('SELECT id, tx_time\nFROM transactions;', 'SELECT id, tx_time, DATE(tx_time) AS day\nFROM transactions;', 'ตัดเวลาทิ้ง เหลือวันที่ ใช้จัดกลุ่มรายวันได้')],
  'HOUR()': [d('SELECT id, tx_time\nFROM transactions;', 'SELECT id, tx_time, HOUR(tx_time) AS hour_of_day\nFROM transactions;', 'ได้เลขชั่วโมง 0 ถึง 23 ใช้หารายการช่วงผิดปกติ')],
  INTERVAL: [d('SELECT id, tx_time\nFROM transactions;', 'SELECT id, tx_time,\n  tx_time + INTERVAL 30 MINUTE AS plus_30\nFROM transactions;', 'บวกเวลา 30 นาที ใช้กำหนดกรอบ "โอนต่อภายใน 30 นาที"')],
  TIMESTAMPDIFF: [d('SELECT id, tx_time\nFROM transactions;', "SELECT id, tx_time,\n  TIMESTAMPDIFF(MINUTE, '2026-03-01 09:00:00', tx_time) AS minutes_after_9\nFROM transactions;", 'จำนวนนาทีจาก 09:00 ถึงเวลาของรายการ')],
};

module.exports = { demos };
