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
      .shell { width: 1172px !important; max-width: 1172px !important; margin: 0 auto !important; padding: 25px 30px !important; border-radius: 20px !important; }
      h1 { font-size: 29px !important; }
      .sub { font-size: 13px !important; }
      .live { font-size: 13px !important; padding: 9px 13px !important; }
      .mdlw-container-DvJQ2p { font-size: 18px !important; }
      .mdlw-item-DvJQ2p { padding: 17px 0 !important; }
      .mdlw-cover-DvJQ2p { width: 130px !important; height: 180px !important; margin-right: 19px !important; border-radius: 9px !important; }
      .mdlw-content-DvJQ2p { margin-left: 149px !important; min-height: 180px !important; }
      .mdlw-title-DvJQ2p { font-size: 21px !important; line-height: 1.35 !important; }
      .mdlw-title-DvJQ2p .mdlw-ep-seen { font-size: 16px !important; }
      .mdlw-rating-DvJQ2p { font-size: 17px !important; }
      .mdlw-star-DvJQ2p { transform: scale(1.15); transform-origin: left center; }
      .mdlw-time-DvJQ2p { font-size: 14px !important; margin-top: 10px !important; }
      .foot { font-size: 13px !important; margin-top: 15px !important; }
      .mdlw-item-DvJQ2p:nth-of-type(n+3) { display: none !important; }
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
