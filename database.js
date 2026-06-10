const { Pool } = require('pg');
require('dotenv').config();

const dbUrl = process.env.POSTGRES_URL || process.env.DATABASE_URL;

const pool = new Pool({
  connectionString: dbUrl,
  ssl: dbUrl && dbUrl.includes('localhost') ? false : { rejectUnauthorized: false }
});

const initDB = async () => {
  if (!dbUrl) {
    console.warn("WARNING: DATABASE_URL or POSTGRES_URL is not set. Database operations will fail.");
    return;
  }

  try {
    // Create courses table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        level VARCHAR(50),
        duration VARCHAR(100),
        category VARCHAR(100),
        icon VARCHAR(50),
        price DECIMAL(10, 2),
        is_free BOOLEAN DEFAULT false,
        outline TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create tutorials table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tutorials (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(100),
        video_id VARCHAR(50) NOT NULL,
        icon VARCHAR(50) DEFAULT 'fa-video',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create training gallery table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS training_gallery (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        image_url TEXT NOT NULL,
        event_date VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create registrations table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS registrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        location VARCHAR(255),
        training_mode VARCHAR(50),
        program VARCHAR(255) NOT NULL,
        schedule VARCHAR(255),
        payment VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log("PostgreSQL database initialized successfully.");
  } catch (err) {
    console.error("Error initializing database:", err);
  }
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  initDB
};
