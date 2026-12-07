(() => {
const loaded = {};
const load = (name, body) => {
  const module = { exports: {} };
  body(module, (path) => loaded[path.slice(2)]);
  loaded[name] = module.exports;
};
load('content', (module, require) => {
// ข้อมูลจำลองทั้งหมด ไม่ใช่บุคคลหรือบัญชีจริง
const seed = [
  `CREATE TABLE customers (id INT PRIMARY KEY, full_name VARCHAR(80) NOT NULL, province VARCHAR(40), risk_level VARCHAR(10))`,
  `CREATE TABLE accounts (id INT PRIMARY KEY, customer_id INT NOT NULL, account_no VARCHAR(10) NOT NULL, bank_name VARCHAR(40), FOREIGN KEY (customer_id) REFERENCES customers(id))`,
  `CREATE TABLE transactions (id INT PRIMARY KEY, from_account_id INT NOT NULL, to_account_id INT NOT NULL, amount DECIMAL(12,2) NOT NULL, tx_time DATETIME NOT NULL, FOREIGN KEY (from_account_id) REFERENCES accounts(id), FOREIGN KEY (to_account_id) REFERENCES accounts(id))`,
  `INSERT INTO customers VALUES
    (1,'สมชาย ใจดี','เชียงใหม่','low'),(2,'วิภา รับจ้าง','ชลบุรี','high'),(3,'ธนา ส่งต่อ','ขอนแก่น','medium'),
    (4,'กมล ปลายทาง','สงขลา','high'),(5,'นภา ทั่วไป','กรุงเทพ','low'),(6,'ประเสริฐ ไร้บัญชี','ระยอง','medium')`,
  `INSERT INTO accounts VALUES
    (101,1,'A-101','ธ.ตัวอย่าง'),(102,2,'A-102','ธ.ทดสอบ'),(103,3,'A-103','ธ.จำลอง'),(104,4,'A-104','ธ.ตัวอย่าง'),
    (105,2,'A-105','ธ.จำลอง'),(106,5,'A-106','ธ.ทดสอบ'),(107,5,'A-107','ธ.ตัวอย่าง'),(108,3,'A-108','ธ.ทดสอบ')`,
  `INSERT INTO transactions VALUES
    (1,101,102,50000,'2026-03-01 09:00:00'),(2,102,103,30000,'2026-03-01 09:05:00'),(3,102,105,19500,'2026-03-01 09:07:00'),
    (4,103,104,29500,'2026-03-01 09:12:00'),(5,105,104,19000,'2026-03-01 09:20:00'),(6,101,102,50000,'2026-03-01 10:00:00'),
    (7,104,101,100,'2026-03-01 11:00:00'),(8,102,103,49000,'2026-03-01 10:04:00'),(9,101,107,500,'2026-03-01 10:30:00'),
    (10,108,104,700,'2026-03-01 12:00:00')`,
];

const lesson = {
  title: 'บท JOIN: ต่อตารางเพื่อไล่เส้นเงิน',
  sections: [
    {
      heading: 'INNER JOIN',
      body: 'ต่อ 2 ตารางด้วยเงื่อนไขใน ON เหลือเฉพาะแถวที่จับคู่ได้ ใช้ตอบคำถามเช่น "บัญชีนี้ของใคร"',
      example: `SELECT t.id, a.account_no, t.amount\nFROM transactions t\nJOIN accounts a ON a.id = t.from_account_id;`,
    },
    {
      heading: 'JOIN ตารางเดิมซ้ำ',
      body: 'รายการโอนมีบัญชี 2 ฝั่ง จึง JOIN accounts สองครั้ง แล้วตั้ง alias คนละชื่อ',
      example: `SELECT t.id, src.account_no AS from_acc, dst.account_no AS to_acc\nFROM transactions t\nJOIN accounts src ON src.id = t.from_account_id\nJOIN accounts dst ON dst.id = t.to_account_id;`,
    },
    {
      heading: 'LEFT JOIN',
      body: 'เก็บทุกแถวของตารางซ้าย ฝั่งขวาไม่มีคู่จะเป็น NULL ใช้หา "สิ่งที่ไม่มี" ด้วย WHERE ... IS NULL',
      example: `SELECT c.full_name, a.account_no\nFROM customers c\nLEFT JOIN accounts a ON a.customer_id = c.id;`,
    },
  ],
};

const exercises = [
  {
    id: 'owner',
    title: '1. บัญชีนี้ของใคร',
    prompt: 'แสดงทุกบัญชี คู่กับชื่อเจ้าของ คอลัมน์: account_no, full_name',
    ordered: false,
    hints: ['ชื่อเจ้าของอยู่ในตาราง customers', 'เชื่อมด้วย accounts.customer_id = customers.id', 'โจทย์ถาม "ทุกบัญชี" ไม่ใช่ "ทุกลูกค้า"'],
    solution: `SELECT a.account_no, c.full_name FROM accounts a JOIN customers c ON c.id = a.customer_id`,
    alsoRight: [`SELECT account_no, full_name FROM customers, accounts WHERE customers.id = accounts.customer_id`],
    wrong: [
      `SELECT a.account_no, c.full_name FROM customers c LEFT JOIN accounts a ON a.customer_id = c.id`,
      `SELECT a.account_no, c.full_name FROM accounts a JOIN customers c`,
      `SELECT a.account_no, c.full_name FROM accounts a JOIN customers c ON c.id = a.id - 100`,
    ],
  },
  {
    id: 'both-sides',
    title: '2. ใครโอนให้ใคร',
    prompt: 'แสดงทุกรายการโอน คอลัมน์: id ของรายการ, ชื่อผู้โอน, ชื่อผู้รับ, amount',
    ordered: false,
    hints: ['ต้อง JOIN accounts 2 ครั้ง (ฝั่งโอน และฝั่งรับ)', 'แล้ว JOIN customers 2 ครั้งด้วย ตั้ง alias คนละชื่อ', 'เรียงคอลัมน์ให้ตรง: ผู้โอนก่อนผู้รับ'],
    solution: `SELECT t.id, s.full_name, r.full_name, t.amount FROM transactions t
      JOIN accounts sa ON sa.id = t.from_account_id JOIN customers s ON s.id = sa.customer_id
      JOIN accounts ra ON ra.id = t.to_account_id JOIN customers r ON r.id = ra.customer_id`,
    alsoRight: [`SELECT t.id, s.full_name AS sender, r.full_name AS receiver, t.amount FROM customers r
      JOIN accounts ra ON ra.customer_id = r.id JOIN transactions t ON t.to_account_id = ra.id
      JOIN accounts sa ON sa.id = t.from_account_id JOIN customers s ON s.id = sa.customer_id ORDER BY t.amount`],
    wrong: [
      `SELECT t.id, r.full_name, s.full_name, t.amount FROM transactions t
        JOIN accounts sa ON sa.id = t.from_account_id JOIN customers s ON s.id = sa.customer_id
        JOIN accounts ra ON ra.id = t.to_account_id JOIN customers r ON r.id = ra.customer_id`,
      `SELECT t.id, c.full_name, c.full_name, t.amount FROM transactions t
        JOIN accounts a ON a.id = t.from_account_id JOIN customers c ON c.id = a.customer_id`,
    ],
  },
  {
    id: 'silent',
    title: '3. บัญชีที่ไม่เคยเคลื่อนไหว',
    prompt: 'หาบัญชีที่ไม่เคยโอนออก และไม่เคยรับโอน คอลัมน์: account_no',
    ordered: false,
    hints: ['ใช้ LEFT JOIN transactions แล้วกรองแถวที่เป็น NULL', 'ต้องเช็กทั้ง from_account_id และ to_account_id', 'ON t.from_account_id = a.id OR t.to_account_id = a.id'],
    solution: `SELECT a.account_no FROM accounts a LEFT JOIN transactions t ON t.from_account_id = a.id OR t.to_account_id = a.id WHERE t.id IS NULL`,
    alsoRight: [`SELECT account_no FROM accounts a WHERE NOT EXISTS (SELECT 1 FROM transactions t WHERE a.id IN (t.from_account_id, t.to_account_id))`],
    wrong: [
      `SELECT a.account_no FROM accounts a LEFT JOIN transactions t ON t.from_account_id = a.id WHERE t.id IS NULL`,
      `SELECT a.account_no FROM accounts a LEFT JOIN transactions t ON t.to_account_id = a.id WHERE t.id IS NULL`,
    ],
  },
  {
    id: 'two-hops',
    title: '4. ไล่เส้นเงินทอดที่ 2',
    prompt: 'เงินออกจากบัญชี A-101 ไปทอดแรก แล้วถูกโอนต่อ "หลังจากนั้นภายใน 30 นาที" คอลัมน์: id รายการทอด 1, id รายการทอด 2, account_no ปลายทางทอด 2 เรียงตาม id ทอด 1 แล้วตาม id ทอด 2',
    ordered: true,
    hints: ['JOIN transactions กับตัวเอง: t2.from_account_id = t1.to_account_id', 'เวลา: t2.tx_time > t1.tx_time AND t2.tx_time <= t1.tx_time + INTERVAL 30 MINUTE', 'ปิดท้ายด้วย ORDER BY t1.id, t2.id'],
    solution: `SELECT t1.id, t2.id, d.account_no FROM transactions t1
      JOIN accounts src ON src.id = t1.from_account_id AND src.account_no = 'A-101'
      JOIN transactions t2 ON t2.from_account_id = t1.to_account_id AND t2.tx_time > t1.tx_time AND t2.tx_time <= t1.tx_time + INTERVAL 30 MINUTE
      JOIN accounts d ON d.id = t2.to_account_id ORDER BY t1.id, t2.id`,
    alsoRight: [`SELECT a.id AS hop1, b.id AS hop2, d.account_no FROM transactions a, transactions b, accounts d
      WHERE a.from_account_id = 101 AND b.from_account_id = a.to_account_id AND TIMESTAMPDIFF(SECOND, a.tx_time, b.tx_time) BETWEEN 1 AND 1800
      AND d.id = b.to_account_id ORDER BY a.id, b.id`],
    wrong: [
      `SELECT t1.id, t2.id, d.account_no FROM transactions t1 JOIN transactions t2 ON t2.from_account_id = t1.to_account_id
        JOIN accounts d ON d.id = t2.to_account_id WHERE t1.from_account_id = 101 ORDER BY t1.id, t2.id`,
      `SELECT t1.id, t2.id, d.account_no FROM transactions t1 JOIN transactions t2 ON t2.from_account_id = t1.to_account_id AND t2.tx_time > t1.tx_time
        JOIN accounts d ON d.id = t2.to_account_id WHERE t1.from_account_id = 101 ORDER BY t1.id, t2.id`,
      `SELECT t1.id, t2.id, d.account_no FROM transactions t1 JOIN transactions t2 ON t2.from_account_id = t1.to_account_id AND t2.tx_time > t1.tx_time AND t2.tx_time <= t1.tx_time + INTERVAL 30 MINUTE
        JOIN accounts d ON d.id = t2.to_account_id WHERE t1.from_account_id = 101 ORDER BY t1.id DESC, t2.id DESC`,
    ],
  },
];

const requirements = [
  {
    id: 'req-large',
    title: 'งาน 1: รายการยอดสูงช่วงเช้า',
    from: 'หัวหน้าทีมสืบสวน',
    prompt: 'ผู้เสียหายแจ้งว่าโดนหลอกช่วงเช้าวันที่ 1 มี.ค. 2026 ขอดูรายการโอนยอดตั้งแต่ 30,000 บาท ช่วง 09:00 น. จนถึงก่อน 10:00 น. อยากเห็นเลขรายการ เวลา และยอดเงิน',
    ordered: false,
    hints: ['ใช้ตาราง transactions ตารางเดียว', '"ตั้งแต่" รวมค่า 30,000 ด้วย', '"ก่อน 10:00" ไม่รวม 10:00:00'],
    solution: `SELECT id, tx_time, amount FROM transactions WHERE amount >= 30000 AND tx_time >= '2026-03-01 09:00' AND tx_time < '2026-03-01 10:00'`,
    alsoRight: [`SELECT id, tx_time, amount FROM transactions WHERE amount > 29999.99 AND DATE(tx_time) = '2026-03-01' AND HOUR(tx_time) = 9`],
    wrong: [
      `SELECT id, tx_time, amount FROM transactions WHERE amount > 30000 AND tx_time >= '2026-03-01 09:00' AND tx_time < '2026-03-01 10:00'`,
      `SELECT id, tx_time, amount FROM transactions WHERE amount >= 30000 AND tx_time BETWEEN '2026-03-01 09:00' AND '2026-03-01 10:00'`,
    ],
  },
  {
    id: 'req-collectors',
    title: 'งาน 2: บัญชีที่รับเงินซ้ำ',
    from: 'ทีมวิเคราะห์บัญชีม้า',
    prompt: 'สงสัยว่ามีบัญชีพักเงิน ช่วยหาบัญชีที่รับโอนเข้าตั้งแต่ 2 ครั้งขึ้นไป ขอเลขบัญชี ชื่อเจ้าของ จำนวนครั้ง และยอดรับรวม เอายอดรวมมากสุดขึ้นก่อน',
    ordered: true,
    hints: ['"รับโอน" คือฝั่ง to_account_id', 'GROUP BY บัญชี แล้วกรองกลุ่มด้วย HAVING', 'ORDER BY ยอดรวม DESC'],
    solution: `SELECT a.account_no, c.full_name, COUNT(*), SUM(t.amount) AS total FROM transactions t
      JOIN accounts a ON a.id = t.to_account_id JOIN customers c ON c.id = a.customer_id
      GROUP BY a.account_no, c.full_name HAVING COUNT(*) >= 2 ORDER BY total DESC`,
    alsoRight: [`WITH r AS (SELECT to_account_id AS acc, COUNT(*) AS n, SUM(amount) AS total FROM transactions GROUP BY to_account_id)
      SELECT a.account_no, c.full_name, r.n, r.total FROM r JOIN accounts a ON a.id = r.acc JOIN customers c ON c.id = a.customer_id
      WHERE r.n > 1 ORDER BY r.total DESC`],
    wrong: [
      `SELECT a.account_no, c.full_name, COUNT(*), SUM(t.amount) AS total FROM transactions t
        JOIN accounts a ON a.id = t.from_account_id JOIN customers c ON c.id = a.customer_id
        GROUP BY a.account_no, c.full_name HAVING COUNT(*) >= 2 ORDER BY total DESC`,
      `SELECT a.account_no, c.full_name, COUNT(*), SUM(t.amount) AS total FROM transactions t
        JOIN accounts a ON a.id = t.to_account_id JOIN customers c ON c.id = a.customer_id
        GROUP BY a.account_no, c.full_name HAVING COUNT(*) >= 2 ORDER BY total`,
    ],
  },
  {
    id: 'req-high-risk',
    title: 'งาน 3: เงินเข้าลูกค้าเสี่ยงสูง',
    from: 'ฝ่ายกำกับดูแล',
    prompt: 'ต้องรายงานว่าลูกค้าที่ความเสี่ยงระดับ high แต่ละคน รับเงินเข้ารวมเท่าไร นับรวมทุกบัญชีของเขา ขอชื่อ กับยอดรวม',
    ordered: false,
    hints: ['กรอง customers.risk_level', 'คนหนึ่งมีได้หลายบัญชี', 'GROUP BY ลูกค้า ไม่ใช่บัญชี'],
    solution: `SELECT c.full_name, SUM(t.amount) FROM customers c JOIN accounts a ON a.customer_id = c.id
      JOIN transactions t ON t.to_account_id = a.id WHERE c.risk_level = 'high' GROUP BY c.id, c.full_name`,
    alsoRight: [`SELECT full_name, (SELECT SUM(t.amount) FROM transactions t JOIN accounts a ON a.id = t.to_account_id WHERE a.customer_id = c.id)
      FROM customers c WHERE risk_level = 'high'`],
    wrong: [
      `SELECT c.full_name, SUM(t.amount) FROM customers c JOIN accounts a ON a.customer_id = c.id
        JOIN transactions t ON t.to_account_id = a.id WHERE c.risk_level = 'high' GROUP BY a.id, c.full_name`,
      `SELECT c.full_name, SUM(t.amount) FROM customers c JOIN accounts a ON a.customer_id = c.id
        JOIN transactions t ON t.to_account_id = a.id GROUP BY c.id, c.full_name`,
    ],
  },
  {
    id: 'req-never-sent',
    title: 'งาน 4: ลูกค้าที่ไม่เคยโอนออก',
    from: 'เพื่อนร่วมทีม',
    prompt: 'ช่วยเช็กหน่อยว่าลูกค้าคนไหนไม่เคยโอนเงินออกเลยสักครั้ง คนที่ยังไม่มีบัญชีก็นับด้วย ขอแค่ชื่อ',
    ordered: false,
    hints: ['เริ่มจาก customers ไม่ใช่ accounts', 'ใช้ NOT EXISTS หรือ LEFT JOIN ... IS NULL', 'ลูกค้าหลายบัญชี ต้องไม่เคยโอนออกจากทุกบัญชี'],
    solution: `SELECT c.full_name FROM customers c WHERE NOT EXISTS
      (SELECT 1 FROM accounts a JOIN transactions t ON t.from_account_id = a.id WHERE a.customer_id = c.id)`,
    alsoRight: [`SELECT c.full_name FROM customers c LEFT JOIN accounts a ON a.customer_id = c.id
      LEFT JOIN transactions t ON t.from_account_id = a.id GROUP BY c.id, c.full_name HAVING COUNT(t.id) = 0`],
    wrong: [
      `SELECT DISTINCT c.full_name FROM customers c JOIN accounts a ON a.customer_id = c.id
        LEFT JOIN transactions t ON t.from_account_id = a.id WHERE t.id IS NULL`,
      `SELECT full_name FROM customers WHERE id NOT IN (SELECT customer_id FROM accounts)`,
    ],
  },
  {
    id: 'req-above-average',
    title: 'งาน 5: ยอดผิดปกติ',
    from: 'ทีมตั้งกฎแจ้งเตือน',
    prompt: 'อยากลองตั้งกฎแจ้งเตือน ขอดูรายการที่ยอดสูงกว่าค่าเฉลี่ยของรายการทั้งหมด เอาเลขรายการกับยอดเงิน',
    ordered: false,
    hints: ['ต้องหาค่าเฉลี่ยก่อน แล้วค่อยเทียบ', 'ใช้ subquery ใน WHERE', 'WHERE amount > (SELECT AVG(amount) FROM transactions)'],
    solution: `SELECT id, amount FROM transactions WHERE amount > (SELECT AVG(amount) FROM transactions)`,
    alsoRight: [`WITH s AS (SELECT AVG(amount) AS avg_amount FROM transactions) SELECT t.id, t.amount FROM transactions t JOIN s ON t.amount > s.avg_amount`],
    wrong: [
      `SELECT id, amount FROM transactions WHERE amount < (SELECT AVG(amount) FROM transactions)`,
      `SELECT id, amount FROM transactions WHERE amount > 30000`,
    ],
  },
  {
    id: 'req-latest',
    title: 'งาน 6: ความเคลื่อนไหวล่าสุด',
    from: 'เจ้าหน้าที่อายัดบัญชี',
    prompt: 'ก่อนส่งเรื่องอายัด ขอรายการโอนออกล่าสุดของแต่ละบัญชีที่เคยโอนออก อยากเห็นเลขบัญชี เลขรายการ และยอดเงิน',
    ordered: false,
    hints: ['"ล่าสุดของแต่ละบัญชี" ต้องจัดอันดับแยกกลุ่ม', 'ROW_NUMBER() OVER (PARTITION BY from_account_id ORDER BY tx_time DESC)', 'ครอบด้วย CTE แล้วเอาเฉพาะอันดับ 1'],
    solution: `WITH ranked AS (SELECT t.*, ROW_NUMBER() OVER (PARTITION BY from_account_id ORDER BY tx_time DESC) AS rn FROM transactions t)
      SELECT a.account_no, r.id, r.amount FROM ranked r JOIN accounts a ON a.id = r.from_account_id WHERE r.rn = 1`,
    alsoRight: [`SELECT a.account_no, t.id, t.amount FROM transactions t JOIN accounts a ON a.id = t.from_account_id
      WHERE t.tx_time = (SELECT MAX(x.tx_time) FROM transactions x WHERE x.from_account_id = t.from_account_id)`],
    wrong: [
      `WITH ranked AS (SELECT t.*, ROW_NUMBER() OVER (PARTITION BY from_account_id ORDER BY tx_time) AS rn FROM transactions t)
        SELECT a.account_no, r.id, r.amount FROM ranked r JOIN accounts a ON a.id = r.from_account_id WHERE r.rn = 1`,
      `SELECT a.account_no, t.id, t.amount FROM transactions t JOIN accounts a ON a.id = t.from_account_id ORDER BY t.tx_time DESC LIMIT 1`,
    ],
  },
  {
    id: 'req-running',
    title: 'งาน 7: ยอดโอนออกสะสม',
    from: 'หัวหน้าทีมสืบสวน',
    prompt: 'ขอดูว่าเงินไหลออกจากบัญชี A-102 สะสมไปเรื่อยๆ เป็นเท่าไร เรียงตามเวลาจากเก่าไปใหม่ ขอเลขรายการ ยอดเงิน และยอดสะสม',
    ordered: true,
    hints: ['ใช้ window function SUM() OVER', 'SUM(amount) OVER (ORDER BY tx_time)', 'อย่าลืม ORDER BY ของผลลัพธ์ด้วย'],
    solution: `SELECT t.id, t.amount, SUM(t.amount) OVER (ORDER BY t.tx_time) FROM transactions t
      JOIN accounts a ON a.id = t.from_account_id WHERE a.account_no = 'A-102' ORDER BY t.tx_time`,
    alsoRight: [`SELECT t.id, t.amount, (SELECT SUM(x.amount) FROM transactions x WHERE x.from_account_id = 102 AND x.tx_time <= t.tx_time)
      FROM transactions t WHERE t.from_account_id = 102 ORDER BY t.tx_time`],
    wrong: [
      `SELECT id, amount, SUM(amount) OVER () FROM transactions WHERE from_account_id = 102 ORDER BY tx_time`,
      `SELECT id, amount, SUM(amount) OVER (ORDER BY tx_time) FROM transactions WHERE from_account_id = 102 ORDER BY tx_time DESC`,
    ],
  },
];

module.exports = { seed, lesson, exercises, requirements };
});
load('demos', (module, require) => {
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
});
load('lessons', (module, require) => {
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
});
load('cheatsheet', (module, require) => {
const { demos } = require('./demos');

const c = (term, meaning) => ({ term, meaning, demo: demos[term], example: demos[term][0].after });

const cheatsheet = [
  { title: 'ดึงข้อมูล', items: [
    c('SELECT ... FROM', 'เลือกคอลัมน์จากตาราง'),
    c('*', 'ทุกคอลัมน์'),
    c('AS', 'alias: ตั้งชื่อเล่นให้คอลัมน์ ค่าที่คำนวณ หรือตาราง'),
    c('DISTINCT', 'ตัดแถวที่เหมือนกันให้เหลือแถวเดียว'),
    c('--', 'หมายเหตุ ฐานข้อมูลไม่อ่านส่วนนี้'),
  ] },
  { title: 'กรองแถว', items: [
    c('WHERE', 'เก็บเฉพาะแถวที่เข้าเงื่อนไข'),
    c('= <> > < >= <=', 'เท่ากับ ไม่เท่ากับ มากกว่า น้อยกว่า'),
    c('AND', 'ต้องจริงทุกข้อ'),
    c('OR', 'จริงข้อใดข้อหนึ่ง'),
    c('NOT', 'กลับเงื่อนไข'),
    c('IN', 'ตรงกับค่าใดในรายการ'),
    c('BETWEEN', 'อยู่ในช่วง รวมค่าหัวและท้าย'),
    c('LIKE', 'ค้นข้อความ % แทนอะไรก็ได้'),
    c('IS NULL / IS NOT NULL', 'ไม่มีค่า / มีค่า (ห้ามใช้ = NULL)'),
  ] },
  { title: 'เรียงและจำกัด', items: [
    c('ORDER BY', 'เรียงผลลัพธ์'),
    c('ASC / DESC', 'น้อยไปมาก / มากไปน้อย'),
    c('LIMIT', 'เอาแค่ n แถวแรก'),
  ] },
  { title: 'สรุปผล', items: [
    c('COUNT', 'นับจำนวนแถว'),
    c('SUM', 'ผลรวม'),
    c('AVG', 'ค่าเฉลี่ย'),
    c('MIN / MAX', 'ต่ำสุด / สูงสุด'),
    c('GROUP BY', 'สรุปแยกกลุ่ม'),
    c('HAVING', 'กรองกลุ่มหลังสรุป (WHERE กรองแถวก่อนสรุป)'),
  ] },
  { title: 'ต่อตาราง', items: [
    c('JOIN ... ON', 'ต่อตาราง เหลือเฉพาะแถวที่จับคู่ได้'),
    c('LEFT JOIN', 'เก็บทุกแถวตารางซ้าย ไม่มีคู่ได้ NULL'),
    c('alias', 'ชื่อย่อของตาราง จำเป็นเมื่อต่อตารางเดิมซ้ำ'),
  ] },
  { title: 'query ซ้อนและ CTE', items: [
    c('subquery', 'SELECT ในวงเล็บ หาคำตอบข้างในก่อน'),
    c('EXISTS', 'จริงเมื่อ query ข้างในเจอแถว'),
    c('NOT EXISTS', 'จริงเมื่อไม่เจอเลย'),
    c('WITH (CTE)', 'ตั้งชื่อผลลัพธ์ชั่วคราว ใช้ต่อเหมือนตาราง'),
  ] },
  { title: 'Window function', items: [
    c('OVER', 'คำนวณสรุปโดยยังเห็นทุกแถว'),
    c('PARTITION BY', 'แยกกลุ่มใน OVER'),
    c('ORDER BY ใน OVER', 'คิดตามลำดับ เช่น ยอดสะสม'),
    c('ROW_NUMBER()', 'ลำดับเลขไม่ซ้ำ'),
    c('RANK()', 'อันดับ ค่าเท่ากันได้อันดับเดียวกัน'),
  ] },
  { title: 'วันและเวลา', items: [
    c('DATE()', 'ตัดเอาเฉพาะวันที่'),
    c('HOUR()', 'ชั่วโมงของเวลา'),
    c('INTERVAL', 'บวกหรือลบช่วงเวลา'),
    c('TIMESTAMPDIFF', 'ระยะห่างของสองเวลา ตามหน่วยที่ระบุ'),
  ] },
];

module.exports = { cheatsheet };
});
load('grade', (module, require) => {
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
});
load('browser-api', (module, require) => {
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
});
const ready = initSqlJs({ locateFile: (file) => file }).then((SQL) =>
  loaded['browser-api'].createApi(SQL, { ...loaded.content, ...loaded.lessons, ...loaded.grade, ...loaded.cheatsheet }));
window.staticApi = async (url, data) => (await ready)(url, data);
})();
