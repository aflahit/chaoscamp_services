// api-e/index.js
const express = require('express');
const axios = require('axios');
const { client, httpRequestDurationMicroseconds } = require('./metrics');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  const end = httpRequestDurationMicroseconds.startTimer();
  res.on('finish', () => {
    end({ method: req.method, route: req.path, code: res.statusCode });
  });
  next();
});

app.get('/process', async (req, res) => {
  try {
    const weather = await axios.get('https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current_weather=true');
    res.json({ success: true, weather: weather.data });
  } catch (err) {
    console.error('[ERROR] Failed to call open-meteo:', err.message);
    res.status(500).json({ success: false, error: 'External API failed' });
  }
});

app.get('/health', (req, res) => res.send('OK'));

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

app.listen(PORT, () => console.log(`API-E listening on port ${PORT}`));
