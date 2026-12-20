"use client";
import { useEffect, useRef, useState } from "react";
import { themeKey } from "./theme-init.mjs";
const sections = ["Projects", "Skills", "About", "Contact"];
export default function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    setDark(root.dataset.theme === "dark");
    const media = matchMedia("(prefers-color-scheme: light)");
    const sync = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(themeKey);
      } catch {}
      const next =
        saved === "dark" || saved === "light"
          ? saved
          : media.matches
            ? "light"
            : "dark";
      root.dataset.theme = next;
      setDark(next === "dark");
    };
    media.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  function toggle() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setDark(next === "dark");
    try {
      localStorage.setItem(themeKey, next);
    } catch {}
  }
  return (
    <header className="mast">
      <div className="mast-inner">
        <a className="signature" href="/#home" aria-label="MIDTION home">
          <svg width="29" height="28" viewBox="0 0 32 28" aria-hidden="true">
            <path
              d="M2 23V7l8 9 6-11 6 11 8-9v16"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinejoin="bevel"
            />
          </svg>
          MIDTION<span>/</span>
        </a>
        <nav
          id="portfolio-menu"
          className="mast-nav"
          data-open={open}
          aria-label="Main navigation"
        >
          {sections.map((s) => (
            <a
              key={s}
              href={"/#" + s.toLowerCase()}
              onClick={() => setOpen(false)}
            >
              {s}
            </a>
          ))}
        </nav>
        <button
          className="theme-control"
          type="button"
          aria-label="Dark mode"
          aria-pressed={dark}
          onClick={toggle}
        >
          <span aria-hidden="true" className="theme-disc" />
          <span>{dark ? "Dark" : "Light"}</span>
        </button>
        <button
          type="button"
          ref={menu}
          className="nav-control"
          aria-expanded={open}
          aria-controls="portfolio-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
