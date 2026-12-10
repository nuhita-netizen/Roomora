require('dotenv').config({ path: '../.env' });
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function createTables() {
  const client = await pool.connect();
  try {
    console.log("Starting DB Schema Creation...");

    // Enable pgvector
    await client.query('CREATE EXTENSION IF NOT EXISTS vector');

    // 1. Users Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // 6. Vendors Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS vendors (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        website_link VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 5. Products Table (Includes RAG Vector embeddings for Gemini)
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        vendor_id INTEGER REFERENCES vendors(id),
        name VARCHAR(255) NOT NULL,
        description TEXT,
        image_url VARCHAR(512),
        embedding vector(768), 
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 7. Prices
    await client.query(`
      CREATE TABLE IF NOT EXISTS prices (
        id SERIAL PRIMARY KEY,
        product_id INTEGER REFERENCES products(id),
        amount NUMERIC(10, 2) NOT NULL,
        currency VARCHAR(10) DEFAULT 'INR',
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 8. Locations
    await client.query(`
      CREATE TABLE IF NOT EXISTS locations (
        id SERIAL PRIMARY KEY,
        vendor_id INTEGER REFERENCES vendors(id),
        address TEXT,
        city VARCHAR(100),
        state VARCHAR(100),
        country VARCHAR(100) DEFAULT 'India'
      );
    `);

    // 2. Rooms Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS rooms (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        name VARCHAR(255),
        theme VARCHAR(100),
        budget_estimate NUMERIC(12, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 3. Upload Images
    await client.query(`
      CREATE TABLE IF NOT EXISTS upload_images (
        id SERIAL PRIMARY KEY,
        room_id INTEGER REFERENCES rooms(id),
        image_url VARCHAR(512) NOT NULL,
        is_original BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 9. Designs (AI Generated Versions)
    await client.query(`
      CREATE TABLE IF NOT EXISTS designs (
        id SERIAL PRIMARY KEY,
        room_id INTEGER REFERENCES rooms(id),
        prompt_used TEXT,
        generated_image_url VARCHAR(512),
        version_number INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. Furniture (Mapped to Designs)
    await client.query(`
      CREATE TABLE IF NOT EXISTS furniture (
        id SERIAL PRIMARY KEY,
        design_id INTEGER REFERENCES designs(id),
        product_id INTEGER REFERENCES products(id),
        bounding_box JSONB, 
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("All tables created successfully!");

  } catch (err) {
    console.error("Error creating tables:", err);
  } finally {
    client.release();
    pool.end();
  }
}

createTables();
