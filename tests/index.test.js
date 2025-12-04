const { test, expect } = require('@playwright/test');
const {SortHackerNewsArticles} = require('../index.js')

/* Begin Tests */
test('first 100 HackerNews sorted newest to oldest', async () => {
const ageMinutes = await SortHackerNewsArticles();
  // Verify sorting
  for (let i = 0; i < ageMinutes.length - 1; i++) {
    expect(ageMinutes[i]).toBeLessThanOrEqual(ageMinutes[i + 1]);
  }
});