import { chromium } from "playwright";
import fs from "node:fs/promises";

const source = "https://mydramalist.com/list/LlPBqrML";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36" });
  await page.goto(source, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(3500);
  const result = await page.evaluate(() => {
    const clean = value => (value || "").replace(/\\s+/g, " ").trim();
    const found = [];
    const seen = new Set();
    const images = [...document.images];
    for (const img of images) {
      const image = img.currentSrc || img.src || img.getAttribute("data-src") || "";
      if (!image || !/(mydramalist|mydramalist\.com|mdlcdn)/i.test(image) && !/\.(jpg|jpeg|png|webp)(\?|$)/i.test(image)) continue;
      let node = img;
      let anchor = img.closest("a[href]");
      let title = clean(img.alt);
      for (let depth = 0; depth < 6 && node; depth++, node = node.parentElement) {
        if (!anchor && node.querySelector) anchor = node.querySelector("a[href]");
        const text = clean(node.innerText);
        if ((!title || title.length < 2) && text && text.length < 180) title = text;
        if (title && title.length > 120) title = title.slice(0,120);
        if (title && anchor) break;
      }
      const href = anchor?.href || "";
      if (!title || !href || !/^https?:\/\/(www\.)?mydramalist\.com\//i.test(href)) continue;
      if (/\/list\//i.test(href) || /^(home|mydramalist)$/i.test(title)) continue;
      const key = href.split("?")[0];
      if (seen.has(key)) continue;
      seen.add(key);
      found.push({ title, url: key, image });
    }
    return found.slice(0,10);
  });
  if (result.length === 0) {
    const title = await page.title();
    throw new Error("No se pudieron extraer títulos de la lista pública. Página: " + title + ". Puede que MyDramaList haya cambiado su estructura o bloqueado el acceso.");
  }
  await fs.mkdir("favorites", { recursive: true });
  await fs.writeFile("favorites/data.json", JSON.stringify({
    source, updated: new Date().toISOString().replace("T"," ").slice(0,16) + " UTC",
    items: result
  }, null, 2) + "\n");
  console.log("Saved " + result.length + " favorite titles.");
} finally {
  await browser.close();
}
