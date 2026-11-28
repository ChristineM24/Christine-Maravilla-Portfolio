import { readFile, writeFile, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const root = new URL("./", import.meta.url);
const sections = ["hero", "about", "projects", "experience", "skills", "contact"];

async function readSection(name) {
  const file = new URL(`sections/${name}.html`, root);
  return (await readFile(file, "utf8")).trim();
}

const navbar = await readSection("navbar");
const footer = await readSection("footer");
const content = await Promise.all(sections.map(readSection));
content.splice(sections.indexOf("about"), 0, "<!-- Add the About section here. -->");

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Christine Joy D. Maravilla | Portfolio</title>
  <link rel="stylesheet" href="styles.css">
  <script src="main.js" defer></script>
</head>
<body id="home">
${navbar}
<main>
${content.join("\n\n")}
</main>
${footer}
</body>
</html>
`;

const temporary = new URL(`index-${randomUUID()}.tmp`, root);
try {
  await writeFile(temporary, page);
  await rename(temporary, new URL("index.html", root));
} finally {
  await rm(temporary, { force: true });
}
