import { pathToFileURL } from "node:url";
export function projectPath(html) {
  const match = html.match(
    /<a\b[^>]*?\shref=["'](\/projects\/[a-z0-9-]+\/?)["']/i,
  );
  if (!match) throw new Error("Home has no case-study link");
  return match[1];
}
async function page(origin, path, status) {
  const res = await fetch(new URL(path, origin), {
    signal: AbortSignal.timeout(20000),
    redirect: "error",
  });
  if (
    res.status !== status ||
    !res.headers.get("content-type")?.includes("text/html")
  )
    throw new Error(`${path}: expected HTML ${status}, received ${res.status}`);
  console.log(`${res.status} ${path}`);
  return res.text();
}
export async function smoke(base) {
  const origin = new URL(base).origin;
  const home = await page(origin, "/", 200);
  for (const id of ["home", "projects", "skills", "about", "contact"])
    if (!home.includes(`id="${id}"`)) throw new Error(`Missing #${id}`);
  const detail = await page(origin, projectPath(home), 200);
  if (!detail.includes("/#projects"))
    throw new Error("Case study has no return link");
  await page(origin, "/projects/no-such-smoke-case", 404);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await smoke(process.argv[2] || "http://127.0.0.1:3000");
