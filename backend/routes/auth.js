import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// Register (Profile Setup)
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, designation, skills, aspiredSkills } = req.body;

    if (!email || !password || !name || !designation) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!email.endsWith('@xebia.com')) {
      return res.status(400).json({ error: 'Email must be @xebia.com' });
    }

    // Check if user exists
    const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user (default role is employee)
    const result = await pool.query(`
      INSERT INTO users (email, password, name, designation, role, profile_completed, skills, aspired_skills)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, email, name, designation, role, profile_completed, skills, aspired_skills
    `, [
      email,
      hashedPassword,
      name,
      designation,
      'employee', // Default role
      true,
      skills || [],
      aspiredSkills || []
    ]);

    const user = result.rows[0];

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        designation: user.designation,
        role: user.role,
        profileCompleted: user.profile_completed,
        skills: user.skills,
        aspiredSkills: user.aspired_skills
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        designation: user.designation,
        role: user.role,
        profileCompleted: user.profile_completed,
        skills: user.skills || [],
        aspiredSkills: user.aspired_skills || [],
        ranking: user.ranking
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query('SELECT id, email, name, designation, role, profile_completed, skills, aspired_skills, ranking FROM users WHERE id = $1', [decoded.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      designation: user.designation,
      role: user.role,
      profileCompleted: user.profile_completed,
      skills: user.skills || [],
      aspiredSkills: user.aspired_skills || [],
      ranking: user.ranking
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
