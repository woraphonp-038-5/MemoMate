# MemoMate

แพลตฟอร์มปัญญาประดิษฐ์เชิงสนทนาเพื่อให้ความรู้ ส่งเสริมการคุมกำเนิด และลดการแพร่เชื้อโรคติดต่อทางเพศสัมพันธ์สำหรับวัยรุ่น

A Conversational AI Agent for Birth Control Education and Promotion to Reduce the Transmission of Sexually Transmitted Diseases (STDs) among Teenagers.

## เว็บไซต์

เว็บไซต์โครงการเผยแพร่ผ่าน GitHub Pages:

`https://<ชื่อผู้ใช้หรือองค์กร>.github.io/<ชื่อ-repo>/`

## โครงสร้างไฟล์

```
index.html            หน้าเว็บหลัก
css/style.css         สไตล์พื้นฐาน
css/memomate.css      สไตล์ของหน้า MemoMate
js/memomate.js        สคริปต์ของหน้า
images/memomate/      โลโก้ โปสเตอร์ รูปทีม และภาพประกอบ
.nojekyll             บอก GitHub Pages ให้เสิร์ฟไฟล์ตามเดิม ไม่ผ่าน Jekyll
```

## ดูบนเครื่องตัวเอง

ดับเบิลคลิก `index.html` หรือรันเซิร์ฟเวอร์ในโฟลเดอร์นี้:

```
python -m http.server 8000
```

แล้วเปิด http://localhost:8000

## การ deploy

ทุกครั้งที่ push ขึ้น branch `main` ระบบ GitHub Pages จะอัปเดตเว็บให้อัตโนมัติภายใน 1–2 นาที
