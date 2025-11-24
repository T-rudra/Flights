const axios = require('axios');
const { parse, addDays } = require('date-fns');

// Lightweight airline name -> IATA code map for common carriers
const AIRLINE_MAP = {
  united: { name: 'United Airlines', code: 'UA' },
  delta: { name: 'Delta Air Lines', code: 'DL' },
  american: { name: 'American Airlines', code: 'AA' },
  southwest: { name: 'Southwest Airlines', code: 'WN' },
  jetblue: { name: 'JetBlue', code: 'B6' },
  alaska: { name: 'Alaska Airlines', code: 'AS' }
};

const weekdayNames = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];

const AIAgent = {
  parseQuery: async (query) => {
    try {
      const apiKey = process.env.OPENAI_API_KEY;

      if (!apiKey) {
        console.log('No OpenAI API key. Using mock parser.');
        return AIAgent.mockParse(query);
      }

      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'Extract flight search parameters as JSON with keys: origin,destination,departureDate,returnDate,cabinClass,airlines,routingCodes,preferences' },
            { role: 'user', content: query }
          ],
          temperature: 0.3,
          max_tokens: 500
        },
        { headers: { 'Authorization': `Bearer ${apiKey}` } }
      );

      const content = response.data.choices?.[0]?.message?.content || response.data.choices?.[0]?.text || '';

      // Try to extract JSON block from content
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      let parsedData = null;
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[0]);
      } else {
        // If response isn't JSON, fallback to mock parse
        console.warn('OpenAI did not return JSON. Falling back to mock parser.');
        return AIAgent.mockParse(query);
      }

      // Normalize airlines to codes if present
      if (parsedData.airlines && Array.isArray(parsedData.airlines)) {
        parsedData.airlines = parsedData.airlines.map(a => {
          const key = a.toLowerCase();
          const mapped = AIRLINE_MAP[key.replace(/\s+/g,'')];
          return mapped ? mapped.code : a;
        });
      }

      // Ensure routingCodes exist
      parsedData.routingCodes = parsedData.routingCodes || (parsedData.airlines || []).map(c => `C:${c}`);

      return { success: true, data: parsedData };
    } catch (error) {
      console.error('AI parsing error:', error.message);
      return AIAgent.mockParse(query);
    }
  },

  // Improved mock parser to support 3-letter IATA and `next <weekday>` phrases
  mockParse: (query) => {
    try {
      const originMatch = query.match(/from\s+([A-Z]{3})/i);
      const destMatch = query.match(/to\s+([A-Z]{3})/i);
      const airlineMatch = query.match(/(United|Delta|Southwest|JetBlue|American|Alaska)\b/i);
      const nextWeekdayMatch = query.match(/next\s+(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)/i);

      if (!originMatch || !destMatch) {
        return { success: false, error: 'Could not parse origin/destination' };
      }

      let departureDate = new Date();
      if (nextWeekdayMatch) {
        const target = nextWeekdayMatch[1].toLowerCase();
        const today = new Date();
        const todayWeekday = today.getDay();
        const targetIndex = weekdayNames.indexOf(target);
        let daysUntil = (targetIndex - todayWeekday + 7) % 7;
        if (daysUntil === 0) daysUntil = 7; // next X means next week
        departureDate = addDays(today, daysUntil);
      }

      const airlineName = airlineMatch ? airlineMatch[1] : null;
      let airlineCodes = [];
      let routingCodes = [];
      if (airlineName) {
        const key = airlineName.toLowerCase();
        const mapped = AIRLINE_MAP[key.replace(/\s+/g,'')];
        if (mapped) {
          airlineCodes = [mapped.code];
          routingCodes = [`C:${mapped.code}`];
        } else {
          airlineCodes = [airlineName];
        }
      }

      return {
        success: true,
        data: {
          origin: originMatch[1].toUpperCase(),
          destination: destMatch[1].toUpperCase(),
          departureDate: departureDate.toISOString().split('T')[0],
          returnDate: null,
          cabinClass: 'economy',
          airlines: airlineCodes,
          routingCodes,
          preferences: []
        }
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

module.exports = AIAgent;
