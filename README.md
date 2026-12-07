# practice-sql

เว็บเรียนและฝึกสอบ SQL บน MySQL จริง โจทย์แนวตรวจจับ fraud / ไล่เส้นเงิน ข้อมูลทั้งหมดเป็นข้อมูลจำลอง

## ต้องมี

- Node.js 18 ขึ้นไป
- MySQL 8.0 ขึ้นไป (ต้องมีคำสั่ง `mysqld` ในเครื่อง ถ้าอยู่ที่อื่นให้ตั้งตัวแปร `MYSQLD`)
- macOS หรือ Linux

## รัน

```bash
npm install
```

```bash
npm start
```

เปิด http://localhost:4321

`start.sh` เปิด MySQL แยกจากของเครื่อง ใช้ socket อย่างเดียว ไม่เปิด network port เก็บข้อมูลที่ `/tmp/sql-fraud-lab-<uid>`

## ตรวจเฉลย

เปิดเว็บค้างไว้ แล้วรันอีก terminal

```bash
npm test
```

## เวอร์ชันเว็บ (GitHub Pages)

เปิดใช้ได้เลยที่ https://pond7897.github.io/practice-sql/

เวอร์ชันนี้รันในเบราว์เซอร์ด้วย SQLite ที่รับ syntax แบบ MySQL บางอย่างต่างจาก MySQL จริง เช่น `GROUP BY` เข้มน้อยกว่า

หลังแก้เนื้อหา ให้ build ใหม่แล้ว commit โฟลเดอร์ `docs/`

```bash
npm run build
```

```bash
npm run test:static
```
