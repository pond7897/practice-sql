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
