# Aniwat Yakham — Frontend & Full-Stack Developer

[Portfolio](https://midtion.github.io/) for Aniwat “Pooh” Yakham. The site presents three team projects, education, skills, leadership, certificates, a downloadable résumé and ways to get in touch. The Cyber Eye mark, interactive portrait, particle intro and KMITL badge work in dark and light themes.

## Development

Use Node.js 24 and npm from the project root.

```sh
npm ci
npm run dev
```

Vite prints the development URL (normally http://127.0.0.1:5173). To test the static GitHub Pages output locally:

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

The build type-checks the Vite entry, generates `dist/` and prerenders React into `dist/index.html`. The browser hydrates this markup. Do not edit compiled chunks. The older Next.js files remain separate from this build.

### Browser verification

Run after building. Chrome is required. Set `CHROME_PATH` to the Chrome or Edge executable if necessary. No lint script is currently configured.

```sh
npm run smoke
node scripts/portfolio-review.mjs
node scripts/verify-3d.mjs
node scripts/check-reveal.mjs
```

The smoke test checks navigation, core skill ordering, filters, external links, case studies, keyboard gallery controls, focus restoration and the résumé download. Core Skills opens with React, Next.js, TypeScript and JavaScript. The remaining filters cover Styling & Design, Backend & API, Tools & Deployment and Additional Skills.

The review script exercises nine widths and both themes with reduced motion for reproducibility, then checks modal keyboard navigation, swipe, PDF links and downloads. Images are written to `artifacts/review/`. The 3D script checks normal motion, WebGL, drag, flip, fallback and replay. The reveal script samples frame intervals. These are laboratory checks, not field measurements.

## Structure

- `index.html` — metadata, canonical URL, social cards and Person JSON-LD.
- `src/portfolio/main.tsx` and `App.tsx` — React entry, theme, navigation and scroll effects.
- `src/portfolio/projects.data.ts` — project content and verified links.
- `Projects.tsx` and `ProjectGallery.tsx` in the same directory — summaries, case studies, thumbnails and fullscreen viewer.
- `Lights.tsx`, `Atmosphere.ts`, `Ink.ts`, `LogoPit.tsx` — intro and interactive backgrounds.
- `Pass.tsx`, `BadgeModel.tsx`, `pendulum.ts` — responsive HTML fallback, React Three Fiber, Three.js and Rapier. The large modules load separately near Education.
- `src/portfolio/*.css` — site styles, responsive breakpoints and motion preferences.
- `public/` — original photos, optimized WebP copies, badge assets, screenshots, certificates, résumé, search and social assets.
- `scripts/prerender.mjs` — build-time HTML rendering with Vite and React DOM.

## Content maintenance

1. Add a typed entry to `entries` in `src/portfolio/projects.data.ts`. Use a unique, stable lowercase ID and verified facts. Set `shots: []` to show only the project details. Keep IDs used by Skills links stable.
2. Store full-size WebP images in `public/projects/<slug>/`. For `calendar.webp`, supply `calendar-thumb.webp` (165 px wide) and `calendar-preview.webp` (740 px wide for originals wider than 740 px). Preserve aspect ratios. Use `shot("badminton/calendar", 1000, 762, "Description of the view")`. The preview uses the original for smaller screens captured at 740 px or less. Restart Vite after adding assets so the file list refreshes. See [asset checklist](PORTFOLIO_ASSETS.md).
3. Add the optional `demo` property only for a verified public deployment. Remove that property to hide Live Demo. Use `prototype` for a Figma link. Set the fifth argument of each shot to its visible label. VocabEng shows the deployed sign-in page, the sample lesson map and the original Figma listening design in that order. The optional demoHint appears below the links in both views.
4. When the owner approves a future résumé, place that exact PDF at `public/Aniwat-Yakham-Resume.pdf`. Rebuild and compare the source, preview and downloaded file hashes. Both Download Resume links and View PDF use the same path.
5. The first visit in each tab plays the intro. Use Skip intro, Escape, Tab or scroll to bypass it. Activate the logo at the top to replay.

## GitHub Pages release

Pushes to dev and main run the portfolio checks. The Pages repository workflow checks public Portorio-dev/main on a 15-minute schedule, builds changed revisions and publishes dist through GitHub Pages. Scheduled runs can be delayed. Use Run workflow in MIDTION.github.io for an immediate rebuild. Check /source-revision.txt against the main commit after deployment. Keep the source public for this token-free checkout.

### Manual snapshot

The source workspace and [public Pages repository](https://github.com/MIDTION/MIDTION.github.io) are separate. A local build does not publish anything.

1. Build and test locally. Review the public files, including contact details and PDFs.
2. In a separate clean clone of `MIDTION/MIDTION.github.io`, copy the reviewed contents of `dist/` to the repository root. Keep the repository’s `.git` directory and `.nojekyll` file. Check for obsolete generated assets and avoid publishing review artifacts or private sources.
3. Review the diff, then commit and push to that repository’s `main` only when approved. Update source-revision.txt with the source commit SHA. No project subpath is needed.
4. Verify the public URL, project screenshots, 3D badge and downloaded résumé after Pages finishes.

<details>
<summary>Historical project notes and earlier plans</summary>




ใช้ [PORTFOLIO_PLAN.md](./PORTFOLIO_PLAN.md) เป็นแผนหลักตั้งแต่ 20 ธันวาคม 2026 แผนนี้แทนที่สเปก v0.3 และคู่มือส่งมอบเดิม หน้าเว็บ Vite ใช้การ์ดภาพถ่ายแทนบัตรห้อยแล้ว

## ตรวจหน้าเว็บ

- `src/portfolio/Lights.tsx` แสดงดาวรวมเป็น PORTFOLIO กดโลโก้ AY ที่ด้านบนเพื่อเล่นซ้ำ
- `Portrait.tsx` แสดงภาพจริงและลายเส้น ใช้เมาส์ แตะ หรือ Enter เพื่อล็อกและปลดล็อก
- `Skills.tsx` รวม 36 ทักษะจาก LinkedIn และ Axios กับ Blender จากเรซูเม่ เลือกหมวดและเปิดรายละเอียดได้
- `showcase.css` ดูแลธีม การเลื่อนโลโก้และดาวใน Education
- รัน `npm run build`, `npm run smoke`, `node scripts/verify-3d.mjs` และ `node scripts/check-reveal.mjs` ใน Chrome

## สิ่งที่เปลี่ยนในรุ่นใหม่

| หัวข้อ | แผนใหม่ |
|---|---|
| ตำแหน่ง | Aniwat Yakham ใช้พอร์ตเดียวสมัคร Frontend และ Full-Stack ระบุงานที่ทำเองในแต่ละโปรเจกต์ เก็บ DevOps ไว้ในหมวดทักษะ |
| โครงสร้าง | สร้าง Next.js App Router, TypeScript และ Tailwind CSS ใน `midtion-portfolio/` แยกจาก Vite ที่รากโปรเจกต์ |
| หน้าแรก | แสดงชื่อ ตำแหน่ง และ View Projects ทันที โหลดฉาก React Three Fiber และ Drei แยก ผู้ชมอ่านผลงานได้แม้ไม่มี WebGL |
| ผลงาน | เรียง Badminton Court Booking, Security Door Lock แล้วตามด้วย VocabEng ที่กำลังพัฒนา ใช้ GitHub และลิงก์สาธารณะที่ตรวจแล้ว |
| ลำดับพัฒนา | เริ่มจาก Hero และ Projects ต่อด้วยฉากและหน้ารายโครงการ จากนั้นทำฟอร์มติดต่อและตรวจคุณภาพก่อนเผยแพร่บน Vercel |

## ก่อนเริ่มพัฒนา

- เลือกแนว F แล้ว ตรวจการลากและพลิกบัตรที่ 390 และ 1440 พิกเซล
- ตรวจข้อมูลส่วนตัวใน Résumé ก่อนนำสำเนาเข้าเว็บ เก็บต้นฉบับไว้นอกเว็บ และยืนยัน URL ของ VocabEng ก่อนแสดงปุ่ม
- ใช้รายการตรวจวันแรกในแผนหลัก ทดสอบคีย์บอร์ด การลดการเคลื่อนไหว และกรณีโหลดฉากไม่ได้ทั้งสองขนาด

## รันเว็บเดิมจากรากโปรเจกต์

เว็บปัจจุบันเป็น Vite + React + TypeScript แบบหน้าเดียว รัน `npm run dev` แล้วเปิด URL ที่ Vite แสดง (ปกติ `http://127.0.0.1:5173`) ใช้ `npm run build` เพื่อสร้าง `dist/` และ `npm run smoke` เพื่อทดสอบบัตรและเมนูนำทางด้วย Chrome ในเครื่อง หาก Chrome อยู่ตำแหน่งอื่นให้ตั้ง `CHROME_PATH`

โค้ดปัจจุบันอยู่ใน `src/portfolio/`: `App.tsx` สำหรับข้อมูลเจ้าของและโครงหน้า, `Projects.tsx` สำหรับผลงาน, `portfolio.css` สำหรับสีและเลย์เอาต์ รูปและใบรับรองอยู่ใน `public/`

---

## เอกสารย้อนหลัง: เวอร์ชัน Next.js (ข้อมูลด้านล่างไม่ใช่คู่มือรันเว็บปัจจุบัน)

พอร์ตสำหรับสมัครฝึกงานสาย Full-Stack Developer และ DevOps Engineer ของนักศึกษาวิศวกรรมคอมพิวเตอร์ เปิดด้วยฉาก 3D ที่เล่าสองมุมของระบบ: ข้อมูลไหลผ่านแอปอย่างไร และโค้ดผ่านการตรวจสอบก่อนขึ้นระบบอย่างไร จากนั้นพาคนดูไปอ่านผลงานจริงและหลักฐานของสิ่งที่ทำเอง

สร้างตาม [สเปก v0.3](./spac.md) สำหรับรันในเครื่อง การ deploy ออนไลน์เป็นขั้นตอนแยก ไม่ต้องตั้งค่า secret เพื่อเปิดเว็บในเครื่อง

## รันในเครื่อง

ใช้ Node.js 24 LTS ขึ้นไป เปิด terminal ที่โฟลเดอร์เดียวกับ `package.json` แล้วรัน:

```sh
npm ci
npm run dev
```

เปิด `http://127.0.0.1:3000` (ถ้าพอร์ตไม่ว่าง ดู URL ที่ Next.js พิมพ์ออกมา) สำหรับทดสอบให้รัน `npm test`, `npm run typecheck` และ `npm run build`; เปิด production build ด้วย `npm start -- --hostname 127.0.0.1`

## โครงสร้างไฟล์: จะแก้อะไร ไปที่ไหน

```text
src/
  app/                    เส้นทางเว็บและ metadata ของ Next.js
    layout.tsx            โหลดฟอนต์ ธีมเริ่มต้น และ header ที่ใช้ทุกหน้า
    page.tsx              หน้าแรก
    projects/[slug]/      หน้าเจาะรายละเอียดผลงานแต่ละชิ้น
    not-found.tsx         หน้า 404
  components/
    layout/               เมนูมือถือ ปุ่มสลับธีม และการจำค่าธีม
    sections/             ส่วนเนื้อหาของหน้าแรก
    signal/               ฉาก Signal Path, ปุ่มเล่น และภาพสำรอง
  data/                   เนื้อหาผลงาน ใช้ร่วมกันระหว่างรายการกับหน้ารายละเอียด
  styles/                 สี ฟอนต์ โครงหน้า และ responsive layout
scripts/                  เครื่องมือตรวจเว็บหลังเปิดเซิร์ฟเวอร์
tests/                   ชุดทดสอบอัตโนมัติ
.github/workflows/        ขั้นตอน CI และ preview
docs/                    คู่มือการส่งมอบระบบ
```

เส้นทางข้อมูล: `src/data/` → หน้าแรกแสดงรายการ → คลิกผลงาน → `app/projects/[slug]/` เลือกข้อมูลจาก slug แล้วแสดงรายละเอียด ฉาก 3D เป็นส่วนเสริม ไม่ต้องรอฉากจึงจะอ่านผลงานได้

## ประสบการณ์ที่อยากให้คนดูได้รับ

- จอแรกบอกทันทีว่า MIDTION คือใครและสมัครสายไหน ปุ่ม **View Projects** พาไปถึงผลงานได้เลย ไม่ต้องรอฉาก 3D
- หน้าแรกแบ่งเป็น **Home → Projects → Skills → About → Contact** เมนูพาไปแต่ละส่วนโดยตรง
- Projects แยกผลงานด้วยป้าย Full-Stack และ DevOps (หนึ่งงานติดได้ทั้งสองป้ายเมื่อมีหลักฐาน) พร้อม case study ที่เล่าทั้งวิธีสร้างและวิธีส่งมอบระบบตามขอบเขตที่ทำจริง
- Skills มีหมวด DevOps & Delivery สำหรับ CI/CD, deployment และการตรวจระบบหลัง deploy โดยแยกสิ่งที่ทำเองออกจากสิ่งที่กำลังฝึก
- สลับ Dark / Light ได้จาก header: Dark ใช้พื้นดำ กระจกฟ้ามีเงา และตัวอักษรขาว ส่วน Light ใช้พื้นขาว แสงสะท้อนและเงาสีส้ม และตัวอักษรดำ เปิดครั้งแรกตามธีมระบบ แล้วจำธีมที่เลือกเมื่อเปลี่ยนหน้าหรือกลับมาใหม่ในเบราว์เซอร์เดิม
- ลูกเล่นเน้นจังหวะที่ผู้ชมลงมือ: แสงไล่ผ่านปุ่มตอนสลับธีม ขอบการ์ดโปรเจกต์สะท้อนตอนชี้หรือโฟกัส และฉาก 3D ตอบสนองเมื่อกดเล่น รองรับการปิดการเคลื่อนไหวตามค่าระบบ
- มือถือและอุปกรณ์ที่ไม่ใช้ WebGL ยังเห็นภาพเปิดและใช้ทุกลิงก์ได้เหมือนเดิม

## ผลงานที่มีในเว็บ

`src/data/projects.ts` มี Storefront lab และ Responsive reading layout พร้อมลิงก์ไปยังซอร์ส ณ commit ที่อ้างถึง เปลี่ยนชื่อ บทบาท เนื้อหา และหลักฐานได้จากไฟล์นี้ ส่วนช่องทางติดต่ออยู่ที่ `src/components/sections/FieldNotes.tsx`

## ผลงานที่อาจเพิ่มเมื่อมีหลักฐาน

| ผลงาน | มุมเล่าที่เสนอ |
| --- | --- |
| Security Door Lock / Door-Authentication-System | เล่าหน้าจอและ API คู่กันได้ถ้ายืนยันว่าเป็นงานระบบเดียวกัน มิฉะนั้นแยกเป็นคนละผลงาน |
| Book-a-Badminton_Court | เล่าประสบการณ์จองสนามและหน้าจอที่ทำจริง ระบุว่าใช้ API จริงหรือ mock data ตามหลักฐาน |
| Pipeline ของเว็บพอร์ตนี้ (งานที่วางแผน) | ใช้เป็น DevOps case study เมื่อมีหลักฐานจริง: ผล CI, การ deploy ไปยัง preview และผลตรวจว่าเว็บเปิดได้หลัง deploy |

ไม่ใส่ตัวเลขผลลัพธ์ ลิงก์เดโม หรือความสามารถของระบบที่ยังยืนยันไม่ได้

## แนวทางเทคนิคที่เสนอ

Next.js App Router + TypeScript สำหรับเว็บและหน้า case study, Tailwind CSS สำหรับเลย์เอาต์, Three.js + React Three Fiber สำหรับฉากเปิดแยกจากเนื้อหาหลัก รุ่นแรกใช้ข้อมูลผลงานในรีโปและลิงก์ติดต่อที่ยืนยันแล้ว ไม่เพิ่มฐานข้อมูลของเว็บพอร์ตเพียงเพื่อให้เรียกว่า Full-Stack

## ลำดับพัฒนา

1. ทำหน้า HTML ที่อ่านและนำทางได้ พร้อม case study อย่างน้อยสองชิ้น
2. เพิ่มสวิตช์ธีม ลูกเล่นตามการกด และฉากเปิด 3D พร้อมภาพนิ่งสำรอง โดยไม่ทำให้ปุ่มหรือเนื้อหาหลักต้องรอ
3. ทำ CI สำหรับ build และ test แล้วทดลอง deploy ไปยัง preview พร้อม smoke test และเก็บหลักฐานไว้เล่าใน DevOps case study
4. ตรวจมือถือ คีย์บอร์ด เงื่อนไขปิด motion ประสิทธิภาพ และลิงก์ก่อนเผยแพร่

การเปิด preview แบบเลือกได้และเงื่อนไขการทดสอบ: [docs/delivery.md](./docs/delivery.md)

ข้อกำหนด ฟีเจอร์ ขอบเขต และเกณฑ์ตรวจรับอยู่ใน [spac.md](./spac.md)

</details>
