import { useState } from "react";
import { projects, type Project } from "./projects.data";
import { Modal, ProjectGallery } from "./ProjectGallery";

function AuthenticationFlow({ steps }: { steps: string[] }) {
  return <ol className="auth-flow" aria-label="Authentication flow">
    {steps.map(step => <li key={step}>{step}</li>)}
  </ol>;
}

function Stack({ project }: { project: Project }) {
  return <ul className="project-stack" aria-label="Technologies">
    {project.stack.map(name => <li key={name}>{name}</li>)}
  </ul>;
}

function Links({ project, study }: { project: Project; study?: () => void }) {
  return <>
  <div className="project-links">
    {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer">Live Demo ↗</a>}
    <a href={project.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    {project.prototype && <a href={project.prototype} target="_blank" rel="noopener noreferrer">Figma Prototype ↗</a>}
    {study && <button type="button" onClick={study}>View Case Study</button>}
  </div>
  {project.demo && project.demoHint && <p>{project.demoHint}</p>}
  </>;
}

function CaseStudy({ project, close }: {project: Project; close: () => void}) {
  return <Modal label={project.title + " case study"} close={close}>
    <p className="mono">CASE STUDY · {project.status}</p>
    <h2>{project.title}</h2>
    <p>{project.role} · {project.date}</p>
    <h3>Project overview</h3><p>{project.summary}</p>
    <h3>Problem statement</h3><p>{project.problem}</p>
    <h3>My contribution</h3><p>{project.responsibilities}</p>
    <h3>Technologies used</h3><Stack project={project} />
    {project.collaboration && <><h3>Team collaboration</h3><p>{project.collaboration}</p></>}
    {project.flow ? <><h3>Authentication flow</h3><AuthenticationFlow steps={project.flow} /></> :
    <><h3>Key features</h3>
    <ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></>}
    <h3>Technical challenge</h3><p>{project.challenge}</p>
    <h3>Solution</h3><p>{project.solution}</p>
    {project.shots.length > 0 && <ProjectGallery project={project} />}
    <h3>What I learned</h3><p>{project.lesson}</p>
    <h3>Project links</h3><Links project={project} />
  </Modal>;
}

export function Projects() {
  const [study, setStudy] = useState<Project | null>(null);
  return (
    <section id="projects">
      <div className="section-head">
        <p className="mono">PORTFOLIO</p>
        <h2>Selected projects</h2>
      </div>
      <div className="project-grid">
        {projects.map((project, index) => (
          <article key={project.id} id={project.id} className="project panel" aria-labelledby={project.id + "-title"}>
            {project.flow && <AuthenticationFlow steps={project.flow} />}
            {project.shots.length > 0 && <ProjectGallery project={project} />}
            <div className="project-body">
              <p className="mono">0{index + 1} / {project.date} · {project.status}</p>
              <h3 id={project.id + "-title"}>{project.title}</h3>
              <p className="project-role">{project.role}</p>
              <p>{project.summary}</p>
              <Stack project={project} />
              <Links project={project} study={() => setStudy(project)} />
            </div>
          </article>
        ))}
      </div>
      {study && <CaseStudy project={study} close={() => setStudy(null)} />}
    </section>
  );
}

