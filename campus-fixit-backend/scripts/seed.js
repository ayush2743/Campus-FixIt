const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const initSchema = require('../config/initSchema');

async function seedDatabase() {
  try {
    console.log('Initializing database schema...');
    await initSchema();

    console.log('Clearing existing data...');
    await pool.query('DELETE FROM issues');
    await pool.query('DELETE FROM users');

    console.log('Creating users...');
    const salt = await bcrypt.genSalt(10);
    
    const student1Hash = await bcrypt.hash('password123', salt);
    const student2Hash = await bcrypt.hash('password123', salt);
    const adminHash = await bcrypt.hash('admin123', salt);

    const student1Result = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['John Doe', 'john@example.com', student1Hash, 'student']
    );
    const student1Id = student1Result.rows[0].id;

    const student2Result = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['Jane Smith', 'jane@example.com', student2Hash, 'student']
    );
    const student2Id = student2Result.rows[0].id;

    const adminResult = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
      ['Admin User', 'admin@example.com', adminHash, 'admin']
    );
    const adminId = adminResult.rows[0].id;

    console.log('Creating issues...');

    await pool.query(
      `INSERT INTO issues (title, description, category, status, priority, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        'Water leakage in hostel block A',
        'There is a continuous water leakage near room 101 in hostel block A. It needs immediate attention.',
        'WATER',
        'OPEN',
        'HIGH',
        student1Id
      ]
    );

    await pool.query(
      `INSERT INTO issues (title, description, category, status, priority, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        'Electrical socket not working',
        'Socket number 3 in room 205 is not working. Please fix it soon.',
        'ELECTRICAL',
        'IN_PROGRESS',
        'MEDIUM',
        student1Id
      ]
    );

    await pool.query(
      `INSERT INTO issues (title, description, category, status, priority, user_id, remarks) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        'WiFi connection issues',
        'Internet connection is very slow in library area. Speed test shows only 1 Mbps.',
        'INTERNET',
        'RESOLVED',
        'MEDIUM',
        student1Id,
        'Router replaced and signal strength improved. Issue resolved.'
      ]
    );

    await pool.query(
      `INSERT INTO issues (title, description, category, status, priority, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        'Broken window in cafeteria',
        'One of the windows in the cafeteria is broken and needs replacement.',
        'INFRASTRUCTURE',
        'OPEN',
        'LOW',
        student2Id
      ]
    );

    await pool.query(
      `INSERT INTO issues (title, description, category, status, priority, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        'AC not cooling properly',
        'Air conditioner in room 312 is not cooling properly. Temperature remains high even at lowest setting.',
        'ELECTRICAL',
        'IN_PROGRESS',
        'HIGH',
        student2Id
      ]
    );

    await pool.query(
      `INSERT INTO issues (title, description, category, status, priority, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        'No running water in bathroom',
        'Bathroom on 3rd floor has no running water since morning. Please fix urgently.',
        'WATER',
        'OPEN',
        'HIGH',
        student2Id
      ]
    );

    console.log('✅ Seed data created successfully!');
    console.log('\n📋 Test Users:');
    console.log('Student 1: john@example.com / password123');
    console.log('Student 2: jane@example.com / password123');
    console.log('Admin: admin@example.com / admin123');
    console.log('\n📝 Created 6 sample issues with different statuses and categories.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
