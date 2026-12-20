import Link from "next/link";
import "../styles/pages.css";
export default function NotFound() {
  return (
    <main className="folio pf-missing">
      <p className="pf-kicker">404 / Page not found</p>
      <h1>Nothing at this address.</h1>
      <p>The project may have moved, or the link may be incomplete.</p>
      <Link className="pf-button" href="/#projects">
        Back to projects →
      </Link>
    </main>
  );
}
