import Link from "next/link";
import Image from "next/image";
import { projects } from "../../data/projects";
import ProjectPrint from "./ProjectPrint";

export default function FieldNotes() {
  return (
    <>
      <section
        className="pf-section"
        id="projects"
        aria-labelledby="projects-title"
      >
        <div className="pf-sectionhead">
          <div>
            <p className="pf-kicker">Project index</p>
            <h2 id="projects-title">Selected work</h2>
          </div>
          <span className="pf-count">
            {String(projects.length).padStart(2, "0")} case studies
          </span>
        </div>
        <div className="pf-projects">
          {projects.map((p, i) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              className="pf-project"
            >
              <ProjectPrint motif={p.motif} index={i + 1} />
              <div className="pf-cardbody">
                <p className="pf-kicker">{p.discipline}</p>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <div className="pf-role">Role: {p.role}</div>
                <span className="pf-cardlink">
                  Read case study <span aria-hidden="true">↗</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="pf-section pf-split" id="skills">
        <div>
          <p className="pf-kicker">Engineering toolkit</p>
          <h2>Skills</h2>
        </div>
        <dl className="pf-skills">
          <div>
            <dt>Frontend</dt>
            <dd>
              React and TypeScript in the{" "}
              <Link href="/projects/storefront-lab">storefront lab</Link>; CSS
              media queries in the{" "}
              <Link href="/projects/responsive-reading-layout">
                reading layout
              </Link>
              .
            </dd>
          </div>
          <div>
            <dt>Backend &amp; Data</dt>
            <dd>
              Practicing the move from browser-local state to API-backed
              persistence.
            </dd>
          </div>
          <div>
            <dt>DevOps &amp; Delivery</dt>
            <dd>
              Learning how builds, preview environments, and smoke tests fit
              together before a release.
            </dd>
          </div>
          <div>
            <dt>Tools</dt>
            <dd>
              Git and GitHub for tracking changes and reviewing contributions to
              shared coursework.
            </dd>
          </div>
        </dl>
      </section>
      <section className="pf-section pf-split" id="about">
        <div>
          <p className="pf-kicker">Behind the work</p>
          <h2>About</h2>
          <Image
            src="/images/midtion.webp"
            alt="MIDTION giving a thumbs-up"
            width={627}
            height={855}
            sizes="(max-width: 680px) 160px, 210px"
            style={{
              width: "min(100%, clamp(160px, 20vw, 210px))",
              height: "auto",
              marginTop: "1.25rem",
              borderRadius: "12px",
              border: "1px solid var(--line)",
            }}
          />
        </div>
        <div className="pf-bio">
          <p>
            I study computer engineering. I like starting with a question I can
            trace: when someone clicks a button, what changes, and where does
            that change live?
          </p>
          <p>
            My next step is an internship where I can build features with a team
            and learn how those features get tested and delivered.
          </p>
          <h3
            id="certificates"
            style={{ marginTop: "2rem", marginBottom: "0.5rem" }}
          >
            Course certificates
          </h3>
          <ul aria-labelledby="certificates" className="grid gap-3">
            <li>
              <a className="pf-textlink" href="/certificates/html.pdf">
                <span lang="th">เริ่มต้นสร้างและแสดงเนื้อหาของเว็บไซต์ด้วย HTML</span>{" "}
                (PDF)
              </a>
              <br />
              <time dateTime="2025-11-08">8 November 2025</time>
            </li>
            <li>
              <a className="pf-textlink" href="/certificates/css.pdf">
                <span lang="th">ปรับแต่งและจัดวางสไตล์ของเว็บไซต์ด้วย CSS</span> (PDF)
              </a>
              <br />
              <time dateTime="2025-11-15">15 November 2025</time>
            </li>
          </ul>
        </div>
      </section>
      <section className="pf-section pf-split pf-contact" id="contact">
        <div>
          <p className="pf-kicker">Get in touch</p>
          <h2>Contact</h2>
        </div>
        <div>
          <p>
            Have a question about a project? Leave a public note in the
            portfolio repository. Please keep personal details out of issues.
          </p>
          <div className="pf-actions">
            <a
              className="pf-button"
              href="https://github.com/MIDTION/Portorio-dev/issues"
            >
              Ask on GitHub <span aria-hidden="true">↗</span>
            </a>
            <a className="pf-textlink" href="https://github.com/MIDTION">
              GitHub profile <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
