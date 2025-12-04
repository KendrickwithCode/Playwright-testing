//I wrote this to check if playwright was properly loading as had issues on mac.

const { chromium } = require("playwright");

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext()).newPage();

  try {
    await page.goto("https://example.com", { waitUntil: "domcontentloaded" });

    console.log("Page loaded OK");
    await page.waitForTimeout(5000); 
  } catch (err) {
    console.error("Error during navigation:", err);
  } finally {
    await browser.close();
  }
}

main();
