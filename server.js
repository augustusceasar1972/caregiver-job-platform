// server.js
const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db');
const session = require('express-session');


const app = express();
app.use(bodyParser.json());
app.use(session({
  secret: 'supersecretkey123', // change this to something unique for your app
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // set true if using HTTPS
}));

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

const bcrypt = require('bcryptjs');

// inside caregiver POST route
app.post('/api/caregivers', (req, res) => {
  const {
    name, email, password,
    category, availability, shift,
    gender, address_region, address_city
  } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  // hash password
  const hashedPassword = bcrypt.hashSync(password, 10);

  const sql = `INSERT INTO caregivers 
    (name, email, password, category, availability, shift, gender, address_region, address_city) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.run(sql, [
    name, email, hashedPassword,
    category, availability, shift,
    gender, address_region, address_city
  ], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, name, email });
  });
});


// GET /api/caregivers → List caregivers
app.get('/api/caregivers', (req, res) => {
  db.all(`SELECT id, name, email, category, availability, shift, gender, address_region, address_city FROM caregivers`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// POST /api/login → Authenticate caregiver
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  db.get(`SELECT * FROM caregivers WHERE email = ?`, [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const isValid = bcrypt.compareSync(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Save user info in session
    req.session.userId = user.id;
    req.session.userName = user.name;

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        category: user.category
      }
    });
  });
});

app.get('/api/profile', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not logged in' });
  }

  db.get(`SELECT id, name, email, category, availability, shift, gender, address_region, address_city 
          FROM caregivers WHERE id = ?`, [req.session.userId], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(user);
  });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Could not log out' });
    res.json({ message: 'Logged out successfully' });
  });
});
