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
