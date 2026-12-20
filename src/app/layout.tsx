import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/space-grotesk/wght.css";
import "../styles/base.css";
import Header from "../components/layout/Header";
import { themeInit } from "../components/layout/theme-init.mjs";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000"),
  ),
  title: { default: "MIDTION — Full-Stack & DevOps", template: "%s | MIDTION" },
  description:
    "A computer engineering student's field notes on building applications and delivering systems.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <a className="skip" href="#portfolio-content">
          Skip to content
        </a>
        <Header />
        <div id="portfolio-content" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  );
}
