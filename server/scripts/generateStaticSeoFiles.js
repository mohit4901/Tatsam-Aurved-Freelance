import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  generateMerchantFeedXml,
  generateRobotsTxt,
  generateSitemapXml,
} from "../services/seoService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../../client/public");

async function main() {
  const [robots, sitemap, feed] = await Promise.all([
    Promise.resolve(generateRobotsTxt()),
    generateSitemapXml(),
    generateMerchantFeedXml(),
  ]);

  fs.mkdirSync(path.join(publicDir, "feeds"), { recursive: true });
  fs.writeFileSync(path.join(publicDir, "robots.txt"), robots, "utf8");
  fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemap, "utf8");
  fs.writeFileSync(path.join(publicDir, "feeds/google-merchant-center.xml"), feed, "utf8");
  console.log("Generated static robots.txt, sitemap.xml, and feeds/google-merchant-center.xml in client/public/");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
