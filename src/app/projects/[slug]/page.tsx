import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findProject, projects } from "../../../data/projects";
import ProjectPrint from "../../../components/sections/ProjectPrint";
import "../../../styles/pages.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} | MIDTION`,
      description: project.summary,
    },
  };
}
export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const p = findProject(slug);
  if (!p) notFound();
  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  return (
    <main className="folio pf-case">
      <Link className="pf-textlink" href="/#projects">
        ← Back to projects
      </Link>
      <header className="pf-casehead">
        <p className="pf-kicker">
          Engineering case study / {String(i + 1).padStart(2, "0")}
        </p>
        <h1>{p.title}</h1>
        <p>{p.summary}</p>
      </header>
      <ProjectPrint motif={p.motif} index={i + 1} />
      <dl className="pf-facts">
        <div>
          <dt>Role</dt>
          <dd>{p.role}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{p.stack.join(" / ")}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{p.status}</dd>
        </div>
      </dl>
      <div className="pf-story">
        {[
          ["The problem", p.problem],
          ["My contribution", p.scope],
        ].map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        <section>
          <h2>How it works</h2>
          <ol>
            {p.flow.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>The trade-off</h2>
          <p>{p.tradeoff}</p>
        </section>
        <section>
          <h2>Public evidence</h2>
          <a className="pf-textlink" href={p.source}>
            {p.sourceLabel} ↗
          </a>
        </section>
      </div>
      <nav className="pf-casenav" aria-label="More projects">
        <Link className="pf-textlink" href="/#projects">
          ← All projects
        </Link>
        <Link className="pf-textlink" href={`/projects/${next.slug}`}>
          {next.title} →
        </Link>
      </nav>
    </main>
  );
}
