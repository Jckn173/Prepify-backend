const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'plan.json');

// Read stored plan
function readPlan() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { plan: {}, lastModified: 0 };
  }
}

// Write plan to file
function writePlan(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET /api/plan – retrieve the current plan
app.get('/api/plan', (req, res) => {
  res.json(readPlan());
});

// POST /api/plan – update the plan (only if newer)
app.post('/api/plan', (req, res) => {
  const { plan, lastModified } = req.body;
  if (!plan || !lastModified) {
    return res.status(400).json({ error: 'Missing plan or lastModified' });
  }
  const current = readPlan();
  if (lastModified > current.lastModified) {
    writePlan({ plan, lastModified });
    res.json({ success: true });
  } else {
    res.json({ success: false, message: 'Outdated – plan not updated' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Prepify backend running on port ${PORT}`));