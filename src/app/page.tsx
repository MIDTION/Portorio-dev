import SignalPath from "../components/signal/SignalPath";
import FieldNotes from "../components/sections/FieldNotes";
import "../styles/pages.css";

export default function Home() {
  return (
    <main className="folio">
      <section id="home" className="pf-hero" aria-labelledby="hero-title">
        <div className="pf-hero-copy">
          <p className="pf-kicker">
            <span className="pf-pulse" aria-hidden="true" /> Engineering
            portfolio
          </p>
          <h1 id="hero-title">
            MIDTION
            <span className="pf-dot" aria-hidden="true">
              .
            </span>
          </h1>
          <p className="pf-hero-lead">
            Building applications.
            <br />
            Learning to ship them.
          </p>
          <p className="pf-intro">
            Computer engineering student seeking a Full-Stack Developer or
            DevOps Engineer internship.
          </p>
          <div className="pf-actions">
            <a className="pf-button" href="#projects">
              View Projects <span aria-hidden="true">↘</span>
            </a>
            <a className="pf-textlink" href="https://github.com/MIDTION">
              GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="pf-signal">
          <SignalPath />
        </div>
      </section>
      <FieldNotes />
    </main>
  );
}
