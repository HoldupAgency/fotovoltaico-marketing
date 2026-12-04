import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

for (const locale of ["it", "en"]) {
  const mainPath = path.join(root, "locales", `${locale}.json`);
  const partialPath = path.join(root, "locales", "partials", `cookies-${locale}.json`);
  const main = JSON.parse(fs.readFileSync(mainPath, "utf8"));
  const cookies = JSON.parse(fs.readFileSync(partialPath, "utf8"));
  main.cookies = cookies;
  fs.writeFileSync(mainPath, `${JSON.stringify(main, null, 2)}\n`);
  console.log(`merged cookies into ${locale}.json`);
}
