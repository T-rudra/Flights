const itaAutomation = require('../server/ita-automation');

jest.setTimeout(60000);

const shouldSkip = process.env.SKIP_PUPPETEER_TESTS === 'true' || process.env.PUPPETEER_SKIP_CHROMIUM_DOWNLOAD === 'true';

describe('ITA Puppeteer automation (smoke)', () => {
  (shouldSkip ? test.skip : test)('loads ITA Matrix and processes simple search', async () => {
    process.env.PUPPETEER_HEADLESS = 'true';
    process.env.PUPPETEER_KEEP_OPEN = 'false';

    const params = { origin: 'SFO', destination: 'JFK', departureDate: new Date().toISOString().split('T')[0] };
    const results = await itaAutomation.search(params);
    expect(results).toBeDefined();
    expect(results.status).toBe('success');
    expect(Array.isArray(results.flights)).toBe(true);
  });
});
