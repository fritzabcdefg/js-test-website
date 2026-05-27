const express = require('express');
const cors = require('cors');
const multer = require('multer');
const upload = multer();
const app = express();
const PORT = 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const users = [];
let nextUserId = 1;

// Test route
app.get('/', (req, res) => {
  res.send('Server is running!');
});

app.post('/api/v1/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const existingUser = users.find((user) => user.email === email);
  if (existingUser) {
    return res.status(400).json({ message: 'Email is already registered.' });
  }

  const newUser = {
    id: nextUserId++,
    name,
    email,
    password,
    active: true,
  };
  users.push(newUser);

  return res.status(201).json({
    success: true,
    message: 'Register success',
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
  });
});

app.post('/api/v1/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = users.find((item) => item.email === email && item.password === password && item.active);
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  return res.json({
    success: 'Login successful',
    token: `token-${user.id}-${Date.now()}`,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.post('/api/v1/update-profile', upload.single('avatar'), (req, res) => {
  const userId = Number(req.body.userId);
  const user = users.find((item) => item.id === userId && item.active);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  if (req.body.name) user.name = req.body.name;
  if (req.body.email) user.email = req.body.email;
  if (req.body.password) user.password = req.body.password;

  return res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.delete('/api/v1/deactivate', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'Email is required.' });
  }

  const user = users.find((item) => item.email === email && item.active);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  user.active = false;

  return res.json({
    success: true,
    message: 'User account deactivated.',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
