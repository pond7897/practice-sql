const { lesson: join, exercises: joinExercises } = require('./content');

const { demos } = require('./demos');

const s = (heading, body, example) => ({ heading, body, example });
const v = (heading, body, ...terms) => {
  const demo = terms.flatMap((term) => demos[term]);
  return { heading, body, demo, example: demo[0].after };
};
const x = (id, title, prompt, solution, wrong, hints, ordered = false, alsoRight = []) =>
  ({ id, title, prompt, solution, wrong, hints, ordered, alsoRight });

const lessons = [
  {
    id: 'basics',
    title: '0. ฐานข้อมูลคืออะไร',
    sections: [
      s('ตาราง แถว คอลัมน์', 'ฐานข้อมูลเก็บข้อมูลเป็น "ตาราง" คล้าย sheet ใน Excel\n• คอลัมน์ = หัวข้อข้อมูล เช่น ชื่อ จังหวัด\n• แถว = ข้อมูล 1 รายการ เช่น ลูกค้า 1 คน\n\nSQL คือภาษาที่ใช้ถามข้อมูลจากตาราง คำสั่งอ่านข้อมูลคือ SELECT ซึ่งไม่แก้ข้อมูลเดิม', 'SELECT * FROM customers;'),
      s('id ใช้เชื่อมตาราง', 'แต่ละตารางมีคอลัมน์ id ไม่ซ้ำกัน (primary key) ตารางอื่นเก็บเลขนี้ไว้เพื่ออ้างถึง (foreign key)\nเช่น accounts.customer_id บอกว่าบัญชีนี้เป็นของลูกค้าคนไหน\n\nในห้องฝึกนี้มี 3 ตาราง\n• customers = ลูกค้า\n• accounts = บัญชีธนาคาร\n• transactions = รายการโอน จาก from_account_id ไป to_account_id', 'SELECT * FROM accounts;'),
      s('กติกาการเขียน', '• คำสั่งจะพิมพ์ใหญ่หรือเล็กก็ได้ นิยมพิมพ์ใหญ่ให้อ่านง่าย\n• ข้อความและวันที่ต้องครอบด้วย \' \'\n• จบคำสั่งด้วย ;\n• ขึ้นบรรทัดใหม่ได้ตามสบาย\n• เขียนหมายเหตุด้วย -- นำหน้า', '-- ดูรายการโอนทั้งหมด\nSELECT * FROM transactions;'),
    ],
    exercises: [],
  },
  {
    id: 'select',
    title: '1. SELECT',
    sections: [
      v('เลือกทุกคอลัมน์', 'รูปแบบ: SELECT อะไร FROM ตารางไหน\n* แปลว่า "ทุกคอลัมน์" เหมาะตอนอยากดูว่าตารางมีอะไร', '*'),
      v('เลือกเฉพาะคอลัมน์', 'ระบุชื่อคอลัมน์ คั่นด้วย , ผลลัพธ์เรียงคอลัมน์ตามที่พิมพ์ (ตัวสุดท้ายไม่ต้องมี ,)', 'SELECT ... FROM'),
      v('alias (AS) ตั้งชื่อเล่น', 'AS ใช้ตั้งชื่อเล่นชั่วคราว มีผลแค่ใน query นั้น ใช้ได้ทั้งกับคอลัมน์และตาราง (การ JOIN จะอธิบายในบท 5)', 'AS'),
      v('DISTINCT ตัดแถวซ้ำ', 'ใส่ DISTINCT หลัง SELECT เพื่อให้แถวที่เหมือนกันเหลือแถวเดียว ลองเทียบผลก่อนและหลัง', 'DISTINCT'),
    ],
    exercises: [
      x('select-cols', 'ฝึก 1', 'ขอชื่อ และจังหวัด ของลูกค้าทุกคน (full_name, province)', 'SELECT full_name, province FROM customers',
        ['SELECT province, full_name FROM customers', 'SELECT * FROM customers'], ['ตาราง customers', 'เรียงคอลัมน์: ชื่อก่อน จังหวัดทีหลัง', 'SELECT full_name, province FROM ...']),
      x('select-distinct', 'ฝึก 2', 'มีธนาคารอะไรบ้าง ขอชื่อธนาคารไม่ซ้ำ (bank_name)', 'SELECT DISTINCT bank_name FROM accounts',
        ['SELECT bank_name FROM accounts'], ['ตาราง accounts', 'ตัดค่าซ้ำด้วย DISTINCT', 'SELECT DISTINCT bank_name FROM ...']),
    ],
  },
  {
    id: 'where',
    title: '2. WHERE กรองแถว',
    sections: [
      v('เงื่อนไขเดียว', 'WHERE เก็บเฉพาะแถวที่เงื่อนไขเป็นจริง\nเครื่องหมาย: = เท่ากับ, <> ไม่เท่ากับ, > < >= <=', 'WHERE', '= <> > < >= <='),
      v('หลายเงื่อนไข', 'AND = ต้องจริงทุกข้อ\nOR = จริงข้อใดข้อหนึ่ง\nใช้ AND ปน OR ให้ใส่วงเล็บเสมอ', 'AND', 'OR', 'NOT'),
      v('ช่วง รายการค่า และค้นข้อความ', "BETWEEN a AND b = ตั้งแต่ a ถึง b (รวมทั้งสองค่า)\nIN (...) = ตรงกับค่าใดในรายการ\nLIKE 'ว%' = ขึ้นต้นด้วย ว (% แทนอะไรก็ได้)\nIS NULL = ไม่มีค่า (ห้ามใช้ = NULL)", 'BETWEEN', 'IN', 'LIKE', 'IS NULL / IS NOT NULL'),
    ],
    exercises: [
      x('where-high', 'ฝึก 1', 'ขอชื่อลูกค้าที่ความเสี่ยง high (full_name)', "SELECT full_name FROM customers WHERE risk_level = 'high'",
        ["SELECT full_name FROM customers WHERE risk_level <> 'high'", 'SELECT full_name FROM customers'], ['กรองด้วย risk_level', "ข้อความต้องอยู่ใน ' '", "WHERE risk_level = 'high'"]),
      x('where-range', 'ฝึก 2', 'ขอรายการโอนยอดตั้งแต่ 19,000 ถึง 30,000 รวมทั้งสองค่า (id, amount)', 'SELECT id, amount FROM transactions WHERE amount BETWEEN 19000 AND 30000',
        ['SELECT id, amount FROM transactions WHERE amount > 19000 AND amount < 30000'], ['ตาราง transactions', '"รวมทั้งสองค่า" ใช้ >= และ <= หรือ BETWEEN', 'WHERE amount BETWEEN ... AND ...'], false,
        ['SELECT id, amount FROM transactions WHERE amount >= 19000 AND amount <= 30000']),
    ],
  },
  {
    id: 'order',
    title: '3. ORDER BY และ LIMIT',
    sections: [
      v('เรียงลำดับ', 'ORDER BY เรียงผลลัพธ์\nASC = น้อยไปมาก (ค่าปริยาย), DESC = มากไปน้อย\nเรียงหลายคอลัมน์ได้ คั่นด้วย ,', 'ORDER BY', 'ASC / DESC'),
      v('เอาแค่ไม่กี่แถว', 'LIMIT n = เอา n แถวแรก ใช้คู่กับ ORDER BY เพื่อหา "มากสุด" หรือ "ล่าสุด"\nลำดับคำสั่ง: SELECT, FROM, WHERE, ORDER BY, LIMIT', 'LIMIT'),
    ],
    exercises: [
      x('order-amount', 'ฝึก 1', 'ทุกรายการโอน เรียงยอดมากไปน้อย ยอดเท่ากันให้ id น้อยขึ้นก่อน (id, amount)', 'SELECT id, amount FROM transactions ORDER BY amount DESC, id',
        ['SELECT id, amount FROM transactions ORDER BY amount, id'], ['ใช้ ORDER BY', 'มากไปน้อยคือ DESC', 'ORDER BY amount DESC, id'], true),
      x('order-latest', 'ฝึก 2', 'ขอ 3 รายการล่าสุด ใหม่สุดขึ้นก่อน (id, tx_time)', 'SELECT id, tx_time FROM transactions ORDER BY tx_time DESC LIMIT 3',
        ['SELECT id, tx_time FROM transactions ORDER BY tx_time LIMIT 3'], ['เรียงตาม tx_time', 'ใหม่สุดก่อนคือ DESC', 'ปิดท้าย LIMIT 3'], true),
    ],
  },
  {
    id: 'group',
    title: '4. นับ รวม และ GROUP BY',
    sections: [
      v('ฟังก์ชันสรุปผล', 'ย่อหลายแถวเป็นค่าเดียว\nCOUNT(*) นับแถว, SUM ผลรวม, AVG ค่าเฉลี่ย, MIN ต่ำสุด, MAX สูงสุด', 'COUNT', 'SUM', 'AVG', 'MIN / MAX'),
      v('GROUP BY สรุปแยกกลุ่ม', 'อยากได้ยอด "ต่อบัญชี" ให้ GROUP BY บัญชี\nคอลัมน์ใน SELECT ที่ไม่ได้ครอบด้วยฟังก์ชัน ต้องอยู่ใน GROUP BY', 'GROUP BY'),
      v('HAVING กรองกลุ่ม', 'WHERE กรอง "แถว" ก่อนรวมกลุ่ม\nHAVING กรอง "กลุ่ม" หลังรวมแล้ว', 'HAVING'),
    ],
    exercises: [
      x('group-risk', 'ฝึก 1', 'มีลูกค้าระดับความเสี่ยงละกี่คน (risk_level, จำนวน)', 'SELECT risk_level, COUNT(*) FROM customers GROUP BY risk_level',
        ['SELECT risk_level, MAX(id) FROM customers GROUP BY risk_level'], ['จัดกลุ่มตาม risk_level', 'นับด้วย COUNT(*)', 'SELECT risk_level, COUNT(*) ... GROUP BY ...']),
      x('group-having', 'ฝึก 2', 'บัญชีผู้โอนไหนโอนออกรวมเกิน 50,000 (from_account_id, ยอดรวม)', 'SELECT from_account_id, SUM(amount) FROM transactions GROUP BY from_account_id HAVING SUM(amount) > 50000',
        ['SELECT from_account_id, SUM(amount) FROM transactions WHERE amount > 50000 GROUP BY from_account_id'], ['GROUP BY from_account_id', 'เงื่อนไขกับยอดรวมต้องใช้ HAVING', 'HAVING SUM(amount) > 50000']),
    ],
  },
  { id: 'join', title: '5. JOIN ต่อตาราง', sections: join.sections.map((section, i) => v(section.heading, section.body, ['JOIN ... ON', 'alias', 'LEFT JOIN'][i])), exercises: joinExercises },
  {
    id: 'subquery',
    title: '6. Subquery',
    sections: [
      v('คำถามซ้อนคำถาม', 'subquery คือ SELECT ที่อยู่ในวงเล็บ ฐานข้อมูลหาคำตอบข้างในก่อน แล้วเอาไปใช้ข้างนอก', 'subquery'),
      v('ใช้กับ IN', 'ถ้าข้างในคืนหลายค่า ใช้ IN', 'subquery IN'),
    ],
    exercises: [
      x('sub-in', 'ฝึก 1', 'ขอเลขบัญชีทั้งหมดของลูกค้าความเสี่ยง high โดยใช้ subquery (account_no)', "SELECT account_no FROM accounts WHERE customer_id IN (SELECT id FROM customers WHERE risk_level = 'high')",
        ["SELECT account_no FROM accounts WHERE customer_id IN (SELECT id FROM customers WHERE risk_level = 'low')"], ['หา id ลูกค้า high ก่อน', 'แล้วใช้ customer_id IN (...)', "(SELECT id FROM customers WHERE risk_level = 'high')"]),
      x('sub-max', 'ฝึก 2', 'ขอทุกรายการที่ยอดเท่ากับยอดสูงสุด (id, amount)', 'SELECT id, amount FROM transactions WHERE amount = (SELECT MAX(amount) FROM transactions)',
        ['SELECT id, amount FROM transactions ORDER BY amount DESC LIMIT 1'], ['ยอดสูงสุดอาจมีหลายรายการ', 'หา MAX(amount) ใน subquery', 'WHERE amount = (SELECT MAX(amount) FROM transactions)']),
    ],
  },
  {
    id: 'cte',
    title: '7. CTE (WITH)',
    sections: [
      v('ตั้งชื่อผลลัพธ์ชั่วคราว', 'WITH ชื่อ AS (SELECT ...) แล้วใช้ชื่อนั้นเหมือนตาราง ทำให้ query ยาวๆ อ่านทีละขั้นได้', 'WITH (CTE)'),
    ],
    exercises: [
      x('cte-sent', 'ฝึก 1', 'ใช้ WITH สรุปยอดโอนออกต่อบัญชี แล้วแสดงบัญชีที่เกิน 50,000 (account_no, ยอดรวม)', 'WITH sent AS (SELECT from_account_id, SUM(amount) AS total FROM transactions GROUP BY from_account_id) SELECT a.account_no, sent.total FROM sent JOIN accounts a ON a.id = sent.from_account_id WHERE sent.total > 50000',
        ['WITH sent AS (SELECT from_account_id, SUM(amount) AS total FROM transactions GROUP BY from_account_id) SELECT a.account_no, sent.total FROM sent JOIN accounts a ON a.id = sent.from_account_id'], ['ขั้นแรก: ยอดรวมต่อ from_account_id', 'ขั้นสอง: JOIN accounts เอาเลขบัญชี', 'WHERE total > 50000']),
      x('cte-above', 'ฝึก 2', 'บัญชีผู้รับไหนมียอดรับรวม มากกว่าค่าเฉลี่ยของยอดรับรวมทุกบัญชีที่เคยรับ (to_account_id, ยอดรวม)', 'WITH r AS (SELECT to_account_id, SUM(amount) AS total FROM transactions GROUP BY to_account_id) SELECT to_account_id, total FROM r WHERE total > (SELECT AVG(total) FROM r)',
        ['WITH r AS (SELECT to_account_id, SUM(amount) AS total FROM transactions GROUP BY to_account_id) SELECT to_account_id, total FROM r WHERE total < (SELECT AVG(total) FROM r)'], ['สร้าง CTE ยอดรับรวมต่อบัญชี', 'ใช้ CTE ซ้ำใน subquery เพื่อหาค่าเฉลี่ย', 'WHERE total > (SELECT AVG(total) FROM r)']),
    ],
  },
  {
    id: 'window',
    title: '8. Window function',
    sections: [
      v('สรุปโดยไม่ยุบแถว', 'GROUP BY ยุบแถว แต่ OVER (...) คำนวณแล้วยังเห็นทุกแถว\nPARTITION BY = แยกกลุ่ม', 'OVER', 'PARTITION BY'),
      v('จัดอันดับ และยอดสะสม', 'ORDER BY ใน OVER กำหนดลำดับการคิด\nROW_NUMBER() ให้เลขไม่ซ้ำ, RANK() ค่าเท่ากันได้อันดับเดียวกัน\nSUM() OVER (ORDER BY เวลา) = ยอดสะสม', 'ROW_NUMBER()', 'RANK()', 'ORDER BY ใน OVER'),
    ],
    exercises: [
      x('win-count', 'ฝึก 1', 'ทุกรายการ พร้อมจำนวนรายการทั้งหมดของบัญชีผู้โอนนั้น (id, from_account_id, amount, จำนวน)', 'SELECT id, from_account_id, amount, COUNT(*) OVER (PARTITION BY from_account_id) FROM transactions',
        ['SELECT id, from_account_id, amount, COUNT(*) OVER () FROM transactions'], ['ต้องเห็นทุกแถว จึงไม่ใช้ GROUP BY', 'COUNT(*) OVER (...)', 'PARTITION BY from_account_id']),
      x('win-rank', 'ฝึก 2', 'จัดอันดับรายการตามยอดจากมากไปน้อย ยอดเท่ากันได้อันดับเดียวกัน (id, amount, อันดับ)', 'SELECT id, amount, RANK() OVER (ORDER BY amount DESC) FROM transactions',
        ['SELECT id, amount, ROW_NUMBER() OVER (ORDER BY amount DESC) FROM transactions'], ['ใช้ฟังก์ชันจัดอันดับ', 'ค่าเท่ากันอันดับเดียวกันคือ RANK', 'RANK() OVER (ORDER BY amount DESC)']),
    ],
  },
];

module.exports = { lessons };
