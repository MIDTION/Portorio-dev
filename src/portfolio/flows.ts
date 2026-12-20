export const flows = {
  full: {
    name: "Full-Stack",
    title: "หนึ่งคำขอ เดินทางไปไหนบ้าง?",
    action: "จำลองส่งคำขอ",
    nodes: ["Browser", "API", "PostgreSQL"],
    route: [0, 1, 2, 1, 0],
    details: [
      "Frontend • Browser รับการกดปุ่ม ส่งคำขอไปยัง API แล้วนำข้อมูลที่ได้กลับมาแสดงบนหน้าจอ",
      "Backend • API ตรวจคำขอ ติดต่อฐานข้อมูล และจัดรูปแบบคำตอบให้ Browser",
      "Database • PostgreSQL เก็บข้อมูลและประมวลผลคำค้น ก่อนส่งแถวข้อมูลกลับให้ API",
    ],
    events: [
      "Browser ส่งคำขอ",
      "API รับคำขอ",
      "PostgreSQL ค้นข้อมูล",
      "API จัดรูปแบบคำตอบ",
      "Browser แสดงผลลัพธ์จำลอง",
    ],
  },
  ops: {
    name: "DevOps",
    title: "จากโค้ดหนึ่งครั้ง สู่การตรวจระบบ",
    action: "จำลอง Deploy",
    nodes: ["Git Push", "CI Test", "Docker Build", "Deploy", "Health Check"],
    route: [0, 1, 2, 3, 4],
    details: [
      "ส่งการเปลี่ยนแปลงเข้า repository",
      "ตรวจโค้ดด้วยชุดทดสอบ",
      "สร้าง container image",
      "นำ image เวอร์ชันใหม่ไปใช้งาน",
      "ตรวจว่าแอปพร้อมตอบคำขอ",
    ],
    events: [
      "รับ Git Push",
      "กำลังตรวจชุดทดสอบ",
      "กำลังสร้าง Docker image",
      "กำลังนำเวอร์ชันใหม่ขึ้นระบบ",
      "กำลังตรวจ Health Check",
    ],
  },
} as const;
