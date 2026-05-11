const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '100mb' }));  // ← CHANGED FROM 10mb TO 50mb

const PLAN_FILE = path.join(__dirname, 'plan.json');
const DB_FILE = path.join(__dirname, 'database.json');

function readPlan() {
  try { return JSON.parse(fs.readFileSync(PLAN_FILE, 'utf8')); }
  catch { return { plan: {}, lastModified: 0 }; }
}

function writePlan(data) {
  fs.writeFileSync(PLAN_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/plan', (req, res) => {
  res.json(readPlan());
});

app.post('/api/plan', (req, res) => {
  const { plan, lastModified } = req.body;
  if (!plan || !lastModified) return res.status(400).json({ error: 'Missing data' });
  const current = readPlan();
  if (lastModified > current.lastModified) {
    writePlan({ plan, lastModified });
    res.json({ success: true });
  } else {
    res.json({ success: false, message: 'Outdated' });
  }
});

function readDatabase() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return { meals: [], ingredients: {}, methods: {}, lastModified: 0 }; }
}

app.get('/api/database', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('Surrogate-Control', 'no-store');
  res.json(readDatabase());
});

app.post('/api/database', (req, res) => {
  const { meals, ingredients, methods, lastModified } = req.body;
  if (!meals) return res.status(400).json({ error: 'Missing meals array' });
  const current = readDatabase();
  if (lastModified > current.lastModified) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ meals, ingredients, methods, lastModified }, null, 2));
    res.json({ success: true });
  } else {
    res.json({ success: false, message: 'Outdated – database not updated' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
