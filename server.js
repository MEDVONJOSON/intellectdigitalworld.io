const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve static files from current directory

// Initialize Database
db.initDB();

// --- API Endpoints ---

// Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.json([]);
    const result = await db.query('SELECT * FROM courses ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching courses' });
  }
});

// Add a new course
app.post('/api/courses', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.status(500).json({ error: 'Database not configured' });
    const { title, level, duration, category, icon, price, is_free, outline } = req.body;
    
    // Outline comes as an array, convert to JSON string for DB
    const outlineStr = JSON.stringify(outline);

    const result = await db.query(
      'INSERT INTO courses (title, level, duration, category, icon, price, is_free, outline) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [title, level, duration, category, icon, price, is_free, outlineStr]
    );
    res.json({ success: true, course: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add course' });
  }
});

// Delete a course
app.delete('/api/courses/:id', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.status(500).json({ error: 'Database not configured' });
    await db.query('DELETE FROM courses WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

// Get all tutorials
app.get('/api/tutorials', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.json([]);
    const result = await db.query('SELECT * FROM tutorials ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching tutorials' });
  }
});

// Add a new tutorial
app.post('/api/tutorials', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.status(500).json({ error: 'Database not configured' });
    const { title, category, videoId, icon } = req.body;
    
    const result = await db.query(
      'INSERT INTO tutorials (title, category, video_id, icon) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, category, videoId, icon]
    );
    res.json({ success: true, tutorial: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add tutorial' });
  }
});

// Delete a tutorial
app.delete('/api/tutorials/:id', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.status(500).json({ error: 'Database not configured' });
    await db.query('DELETE FROM tutorials WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete tutorial' });
  }
});

// Get all gallery items
app.get('/api/gallery', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.json([]);
    const result = await db.query('SELECT * FROM training_gallery ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching gallery' });
  }
});

// Add a gallery item
app.post('/api/gallery', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.status(500).json({ error: 'Database not configured' });
    const { title, description, image_url, event_date } = req.body;
    
    const result = await db.query(
      'INSERT INTO training_gallery (title, description, image_url, event_date) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, description, image_url, event_date]
    );
    res.json({ success: true, item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add gallery item' });
  }
});

// Delete a gallery item
app.delete('/api/gallery/:id', async (req, res) => {
  try {
    if (!(process.env.POSTGRES_URL || process.env.DATABASE_URL)) return res.status(500).json({ error: 'Database not configured' });
    await db.query('DELETE FROM training_gallery WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete gallery item' });
  }
});

// Register student
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, phone, location, trainingMode, program, schedule, payment, notes } = req.body;
    
    if (process.env.POSTGRES_URL || process.env.DATABASE_URL) {
        await db.query(
          'INSERT INTO registrations (name, email, phone, location, training_mode, program, schedule, payment, notes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
          [name, email, phone, location, trainingMode, program, schedule, payment, notes]
        );
    }
    
    // In a real scenario, you'd integrate Nodemailer here to send an actual email.
    // Since you have a PHP script, you might still want to call it from frontend, 
    // but the DB save happens here.
    
    res.json({ success: true, message: 'Registration saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save registration' });
  }
});

// Serve index.html for any other routes (SPA behavior if needed, or just let static handle it)
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
