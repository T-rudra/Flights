const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const aiAgent = require('./ai-agent');
const itaAutomation = require('./ita-automation');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public folder
app.use(express.static(path.join(__dirname, '../public')));

// Route for root - serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// API Endpoint for flight search
// Parse natural-language query into structured search params
app.post('/api/parse', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ success: false, error: 'Missing query' });

    const parsed = await aiAgent.parseQuery(query);
    res.json(parsed);
  } catch (error) {
    console.error('Parse error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Full search: accepts either `query` (natural language) or structured params
app.post('/api/search', async (req, res) => {
  try {
    let params = req.body;

    // If user provided a natural language `query`, parse it first
    if (params.query) {
      const parsed = await aiAgent.parseQuery(params.query);
      if (!parsed || !parsed.success) {
        return res.status(400).json({ success: false, error: 'Failed to parse query' });
      }
      params = parsed.data;
    }

    // Normalize field names
    const searchParams = {
      origin: params.origin || params.departure || params.from,
      destination: params.destination || params.arrival || params.to,
      departureDate: params.departureDate || params.date,
      returnDate: params.returnDate || params.return,
      airlines: params.airlines || [],
      routingCodes: params.routingCodes || params.routing || []
    };

    console.log('Search params:', searchParams);

    const results = await itaAutomation.search(searchParams);
    res.json({ success: true, results });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✈️  Server running on port ${PORT}`);
  console.log(`📍 Open http://localhost:${PORT} in your browser`);
});
