# Aniwat Yakham · Interactive portfolio

[Visit the portfolio](https://midtion.github.io/) · [Résumé (PDF)](public/Aniwat-Yakham-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/aniwat-yakham)

I built this portfolio with **React, TypeScript and Vite** to show my contributions to three team projects. Each case study pairs a design or engineering decision with the interface it produced.

## Explore the work

| [Badminton Court Booking](https://github.com/Kanaphat4539/Book-a-Badminton_Court) | [Security Door Lock](https://github.com/Kanaphat4539/Security_Door_Lock) | [VocabEng](https://vocabeng-eight.vercel.app/) |
| --- | --- | --- |
| ![Thai booking calendar with a selected date](public/projects/badminton/calendar-preview.webp) | ![Dashboard with camera status and entry counts](public/projects/security-door/dashboard-preview.webp) | ![English lesson map and unit progress](public/projects/vocabeng/map-preview.webp) |
| I connected a bilingual calendar to a REST API and disabled booked slots. | I used Socket.IO to show RFID activity and distinguish idle and offline states. | I designed the lesson flow and built the interactive map in React. |

## Interactions and accessibility

- **Portrait** — Hover, tap or press Enter to switch between the photo and sketch. The Cyber Eye logo replays the particle intro.
- **Gallery** — Swipe or use the arrow keys to compare screens. Escape closes the active viewer and returns focus to its opener.
- **Student badge** — Drag and flip the badge in Education. An HTML alternative keeps the information available without WebGL.
- **Motion and themes** — The interface supports reduced motion and light and dark themes. Skip the intro with Escape, Tab or a scroll.

## Mobile performance

The first screen needed to load quickly even on devices that would never scroll down to the 3D badge. I added responsive portrait sizes, preloaded the selected image and fonts, and deferred offscreen animation work. The mobile test loaded a 27 KB portrait instead of the previous 152 KB image.

| Lighthouse metric | Before | After |
| --- | ---: | ---: |
| Performance | 69 | **97** |
| Total Blocking Time | 1,420 ms | **127 ms** |
| Largest Contentful Paint | 2.449 s | **1.824 s** |
| First Contentful Paint | 1.503 s | 1.730 s |
| Cumulative Layout Shift | 0.00143 | 0 |

These are median lab results from Lighthouse 13.9.1 on the production URL with simulated mobile throttling (3 runs before and 5 after). Performance ranged from 89 to 100 after the change. First Contentful Paint took 227 ms longer at the median. [View the optimization commit](https://github.com/MIDTION/Portorio-dev/commit/c6c88ae3f1ff77bc3decabcdfabea633da679e46).

## Architecture

[The build script](scripts/prerender.mjs) prerenders the React page into static HTML. [The browser entry](src/portfolio/main.tsx) hydrates it so visitors can interact with the page. The badge loads separately near Education, keeping Three.js and Rapier out of the initial interaction path.

| Area | Implementation |
| --- | --- |
| Navigation, theme and rendering | [App.tsx](src/portfolio/App.tsx) |
| Case study content and images | [projects.data.ts](src/portfolio/projects.data.ts) · [ProjectGallery.tsx](src/portfolio/ProjectGallery.tsx) |
| Canvas effects | [Lights.tsx](src/portfolio/Lights.tsx) · [Atmosphere.ts](src/portfolio/Atmosphere.ts) |
| React Three Fiber and physics | [Pass.tsx](src/portfolio/Pass.tsx) · [BadgeModel.tsx](src/portfolio/BadgeModel.tsx) |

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

The build type-checks the Vite entry, generates `dist/` and prerenders React into `dist/index.html`. The browser hydrates this markup. Do not edit compiled chunks.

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

<details>
<summary>Updating projects, screenshots and the résumé</summary>

1. Add a typed entry to `entries` in `src/portfolio/projects.data.ts`. Use a unique, stable lowercase ID and verified facts. Set `shots: []` to show only the project details. Keep IDs used by Skills links stable.
2. Store full-size WebP images in `public/projects/<slug>/`. For `calendar.webp`, supply `calendar-thumb.webp` (165 px wide) and `calendar-preview.webp` (740 px wide for originals wider than 740 px). Preserve aspect ratios. Use `shot("badminton/calendar", 1000, 762, "Description of the view")`. The preview uses the original for smaller screens captured at 740 px or less. Restart Vite after adding assets so the file list refreshes. See [asset checklist](PORTFOLIO_ASSETS.md).
3. Add the optional `demo` property only for a verified public deployment. Remove that property to hide Live Demo. Use `prototype` for a Figma link. Set the fifth argument of each shot to its visible label. VocabEng shows the deployed sign-in page, the sample lesson map and the original Figma listening design in that order. The optional demoHint appears below the links in both views.
4. When the owner approves a future résumé, place that exact PDF at `public/Aniwat-Yakham-Resume.pdf`. Rebuild and compare the source, preview and downloaded file hashes. Both Download Resume links and View PDF use the same path.

</details>

## GitHub Pages release

Pushes to dev and main run the portfolio checks. The Pages repository workflow checks public Portorio-dev/main on a 15-minute schedule, builds changed revisions and publishes dist through GitHub Pages. Scheduled runs can be delayed. Use Run workflow in MIDTION.github.io for an immediate rebuild. Check /source-revision.txt against the main commit after deployment. Keep the source public for this token-free checkout.

<details>
<summary>Manual release checklist</summary>

The source workspace and [public Pages repository](https://github.com/MIDTION/MIDTION.github.io) are separate. A local build does not publish anything.

1. Build and test locally. Review the public files, including contact details and PDFs.
2. In a separate clean clone of `MIDTION/MIDTION.github.io`, copy the reviewed contents of `dist/` to the repository root. Keep the repository’s `.git` directory and `.nojekyll` file. Check for obsolete generated assets and avoid publishing review artifacts or private sources.
3. Review the diff, then commit and push to that repository’s `main` only when approved. Update source-revision.txt with the source commit SHA. No project subpath is needed.
4. Verify the public URL, project screenshots, 3D badge and downloaded résumé after Pages finishes.

</details>

[Project plan](PORTFOLIO_PLAN.md) · [Earlier design specification](spac.md) · [README history](https://github.com/MIDTION/Portorio-dev/commits/main/README.md)
