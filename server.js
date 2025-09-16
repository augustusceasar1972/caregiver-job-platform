// server.js
const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
app.use(bodyParser.json());
app.use(express.static('public'));

// POST /api/jobs → Add a new job
app.post('/api/jobs', (req, res) => {
  const { title, description, location } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  db.run(
    `INSERT INTO jobs (title, description, location) VALUES (?, ?, ?)`,
    [title, description, location],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        id: this.lastID,
        title,
        description,
        location,
      });
    }
  );
});

// GET /api/jobs → List all jobs
app.get('/api/jobs', (req, res) => {
  db.all(`SELECT * FROM jobs`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
