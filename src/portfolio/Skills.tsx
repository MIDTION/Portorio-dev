import { LogoPit } from "./LogoPit";
import { useRef, useState } from "react";
import {
  siReact, siNextdotjs, siJavascript, siTypescript, siNodedotjs, siTailwindcss, siHtml5,
  siCss, siShadcnui, siSocketdotio, siPython, siFastapi, siGit, siGithub, siMysql,
  siPostgresql, siDocker, siVercel, siLinux, siFigma, siCplusplus, siBlender, siAxios
} from "simple-icons";

type Item = [string, string, {path:string} | string, string?];
const groups:Record<string,Item[]> = {
  Frontend:[
    ["React","Reusable dashboard components and interactive lesson maps.",siReact,"Security Door Lock"],
    ["Next.js","Responsive booking pages and date selection.",siNextdotjs,"Badminton Court Booking"],
    ["TypeScript","Typed components and data for the booking calendar.",siTypescript,"Badminton Court Booking"],
    ["JavaScript","Browser events, state and asynchronous requests.",siJavascript],
    ["Tailwind CSS","Responsive styling for booking screens.",siTailwindcss,"Badminton Court Booking"],
    ["HTML5","Semantic structure, links and form controls.",siHtml5],
    ["CSS","Typography, motion and layout.",siCss],
    ["shadcn/ui","Composable interface controls for the booking flow.",siShadcnui,"Badminton Court Booking"],
    ["CSS Grid Layout","Two-dimensional layouts for cards and content.","▦"],
    ["CSS Flexbox","Alignment and spacing for navigation and controls.","▥"],
    ["Front-End Development","Building interfaces from a design through to API integration.","</>","VocabEng"],
    ["Web Development","Connecting browser interfaces with web services.","WWW"]
  ],
  "Backend & Data":[
    ["Node.js","Server-side JavaScript and development tooling.",siNodedotjs],
    ["Socket.IO","Live RFID activity and connection status.",siSocketdotio,"Security Door Lock"],
    ["REST APIs","Court availability, loading states and request errors.","API","Badminton Court Booking"],
    ["Python","Writing authentication logic for a door access system.",siPython,"Door Authentication System"],
    ["FastAPI","Building a Python authentication API for a project involving seven teams.",siFastapi,"Door Authentication System"],
    ["SQL","Relational queries, joins and filtering.","SQL"],
    ["MySQL","Relational data storage and queries.",siMysql],
    ["PostgreSQL","Relational schemas and structured data.",siPostgresql],
    ["Axios","Fetching available slots from the booking API.",siAxios,"Badminton Court Booking"]
  ],
  "Design & UX":[
    ["Figma","Lesson paths in a 23-frame team prototype.",siFigma,"VocabEng"],
    ["User Experience Design","Designing how students start and resume lessons.","UX","VocabEng"],
    ["Responsive Web Design","Adapting layouts to different screen sizes.","↔"],
    ["Blender","Creating a 3D mascot for English learners.",siBlender,"VocabEng"]
  ],
  "Tools & Delivery":[
    ["Git","Tracking changes and working with branches.",siGit],
    ["GitHub","Team development and deployment workflows.",siGithub,"VocabEng"],
    ["Docker","Containerized development environments.",siDocker],
    ["Vercel","Deploying frontend changes from GitHub.",siVercel,"VocabEng"],
    ["Linux","Command-line tools and operating system fundamentals.",siLinux],
    ["Visual Studio Code","Editing, navigating and debugging code.","VS"],
    ["Software Project Management","Coordinating development tasks across the team.","PM","VocabEng"]
  ],
  "Systems & IoT":[
    ["Network Administration","Network configuration and maintenance.","NET"],
    ["Network Design","Planning connections between devices.","⌘"],
    ["Networking","Communication between hosts and services.","IP"],
    ["Network Security","Access control and network protection.","SEC"],
    ["C++","Programming fundamentals and data structures.",siCplusplus],
    ["Internet of Things","Displaying events from an RFID access system.","IoT","Security Door Lock"]
  ]
};
const all=Object.values(groups).flat();
const core=all.filter(([name])=>["React","Next.js","TypeScript","Tailwind CSS","Socket.IO","REST APIs","Figma","GitHub","Vercel"].includes(name));
const filters={"Core stack":core,...groups,"All skills":all};
function Mark({item:[name,,icon]}:{item:Item}){
  return typeof icon==="string"?<b aria-hidden="true">{icon}</b>:
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><title>{name}</title><path d={icon.path}/></svg>;
}

export function Skills(){
  const [filter,setFilter]=useState("Core stack");
  const [selected,select]=useState<Item>(core[0]);
  const [paused,pause]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const icons=all.filter(item=>typeof item[2]!=="string");
  const rows:Item[]=filters[filter as keyof typeof filters];
  return <section id="skills" className="section-head">
    <div className="ticker">
      <div className="ribbon" aria-hidden="true" data-paused={paused}>
        {[0,1].map(n=><div key={n}>{icons.map(item=><Mark key={item[0]} item={item}/>)}</div>)}
      </div>
      <button onClick={()=>pause(!paused)} aria-label={paused?"Play logos":"Pause logos"}>{paused?"▶":"Ⅱ"}</button>
    </div>
    <p className="mono">TECH STACK</p>
    <h2>Skills &amp; tools</h2>
    <LogoPit />
    <div className="filters" role="group" aria-label="Filter skills">
      {Object.entries(filters).map(([name,list])=><button key={name} onClick={()=>setFilter(name)}
        aria-pressed={name===filter}>{name} <small>{list.length}</small></button>)}
    </div>
    <div className="stack-grid">
      {rows.map(item=><button className="tool" key={item[0]} onClick={()=>{select(item);dialog.current?.showModal()}}>
        <span><Mark item={item}/> <small>Inspect ↗</small></span>
        <strong>{item[0]}</strong>{item[1]}
      </button>)}
    </div>
    <dialog ref={dialog} aria-labelledby="skill-title">
      <button className="dismiss" aria-label="Close" onClick={()=>dialog.current?.close()}>×</button>
      <Mark item={selected}/><h2 id="skill-title">{selected[0]}</h2>
      <p>{selected[1]}</p>
      {selected[3]?<a onClick={()=>dialog.current?.close()} href={"#"+selected[3].split(" ")[0].toLowerCase()}>{selected[3]} ↓</a>:
        <a target="_blank" rel="noopener noreferrer" href="https://www.linkedin.com/in/aniwat-yakham/">View LinkedIn profile ↗</a>}
    </dialog>
  </section>
}
