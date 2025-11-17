// config/db.js
const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres',
  password: 'Siva8688',
  port: 5432,
});

// Test connection
pool.on('connect', () => {
  console.log('✅ Database connected successfully!');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error:', err);
});

// Test connection on startup
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Database connection test passed!');
    
    // Check if tables exist, create them if they don't
    await createTablesIfNotExist(client);
    
    client.release();
  } catch (err) {
    console.error('❌ Database connection test failed:', err);
  }
};

// Function to create tables if they don't exist
async function createTablesIfNotExist(client) {
  try {
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) CHECK (role IN ('admin', 'teacher', 'student')) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create students table
    await client.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(15),
        city VARCHAR(50),
        roll_no VARCHAR(20) UNIQUE NOT NULL,
        section VARCHAR(10),
        branch VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create subjects table
    await client.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        code VARCHAR(20) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create attendances table with proper foreign keys
    await client.query(`
      CREATE TABLE IF NOT EXISTS attendances (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL,
        subject_id INTEGER NOT NULL,
        status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late')),
        marked_by INTEGER NOT NULL,
        marked_at TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default users if they don't exist
    await client.query(`
      INSERT INTO users (username, password, role) VALUES
      ('Trinethra', '24x55a3204', 'student'),
      ('Siva', '24x55a3205', 'student'),
      ('Vinith', '24x55a3212', 'student'),
      ('Admin', 'admin123', 'admin'),
      ('Teacher', 'teacher123', 'teacher')
      ON CONFLICT (username) DO NOTHING
    `);

    // Insert sample students if they don't exist
    await client.query(`
      INSERT INTO students (name, phone, city, roll_no, section, branch) VALUES
      ('Trinethra', '9876543210', 'Hyderabad', '24x55a3204', 'A', 'CSE'),
      ('Siva', '9876543211', 'Hyderabad', '24x55a3205', 'A', 'CSE'),
      ('Vinith', '9876543212', 'Hyderabad', '24x55a3212', 'A', 'CSE')
      ON CONFLICT (roll_no) DO NOTHING
    `);

    // Insert sample subjects
    await client.query(`
      INSERT INTO subjects (name, code) VALUES
      ('Mathematics', 'MATH101'),
      ('Physics', 'PHY101'),
      ('Chemistry', 'CHE101'),
      ('Computer Science', 'CS101'),
      ('English', 'ENG101')
      ON CONFLICT (code) DO NOTHING
    `);

    // Add foreign key constraints after creating tables
    await client.query(`
      DO $$ BEGIN
        ALTER TABLE attendances 
        ADD CONSTRAINT fk_attendance_student 
        FOREIGN KEY (student_id) REFERENCES students(id);
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await client.query(`
      DO $$ BEGIN
        ALTER TABLE attendances 
        ADD CONSTRAINT fk_attendance_subject 
        FOREIGN KEY (subject_id) REFERENCES subjects(id);
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await client.query(`
      DO $$ BEGIN
        ALTER TABLE attendances 
        ADD CONSTRAINT fk_attendance_marked_by 
        FOREIGN KEY (marked_by) REFERENCES users(id);
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_attendances_student_id ON attendances(student_id);
      CREATE INDEX IF NOT EXISTS idx_attendances_subject_id ON attendances(subject_id);
      CREATE INDEX IF NOT EXISTS idx_attendances_marked_at ON attendances(marked_at);
    `);

    console.log('✅ Database tables initialized successfully!');
  } catch (error) {
    console.error('❌ Error initializing database tables:', error);
  }
}

testConnection();

module.exports = pool;