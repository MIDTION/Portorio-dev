> **คู่มือย้อนหลังสำหรับ Next.js รุ่นเดิม** ดู [วิธีรันเว็บ Vite](../README.md) หรือ [เกณฑ์ตรวจรับรุ่นใหม่](../PORTFOLIO_PLAN.md) ก่อนเริ่มงาน

# ตรวจระบบก่อนส่งมอบ

ในเครื่อง: `npm ci` → `npm test` → `npm run typecheck` → `npm run build` → `npm start -- --hostname 127.0.0.1` เปิด terminal อีกหน้ารัน `npm run smoke -- http://127.0.0.1:3000` สคริปต์ตรวจ HTML หน้าแรก, ตามลิงก์ case study จากหน้านั้น และตรวจว่า slug ที่ไม่มีอยู่ได้ 404

บน GitHub: `.github/workflows/portfolio.yml` รัน verify เมื่อเปิด/อัปเดต PR หรือกด Run workflow โดยไม่ต้องใช้ credential ของ hosting ถ้าขั้นตอนใดล้มเหลว งาน preview ไม่เริ่ม

## เปิด hosted preview เมื่อเจ้าของพร้อม

1. เชื่อมโปรเจกต์ Next.js กับ Vercel และปิด automatic Git deployments ที่ซ้ำกับ workflow หากต้องการใช้ CI นี้เป็นประตูเดียว ตั้งค่า `SITE_URL` สำหรับ URL จริงก่อน build หากต้องการแชร์ลิงก์พร้อม social card
2. สร้าง GitHub Environment `portfolio-preview` บังคับ required reviewer และป้องกัน self-review ก่อนเพิ่ม secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` ใช้ credential ที่จำกัดสิทธิ์กับ preview project ไม่ใช้ production secrets
3. ตั้ง repository variable `ENABLE_PREVIEW=true` เฉพาะเมื่อพร้อมเปิด preview ให้เข้าถึงแบบสาธารณะ (smoke test ไม่ข้ามการป้องกัน) หากใช้ deployment protection ให้คง preview job ปิดจนกว่าจะออกแบบการตรวจแบบ authenticated
4. เฉพาะ PR จาก branch ภายในรีโปที่ตรวจ verify ผ่านจึงเข้า environment gate ผู้อนุมัติต้องตรวจโค้ดและ workflow ทั้งหมดของ PR ก่อนปล่อย credential; ไม่อนุมัติโค้ดที่ไม่น่าเชื่อถือ Fork PR รัน verify เท่านั้น ไม่มีขั้นตอน deploy production
5. เก็บลิงก์ workflow run ทั้งกรณี fail และ pass รวมถึงผล smoke ของ preview และบันทึกขอบเขตที่ทำจริงก่อนนำไปเป็น DevOps case study การทดสอบในเครื่องไม่ใช่หลักฐาน deployment บน GitHub/Vercel
