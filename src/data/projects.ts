export interface Project {
  slug: string;
  title: string;
  discipline: string;
  summary: string;
  role: string;
  stack: string[];
  status: string;
  problem: string;
  scope: string;
  flow: string[];
  tradeoff: string;
  source: string;
  sourceLabel: string;
  motif: "store" | "layout";
}

export const projects: Project[] = [
  {
    slug: "storefront-lab",
    title: "Storefront lab",
    discipline: "Full-Stack lab · UI contribution",
    summary:
      "What happens between choosing a game and finding it in your inventory? A checkout prototype for a team commerce lab.",
    role: "Storefront and inventory UI contributor",
    stack: ["Next.js", "TypeScript", "React"],
    status: "Team coursework",
    motif: "store",
    problem:
      "Selecting an item and owning it are different states. A shopper needs to know which item they selected, whether checkout is still processing, and where to find it afterward.",
    scope:
      "My contribution included the product cards, checkout dialog, and inventory components. This traces my prototype revision, not the later team implementation. The checkout used mock credit and browser storage, not a payment processor or a live orders API.",
    flow: [
      "Select a product card. The card passes the selected product to its parent.",
      "Confirm in the checkout dialog. It shows a processing state while a timer simulates the request.",
      "The prototype deducts mock credit and writes a new inventory item to browser storage.",
      "The dialog shows success, then sends the shopper to the inventory screen.",
    ],
    tradeoff:
      "Keeping the order in the browser made the interaction testable without a running service. It also meant the browser controlled the balance and purchase history: useful for a classroom prototype, unsuitable as proof of payment.",
    source:
      "https://github.com/MIDTION/E-Commert_LAB6/blob/e4573878c3243df07e947800c47178c93dea9aa8/sso-project-lab/frontend-next/src/components/store/ProductCard.tsx",
    sourceLabel: "Inspect the product-card source",
  },
  {
    slug: "responsive-reading-layout",
    title: "Responsive reading layout",
    discipline: "Frontend study",
    summary:
      "One article, three viewport conditions. A small CSS study of how padding and column width change the reading experience.",
    role: "HTML and CSS author",
    stack: ["HTML", "CSS", "Media queries"],
    status: "Layout experiment",
    motif: "layout",
    problem:
      "An article can fit on screen without being comfortable to read. This exercise takes one block of text and changes the space around it rather than building separate mobile and desktop pages.",
    scope:
      "I wrote a standalone article layout in the Fullstack-Study repository. The browser does all the work with HTML and CSS; there is no JavaScript, server, or database in this exercise.",
    flow: [
      "The browser loads a single article inside a centered flex container.",
      "The base rule gives the article padding. A medium-width media query increases its horizontal padding.",
      "A wide-screen rule caps the column at 40% of the viewport width.",
    ],
    tradeoff:
      "The three rules are easy to inspect, but large fixed padding can squeeze text on intermediate screens. A follow-up would replace that middle rule with a fluid gutter and a maximum line length measured in characters.",
    source:
      "https://github.com/MIDTION/Fullstack-Study/blob/c0ef11e7a68502756f687165e9eac5dea02f7575/Fullstack-code/CSS/responsive.html",
    sourceLabel: "Inspect the original layout",
  },
];

export function findProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
