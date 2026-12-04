import { chromium } from "playwright";

const url = "https://nixex7.github.io/mdl-live-widget/";
const falKey = process.env.FAL_KEY;

async function upscaleImage(imageUrl) {
  const submit = await fetch("https://queue.fal.run/fal-ai/seedvr/upscale/image", {
    method: "POST",
    headers: {
      "Authorization": `Key ${falKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      image_url: imageUrl,
      upscale_mode: "factor",
      upscale_factor: 2,
      enable_safety_checker: true,
      noise_scale: 0.1,
      output_format: "jpg"
    })
  });

  if (!submit.ok) {
    throw new Error(`fal submission failed (${submit.status}): ${await submit.text()}`);
  }

  const job = await submit.json();
  if (!job.status_url || !job.response_url) {
    throw new Error("fal did not return the expected job URLs.");
  }

  const deadline = Date.now() + 110000;
  while (Date.now() < deadline) {
    const statusResponse = await fetch(job.status_url, {
      headers: { "Authorization": `Key ${falKey}` }
    });
    if (!statusResponse.ok) {
      throw new Error(`fal status check failed (${statusResponse.status}).`);
    }
    const status = await statusResponse.json();

    if (status.status === "COMPLETED") {
      const resultResponse = await fetch(job.response_url, {
        headers: { "Authorization": `Key ${falKey}` }
      });
      if (!resultResponse.ok) {
        throw new Error(`fal result fetch failed (${resultResponse.status}).`);
      }
      const result = await resultResponse.json();
      const output = result.images?.[0]?.url;
      if (!output) throw new Error("fal completed without returning an image URL.");
      return output;
    }
    if (status.status === "FAILED") {
      throw new Error("fal image upscaling job failed.");
    }
    await new Promise(resolve => setTimeout(resolve, 2500));
  }
  throw new Error("fal image upscaling timed out.");
}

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

  if (falKey) {
    const posterUrls = (await page.locator("#mdl_widget_DvJQ2p .mdlw-cover-DvJQ2p img").evaluateAll(
      imgs => [...new Set(imgs.map(img => img.currentSrc || img.src).filter(Boolean))]
    )).slice(0, 2);
    for (const originalUrl of posterUrls) {
      try {
        const enhancedUrl = await upscaleImage(originalUrl);
        await page.locator("#mdl_widget_DvJQ2p .mdlw-cover-DvJQ2p img").evaluateAll((imgs, data) => {
          for (const img of imgs) {
            if ((img.currentSrc || img.src) === data.originalUrl || img.src === data.originalUrl) {
              img.src = data.enhancedUrl;
            }
          }
        }, { originalUrl, enhancedUrl });
        console.log("Upscaled one current drama poster 2x.");
      } catch (error) {
        console.warn("Poster upscale skipped; original poster will be used:", error.message);
      }
    }
  } else {
    console.warn("FAL_KEY is unavailable; capturing original posters.");
  }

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

  await page.evaluate(async () => { await document.fonts.load('18px "Kristen ITC"'); await document.fonts.ready; });
  const fontLoaded = await page.evaluate(() => document.fonts.check('18px "Kristen ITC"'));
  if (!fontLoaded) throw new Error("Kristen ITC did not load; refusing to capture a fallback font.");
  await page.waitForTimeout(500);
  await page.screenshot({
    path: "preview.png",
    type: "png",
    clip: { x: 0, y: 0, width: 1200, height: 630 }
  });
  console.log("Created preview.png from the live MyDramaList widget.");
} finally {
  await browser.close();
}
