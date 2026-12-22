import { LogoPit } from "./LogoPit";
import { useRef, useState } from "react";
import { siHtml5, siCss, siJavascript, siTypescript, siPython, siReact, siNextdotjs, siTailwindcss, siNodedotjs, siFastapi, siPostgresql, siMysql, siGit, siDocker, siFigma, siVercel } from "simple-icons";

type Item = [string, string, {path:string} | string, string?];
const groups:Record<string,Item[]> = {
  "Languages":[
    ["JavaScript","Browser events, state and asynchronous requests.",siJavascript],
    ["TypeScript","Typed components and data for the booking calendar.",siTypescript,"Badminton Court Booking System"],
    ["Python","Writing authentication logic for a door access system.",siPython,"Door Authentication System"],
    ["SQL","Relational queries, joins and filtering.","SQL"],
  ],
  "Frontend":[
    ["HTML","Structured web pages using semantic HTML, forms and accessible interface elements.",siHtml5],
    ["CSS","Styled responsive layouts, typography and interactive interface elements.",siCss],
    ["React","Reusable dashboard components and interactive lesson maps.",siReact,"Security Door Lock"],
    ["Next.js","Responsive booking pages and date selection.",siNextdotjs,"Badminton Court Booking System"],
    ["Tailwind CSS","Responsive styling for booking screens.",siTailwindcss,"Badminton Court Booking System"],
  ],
  "Backend & Databases":[
    ["Node.js","Server-side JavaScript and development tooling.",siNodedotjs],
    ["FastAPI","Building a Python authentication API for a project involving seven teams.",siFastapi,"Door Authentication System"],
    ["REST APIs","Court availability, loading states and request errors.","API","Badminton Court Booking System"],
    ["PostgreSQL","Designed and built an individual database for Database Systems coursework.",siPostgresql],
    ["MySQL","Relational data storage and queries.",siMysql],
  ],
  "Tools":[
    ["Git","Tracking changes and working with branches.",siGit],
    ["Docker","Containerized development environments.",siDocker],
    ["Figma","Lesson paths in a 23-frame team prototype.",siFigma,"VocabEng"],
    ["Vercel","Deploying frontend changes from GitHub.",siVercel,"VocabEng"],
  ],
};
const all=Object.values(groups).flat();
const core=["React","Next.js","TypeScript","FastAPI"].map(name=>all.find(item=>item[0]===name)!);
const filters:Record<string,Item[]>={"Core Skills":core,...groups,"All skills":all};
function Mark({item:[name,,icon]}:{item:Item}){
  return typeof icon==="string"?<b aria-hidden="true">{icon}</b>:
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><title>{name}</title><path d={icon.path}/></svg>;
}

export function Skills(){
  const [filter,setFilter]=useState("Core Skills");
  const [selected,select]=useState<Item>(core[0]);
  const [paused,pause]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const icons=all.filter(item=>typeof item[2]!=="string");
  const rows:Item[]=filters[filter];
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
