const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const users = [
  { id: 1, email: 'admin@waste.com', password: 'admin123', role: 'admin' },
  { id: 2, email: 'driver@waste.com', password: 'driver123', role: 'driver' },
  { id: 3, email: 'user@waste.com', password: 'user123', role: 'user' }
];

// Login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '24h' });
    res.json({ success: true, token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register
router.post('/register', (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (users.find(u => u.email === email)) return res.status(400).json({ error: 'Email exists' });
    
    const newUser = { id: users.length + 1, email, password, role: role || 'user' };
    users.push(newUser);
    
    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '24h' });
    res.json({ success: true, token, user: { id: newUser.id, email: newUser.email, role: newUser.role } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify token
router.post('/verify', (req, res) => {
  try {
    const { token } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
    res.json({ success: true, user: decoded });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
