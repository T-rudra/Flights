const aiAgent = require('../server/ai-agent');

describe('AI Agent mock parser', () => {
  test('parses simple IATA and airline', async () => {
    const query = 'Flights from SFO to JFK next Monday on United, no red-eyes';
    const parsed = await aiAgent.parseQuery(query);
    expect(parsed.success).toBe(true);
    const data = parsed.data;
    expect(data.origin).toBe('SFO');
    expect(data.destination).toBe('JFK');
    expect(Array.isArray(data.airlines)).toBe(true);
    // United should map to UA
    expect(data.airlines).toContain('UA');
    // routingCodes should be present and include C:UA
    expect(Array.isArray(data.routingCodes)).toBe(true);
    expect(data.routingCodes).toContain('C:UA');
  });
});
