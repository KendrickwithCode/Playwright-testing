const { chromium } = require("playwright");
const fs = require("fs");


/* You can run this project two different ways.
npx playwright test will give you the output of the test.
node index.js will output index.html, which will display a list of all the articles tested and validated by our tests. */
async function SortHackerNewsArticles(){
  // launch browser
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  // go to Hacker News
  await page.goto("https://news.ycombinator.com/newest");
  await page.waitForSelector("span.age");

  const results = [];

  // Fill up the array with 100 results by clicking the More button while the array doesn't equal 100.
  while (results.length < 100) {
    const titles = await page.locator(".titleline > a").allTextContents();
    const times = await page.locator("span.age").allTextContents();
    for (let i = 0; results.length < 100; i++) {
      if (times[i] === undefined) break;
      results.push({
        title: titles[i],
        ageText: times[i],
        ageMinutes: convertToMinutes(times[i])
      });
    }

    if (results.length >= 100) break;

    const moreLink = page.locator("a.morelink");
    if (await moreLink.count() > 0) {
      await moreLink.first().click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
    } else {
      break;
    }
  }

  await browser.close();

  for (let i = 0; i < results.length - 1; i++) {
    results[i].isSorted = results[i].ageMinutes <= results[i + 1].ageMinutes;
  }
  results[results.length - 1].isSorted = true;

  generateHtml(results);

  return results.map(r => r.ageMinutes);
};

function convertToMinutes(text){
  const [value, unit] = text.split(" ");
  const n = parseInt(value, 10);

  if (unit.startsWith("second")) return 0;
  if (unit.startsWith("minute")) return n;
  if (unit.startsWith("hour")) return n * 60;
  if (unit.startsWith("day")) return n * 1440;
}

function generateHtml(list) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Hacker News Validation</title>
  <style>
    body { font-family: Arial; padding: 20px; }
    .item { margin-bottom: 10px; }
    .ok { color: green; font-weight: bold; }
    .bad { color: red; font-weight: bold; }
  </style>
</head>
<body>
  <h1>Hacker News Article Sorting Verification</h1>
  <ul>
    ${list
      .map(
        (a) => `
      <li class="item">
        <span>${a.title}</span> — <strong>${a.ageText}</strong>
        ${a.isSorted ? `<span class="ok">✓</span>` : `<span class="bad">✗</span>`}
      </li>
    `
      )
      .join("")}
  </ul>
</body>
</html>
`;

  fs.writeFileSync("index.html", html);
}

module.exports = {
  SortHackerNewsArticles
};
