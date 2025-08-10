const express = require('express');
const app = express();
const port = 3000;
const { client, httpRequestDurationMicroseconds } = require('./metrics');
const fs = require('fs');

fs.writeFileSync('/tmp/app.lock', 'alive');
console.log("🚀 Starting up the service...");

let isDead = false;
let isFlaky = false;

app.use((req, res, next) => {
  const end = httpRequestDurationMicroseconds.startTimer();
  res.on('finish', () => {
    end({ method: req.method, route: req.path, code: res.statusCode });
  });
  next();
});

app.get('/kill', (req, res) => {
  isDead = true;
  console.log('💀 App logic disabled');
  res.send('App is now dead (but container is still alive)');
});

app.get('/flaky', (req, res) => {
  isFlaky = true;
  console.log('🌀 Flaky mode enabled — random 502s on /process');
  res.send('Flaky mode enabled');
});

app.get('/reset', (req, res) => {
  isDead = false;
  isFlaky = false;
  console.log('🔄 App reset to normal mode');
  res.send('App reset to normal');
});

app.get('/health', (req, res) => {
  if (isDead) {
    res.status(500).send('Health check dead');
  } else {
    res.status(200).send('OK');
  }
});

app.get('/', (req, res) => {
  res.send(`Hello from ${process.env.SERVICE_NAME}`);
});

app.get('/process', (req, res) => {
  if (isDead) {
    res.status(500).send('💥 App logic is dead');
  } else if (isFlaky && Math.random() < 0.5) {
    res.status(502).send('⚠️ Flaky 502 error');
  } else {
    res.send('✅ Process completed');
  }
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

app.listen(port, '0.0.0.0', () => {
  console.log(`${process.env.SERVICE_NAME} listening on port ${port}`);
});