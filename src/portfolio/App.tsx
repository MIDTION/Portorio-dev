import { Lights } from "./Lights";
import { Portrait } from "./Portrait";
import { Pass } from "./Pass";
import { Skills } from "./Skills";
import { flushSync } from "react-dom";
import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Projects } from "./Projects";

function Trace() {
  return (
    <svg
      className="trace"
      viewBox="0 0 1000 40"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 32 H190 l22 -20 h104 l22 20 H675 l12 -10 h110 l12 10 H1000"
        fill="none"
        stroke="currentColor"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
export default function App() {
  const [open,setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [light, setLight] = useState(false);
  useLayoutEffect(() => {
    try { setLight(localStorage.getItem("midtion.portfolio.theme") === "light"); } catch {}
  }, []);
  useLayoutEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#fafaf8" : "#090b10");
  }, [light]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: no-preference)");
    function setup() {
      if (!media.matches) return;
      const page = root.current;
      if (!page || !("IntersectionObserver" in window)) return;
      const visible = new Set<HTMLElement>();
      const trace = page.querySelector<SVGPathElement>(".trace path");
      const length = trace?.getTotalLength() ?? 0;
      if(trace) trace.style.strokeDasharray = String(length);
      let frame = 0;
      function clearMotion(el: HTMLElement) {
        for (const key of ["opacity","translate","scale","rotate"]) el.style.removeProperty(key);
      }
      function animateContent() {
        frame = 0;
        // Short sections near the footer must finish before the last scroll position.
        const height = window.innerHeight;
        const remaining = Math.max(0, document.documentElement.scrollHeight - height - window.scrollY);
        // Measure layout before transforms so the animation never feeds back into scroll progress.
        const positions = Array.from(visible, el => {
          let top = -window.scrollY;
          for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null)
            top += node.offsetTop;
          const sibling = el.previousElementSibling as HTMLElement | null;
          const column = sibling && sibling.offsetTop === el.offsetTop
            ? (sibling.previousElementSibling as HTMLElement | null)?.offsetTop === el.offsetTop ? 2 : 1
            : 0;
          return {el,top,column};
        });
        if (trace) {
          const top = trace.getBoundingClientRect().top;
          trace.style.strokeDashoffset = String(length * Math.max(0, Math.min(1, (top / height - .54) / .4)));
        }
        for (const {el,top,column} of positions) {
          const distance = height - top;
          const card = el.matches(".project,.tool,article,.degree,.resume-photo");
          const range = Math.min(height * (card ? .4 : .29), card ? 350 : 235, distance + remaining);
          const delay = Math.min(range * .28, column * 35);
          const fraction = range <= 0 ? 1 : Math.max(0, Math.min(1, (distance-delay)/(range-delay)));
          const progress = fraction * fraction * (3 - 2 * fraction);
          if (progress === 1 || el.matches(":focus-within")) {
            clearMotion(el);
          } else {
            const offset = 1 - progress;
            const side = el.matches(".degree,.resume-photo") ? -1 : el.matches("#resume > div,#experience article") ? 1 : 0;
            el.style.opacity = progress.toFixed(3);
            el.style.translate = `${side * offset * 38}px ${offset * (card ? 72 : 36)}px`;
            if (card) {
              el.style.scale = String(1 - .06 * offset);
              el.style.rotate = `x ${offset * 13}deg`;
            }
          }
        }
      }
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(animateContent);
      };
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visible.add(el);
          else visible.delete(el);
        }
        schedule();
      }, {rootMargin:"80px 0px"});
      const selector = [
        ".degree", "#projects .section-head", ".project", ".ticker", ".logo-pit",
        "#skills > :is(.mono,h2,.filters)", ".tool", "#experience .detail > div:first-child",
        "#experience article", "#certificate > :is(.mono,h2)", ".credentials article",
        "#resume > *", "#contact > div", "footer",
      ].join(",");
      page.querySelectorAll(selector).forEach(el => observer.observe(el));
      const grid = page.querySelector(".stack-grid");
      const changes = new MutationObserver(records => {
        for (const record of records) {
          record.removedNodes.forEach(el => {
            if (el instanceof HTMLElement) {
              observer.unobserve(el);
              visible.delete(el);
            }
          });
          record.addedNodes.forEach(el => {
            if (el instanceof HTMLElement) observer.observe(el);
          });
        }
        schedule();
      });
      if (grid) changes.observe(grid, {childList:true});
      const resize = new ResizeObserver(schedule);
      resize.observe(page);
      window.addEventListener("scroll",schedule,{passive:true});
      window.addEventListener("resize",schedule);
      page.addEventListener("focusin",schedule);
      page.addEventListener("focusout",schedule);
      return () => {
        if (trace) {
          trace.style.removeProperty("stroke-dasharray");
          trace.style.removeProperty("stroke-dashoffset");
        }
        changes.disconnect();
        observer.disconnect();
        resize.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll",schedule);
        window.removeEventListener("resize",schedule);
        page.removeEventListener("focusin",schedule);
        page.removeEventListener("focusout",schedule);
        page.querySelectorAll<HTMLElement>(selector).forEach(el => {
            clearMotion(el);
        });
      };
    }
    let cleanup = setup();
    const update = () => { cleanup?.(); cleanup = setup(); };
    media.addEventListener("change",update);
    return () => { media.removeEventListener("change",update); cleanup?.(); };
  }, []);
  return (
    <div ref={root} className={"portfolio" + (light ? " light" : "")}>
      <Lights />
      <a className="skip" href="#intro">
        Skip to content
      </a>
      <header className="mast" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setOpen(false)}} onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);e.currentTarget.querySelector<HTMLButtonElement>(".menu")?.focus()}}}>
        <div className="shell bar">
          <a className="brand" aria-label="Home or replay intro" href="#intro" title="Replay intro"
            onClick={event=>{
              setOpen(false);
              if(!window.scrollY && !event.ctrlKey && !event.metaKey && !event.shiftKey){
                event.preventDefault();
                window.dispatchEvent(new Event("replay-intro"));
              }
            }}>
            <img src="/cyber-eye.webp" alt="" width="66" height="40" />
          </a>
          <button className="menu" aria-expanded={open} aria-controls="navigation" onClick={()=>setOpen(!open)}>Menu {open ? "−" : "+"}</button>
          <nav id="navigation" aria-label="Main navigation" className={open?"expanded":""} onClick={()=>setOpen(false)}>
            <a href="#intro">Home</a>
            <a href="#education">Education</a>
            <a href="#projects">Project</a>
            <a href="#skills">Tech Stack</a>
            <a href="#experience">Experience</a>
            <a href="#certificate">Certificate</a>
            <a href="#resume">Resume</a>
            <a href="#contact">Contact</a>
          </nav>
          <button
            className="theme"
            aria-label="Light theme"
            aria-pressed={light}
            onClick={event => {
              setOpen(false);
              const bounds=event.currentTarget.getBoundingClientRect();
              const html=document.documentElement;
              html.style.setProperty("--tx",bounds.left+bounds.width/2+"px");
              html.style.setProperty("--ty",bounds.top+bounds.height/2+"px");
              const apply=()=>flushSync(()=>setLight(!light));
              if(document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches)
                document.startViewTransition(apply);
              else apply();
              try {
                localStorage.setItem(
                  "midtion.portfolio.theme",
                  light ? "dark" : "light",
                );
              } catch {}
            }}
          >
            {light ? "☀" : "☾"} <span>{light ? "Light" : "Dark"}</span>
          </button>
        </div>
      </header>
      <main className="shell">
        <section id="intro" tabIndex={-1} className="hero">
          <div className="identity">
            <p className="availability"><span aria-hidden="true" className="led" />Available for Internship · May – Nov 2027</p>
            <h1>ANIWAT YAKHAM</h1>
            <h2>Frontend &amp; Full-Stack Developer</h2>
            <p className="bio">Hi, I’m Pooh, a third-year Computer Engineering student at KMITL who loves turning ideas into interactive web experiences.</p>
            <p className="bio">I build responsive applications with React, Next.js, and TypeScript. I’m particularly interested in 3D interfaces, real-time systems, and the connection between software and hardware.</p>
            <div className="actions">
              <a className="primary" href="#projects">View Projects <span>↓</span></a>
              <a className="secondary" target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/aniwat-yakham">LinkedIn <span>↗</span></a>
              <a className="resume-shortcut" href="/Aniwat-Yakham-Resume.pdf" download>Download Resume ↓</a>
            </div>
          </div>
          <Portrait />
        </section>
        <section className="section-head" id="education" lang="en">
          <div className="streaks" aria-hidden="true">{Array.from({length:64},(_,i)=>
            <i key={i} style={{left:(i*37.41)%100+"%",animationDelay:-(i*3.13%6)+"s",animationDuration:3+i%5+"s"}}/>)}</div>
          <div className="degree">
          <p className="mono">EDUCATION</p>
          <h2>B.Eng. in Computer Engineering</h2>
          <p>King Mongkut’s Institute of Technology Ladkrabang, Prince of Chumphon Campus</p>
          <p>2024 – 2028 (expected) · Third year · GPA 3.54 / 4.00</p>
          <p>Thai (native) · English (B1, University English Proficiency Assessment)</p>
          </div>
          <Suspense fallback={null}><Pass /></Suspense>
        </section>
        <Suspense fallback={null}><Projects /></Suspense>
        <Suspense fallback={null}><Skills /></Suspense>
        <Trace />
        <section id="experience" aria-label="Experience">
          <div className="detail">
            <div><p className="mono">EXPERIENCE</p><h2>Leadership &amp; Collaboration</h2></div>
            <div>
              <article id="door">
                <p className="mono">October 2026</p>
                <h3>API Developer</h3>
                <strong>Door Authentication System</strong>
                <ul>
                  <li>Built a Python authentication API with FastAPI for a door access project involving seven teams.</li>
                  <li>Handed the API over to teammates who coordinated server access and RADIUS credentials.</li>
                </ul>
              </article>
              <article>
                <p className="mono">November 2026</p>
                <h3>Competition Staff</h3>
                <strong>TESA Top Gun Rally 2026</strong>
                <ul>
                  <li>Supported a national embedded systems competition with 56 university teams from across Thailand.</li>
                  <li>Worked directly with 3 teams (15 participants), shared event updates, and facilitated pre-competition training.</li>
                  <li>Helped prepare the venue, coordinate logistics, and resolve issues on site.</li>
                </ul>
              </article>
              <article>
                <p className="mono">December 2026</p>
                <h3>Student Speaker</h3>
                <strong>Computer Engineering Outreach Program</strong>
                <ul>
                  <li>Spoke to 150+ high school students about computer engineering, study paths, and career opportunities.</li>
                  <li>Explained technical concepts in clear, engaging language for a high school audience.</li>
                </ul>
              </article>
              <article>
                <p className="mono">December 2026</p>
                <h3>Network Setup Staff</h3>
                <strong>University Training Workshop</strong>
                <ul>
                  <li>Configured routers and wireless access points for hands-on networking exercises.</li>
                </ul>
              </article>
            </div>
          </div>
        </section>
        <section className="section-head" id="certificate">
          <p className="mono">FUTURESKILL</p>
          <h2>Certificates</h2>
          <div className="credentials">
            {[
              {id:"html", date:"8 November 2025", title:"Building Web Pages with HTML",
                description:"I learned how to use HTML elements to organize headings, paragraphs, links, and images into a web page."},
              {id:"css", date:"15 November 2025", title:"Styling Web Pages with CSS",
                description:"I learned how to use CSS to arrange page elements and control spacing, typography, and color."},
            ].map(({id,date,title,description}) => (
              <article key={id}>
                <img src={`/certificates/${id}.jpg`} width="1080" height="764" loading="lazy"
                  alt={`Aniwat Yakham’s FutureSkill certificate of completion for ${id.toUpperCase()}`} />
                <p className="mono">{date}</p>
                <h3>{title}</h3>
                <p>{description}</p>
                <a href={`/certificates/${id}.pdf`} target="_blank" rel="noopener"
                  aria-label={`View certificate for ${id.toUpperCase()} (PDF, opens in a new tab)`}>
                  View certificate <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
        </section>
        <section className="detail" id="resume">
          <figure className="resume-photo">
            <img src="/images/aniwat.webp" alt="Aniwat Yakham in a navy engineering workshop shirt" width="627" height="855" loading="lazy"/>
            <figcaption>Aniwat Yakham</figcaption>
          </figure>
          <div><p className="mono">RESUME</p><h2>Developer resume</h2><p>Frontend &amp; Full-Stack Developer</p></div>
          <div className="resume-actions">
            <a href="/Aniwat-Yakham-Resume.pdf" download>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>
              </svg>
              Download Resume
            </a>
            <a href="/Aniwat-Yakham-Resume.pdf" target="_blank" rel="noopener">View PDF ↗</a>
          </div>
        </section>
        <section className="closing" id="contact">
          <div>
            <p className="mono">CONTACT</p>
            <h2>Let’s connect</h2>
            <p>Available for a frontend internship<br />1 May 2027 – 1 November 2027</p>
          </div>
          <div className="contact-links">
            <a href="tel:+66987294984"><small>Phone</small>098 729 4984</a>
            <a href="mailto:anwat251987@gmail.com"><small>Personal email</small>anwat251987@gmail.com</a>
            <a href="mailto:67200305@kmitl.ac.th"><small>University email</small>67200305@kmitl.ac.th</a>
          </div>
          <div className="social-links">
            <a target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/aniwat-yakham">LinkedIn ↗</a>
            <a target="_blank" rel="noopener noreferrer" href="https://github.com/MIDTION">GitHub ↗</a>
            <a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/aniwat_yakham/">Instagram ↗</a>
            <a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/aniwat.yakham.2025">Facebook ↗</a>
          </div>
        </section>
      </main>
      <footer className="shell">
        Aniwat Yakham <span>Frontend &amp; Full-Stack</span>
      </footer>
    </div>
  );
}
