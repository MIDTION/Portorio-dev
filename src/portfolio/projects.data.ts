export type Screenshot = {
  src: string;
  preview: string;
  thumb: string;
  width: number;
  height: number;
  alt: string;
  label: string;
};

export type Project = {
  id: string;
  title: string;
  role: string;
  date: string;
  status: "Completed" | "In Progress";
  stack: string[];
  summary: string;
  problem: string;
  responsibilities: string;
  features: string[];
  challenge: string;
  solution: string;
  lesson: string;
  github: string;
  prototype?: string;
  demo?: string;
  demoHint?: string;
  shots: Screenshot[];
};

function shot(path: string, width: number, height: number, alt: string, label = "Interface"): Screenshot {
  const base = "/projects/" + path;
  return {
    src: base + ".webp",
    preview: base + (width > 740 ? "-preview" : "") + ".webp",
    thumb: base + "-thumb.webp",
    width, height, alt, label,
  };
}

const entries: Project[] = [
  {
    id: "badminton",
    title: "Badminton Court Booking System",
    role: "Frontend Developer | Database Design (Coursework)",
    date: "July – October 2026",
    status: "Completed",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL (coursework)"],
    summary: "Players can check court availability on a bilingual calendar, choose an open time slot and check in with a QR code.",
    problem: "Players need to know which courts are available on a given day before they make a booking.",
    responsibilities: "I built the bilingual calendar and QR check-in. Each of us on the four-person team designed and implemented a separate PostgreSQL database for our Database Systems course. Our backend teammate managed the team’s MySQL database.",
    features: ["Thai and English date formats", "Availability by date with booked slots disabled", "QR code check-in"],
    challenge: "An empty list of times could mean that all courts are booked or that the request failed.",
    solution: "I fetched availability from the REST API when the date changed, disabled booked times and displayed separate loading and error messages.",
    lesson: "Availability and request status answer different questions. Showing both helps players decide whether to retry or pick another time.",
    github: "https://github.com/Kanaphat4539/Book-a-Badminton_Court",
    shots: [
      shot("badminton/calendar", 1000, 762, "Thai booking calendar with 16 October selected"),
      shot("badminton/booking", 700, 762, "Court availability by hour with unavailable slots crossed out"),
      shot("badminton/qr-checkin", 1210, 805, "QR check-in screen requesting camera access"),
    ],
  },
  {
    id: "security",
    title: "Security Door Lock",
    role: "Frontend Developer",
    date: "July – August 2026",
    status: "Completed",
    stack: ["Next.js", "TypeScript", "Socket.IO"],
    summary: "A real-time dashboard for monitoring RFID door activity, reviewing the latest 50 access events and checking the live connection.",
    problem: "Staff need to distinguish a quiet entrance from a disconnected activity feed.",
    responsibilities: "I built a reusable React component for entry counts, denied attempts, users and active cards and connected the access log to Socket.IO.",
    features: ["Live RFID access logs with up to 50 recent events", "Entry, denied attempt, user and active card statistics", "Connection status indicator"],
    challenge: "An unchanged log can look normal even when the live connection has dropped.",
    solution: "I displayed the connection status alongside the live updates and used the same component for four dashboard metrics.",
    lesson: "A real-time interface needs to communicate the health of its data source as clearly as the data itself.",
    github: "https://github.com/Kanaphat4539/Security_Door_Lock",
    shots: [
      shot("security-door/dashboard", 1861, 969, "Security Door Lock dashboard showing the offline camera and summary cards"),
      shot("security-door/statistics", 799, 224, "Door controls, security metrics, device status and alert panels"),
    ],
  },
  {
    id: "vocabeng",
    title: "VocabEng",
    role: "Frontend Developer & Project Lead",
    date: "December 2026 – Present",
    status: "In Progress",
    stack: ["Next.js", "React", "TypeScript", "Figma", "Blender", "Vercel"],
    summary: "I lead a two-person team building an English exam prep app. Try the live demo to explore the Campus life lesson map and start a grammar exercise.",
    problem: "Students preparing for their English exit exam need a clear next step when they return to practice.",
    responsibilities: "I built the lesson map so students can start or resume lessons, designed a 23-frame Figma prototype and created a 3D mascot in Blender. I coordinate tasks and manage deployments through GitHub and Vercel.",
    features: ["Live demo — sign in without credentials, choose a lesson and track unit progress using sample data.", "Figma prototype — the original listening question layout from our 23-frame design.", "Planned lessons — Past simple and Short talks."],
    challenge: "The learning path needs to show completed lessons and make unfinished work easy to find.",
    solution: "I translated our Figma flow into a React map that highlights the recommended lesson and separates available lessons from planned ones.",
    lesson: "Designing the journey across screens makes it easier to identify which progress states the frontend needs to represent.",
    github: "https://github.com/MIDTION/Software_Studio-VocabEng",
    demoHint: "Select “Demo Login” on the sign-in page to explore the application.",
    demo: "https://vocabeng-eight.vercel.app/",
    prototype: "https://www.figma.com/proto/hfe279wzdWK4DYPeFSupbs/VocabEng?node-id=2-2",
    shots: [
      shot("vocabeng/home", 1280, 880, "VocabEng sign-in page with a sample login option", "Live website"),
      shot("vocabeng/map", 1280, 880, "Campus life lesson map with Present simple selected and unit progress", "Live lesson map"),
      shot("vocabeng/listening", 1280, 880, "Figma prototype of a listening question with audio controls", "Figma design"),
    ],
  },
];


// Only reference screenshots for which Vite can serve all three variants.
declare const __PROJECT_IMAGES__: string[];
const files = new Set(__PROJECT_IMAGES__);
export const projects = entries.map(project => ({
  ...project,
  shots: project.shots.filter(shot =>
    [shot.src, shot.preview, shot.thumb].every(path => files.has(path))),
}));
