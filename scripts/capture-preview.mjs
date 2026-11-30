import { chromium } from "playwright";

const url = "https://nixex7.github.io/mdl-live-widget/";
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    colorScheme: "dark"
  });

  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector("#mdl_widget_DvJQ2p .mdlw-item-DvJQ2p", {
    state: "visible",
    timeout: 120000
  });

  // Keep the existing widget design, but widen its frame for a social preview.
  await page.addStyleTag({
    content: `
      html, body { width: 1200px !important; min-height: 630px !important; }
      body { padding: 14px !important; background: #273A38 !important; }
      .shell { width: 1172px !important; max-width: 1172px !important; margin: 0 auto !important; }
      .mdlw-item-DvJQ2p:nth-of-type(n+4) { display: none !important; }
    `
  });

  await page.waitForTimeout(1500);
  await page.screenshot({
    path: "preview.png",
    type: "png",
    clip: { x: 0, y: 0, width: 1200, height: 630 }
  });
  console.log("Created preview.png from the live MyDramaList widget.");
} finally {
  await browser.close();
}
