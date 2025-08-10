const axios = require('axios');

const TARGET = process.env.TARGET_URL || 'http://api-a.chaoscamp.svc.cluster.local:3000/process';

const INTERVAL_MS = parseInt(process.env.INTERVAL_MS || '2000', 10);

const interval = INTERVAL_MS; // 2 seconds

async function callEndpoint() {
  try {
    const res = await axios.get(TARGET);
    console.log(`[${new Date().toISOString()}] Success: ${res.status} - ${res.data}`);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] Error: ${err.message}`);
  }
}

setInterval(callEndpoint, interval);
console.log(`Starting traffic generator to ${TARGET} every ${interval}ms`);