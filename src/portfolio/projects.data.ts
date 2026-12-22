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
  collaboration?: string;
  flow?: string[];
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
    role: "Frontend Developer",
    date: "July – October 2026",
    status: "Completed",
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    summary: "Players can check court availability on a bilingual calendar, choose an open time slot and check in with a QR code.",
    problem: "Players need to know which courts are available on a given day before they make a booking.",
    responsibilities: "I built the bilingual calendar and QR check-in for our four-person team. As part of the Database Systems course, each team member independently designed and built a database for the project. I used PostgreSQL for my assignment, while the team application used MySQL. Our backend developer handled the team application’s database connection.",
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
    id: "door",
    title: "Door Authentication System",
    role: "API Developer",
    date: "October 2026",
    status: "Completed",
    stack: ["Python", "FastAPI", "RADIUS", "JWT"],
    summary: "Developed an authentication API for a laboratory access control system built by seven student teams. The API verifies user credentials through RADIUS and issues a JWT after successful authentication.",
    problem: "In our Information and Computer Security course, each team built a different part of the lab access system. The web application needed a way to verify a user’s identity.",
    responsibilities: "I wrote the login API in Python with FastAPI and connected the RADIUS verification result to token issuance.",
    collaboration: "I handed the API over to teammates who handled the server and coordinated with the RADIUS team. All seven teams combined their work into one system.",
    features: [],
    flow: ["Web app sends credentials", "FastAPI requests verification", "RADIUS returns the result", "On success, FastAPI issues a JWT", "Web app receives the token"],
    challenge: "The API had to distinguish a successful login from rejected credentials or an unavailable verification service.",
    solution: "The login route returns a token only after verification succeeds. A rejection or timeout leaves the user signed out.",
    lesson: "I learned to define both success and failure responses so teammates could integrate the API with their parts of the system.",
    github: "https://github.com/Kanaphat4539/Door-Authentication-System",
    shots: [],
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
    features: ["Implemented features — sign in without credentials, choose a lesson and track unit progress using sample data.", "Prototype — the original listening question layout from our 23-frame design.", "Planned features — lessons on Past simple and Short talks."],
    challenge: "The learning path needs to show completed lessons and make unfinished work easy to find.",
    solution: "I translated our Figma flow into a React map that highlights the recommended lesson and separates available lessons from planned ones.",
    lesson: "Designing the journey across screens makes it easier to identify which progress states the frontend needs to represent.",
    github: "https://github.com/MIDTION/Software_Studio-VocabEng",
    demoHint: "Select “Demo Login” on the sign-in page to explore the application.",
    demo: "https://vocabeng-eight.vercel.app/",
    prototype: "https://www.figma.com/proto/hfe279wzdWK4DYPeFSupbs/VocabEng?node-id=2-2",
    shots: [
      shot("vocabeng/home", 1280, 880, "VocabEng sign-in page with a sample login option", "Live Website"),
      shot("vocabeng/map", 1280, 880, "Campus life lesson map with Present simple selected and unit progress", "Interactive Lesson Map"),
      shot("vocabeng/listening", 1280, 880, "Figma prototype of a listening question with audio controls", "Figma Prototype"),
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
