import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const techSnippets = [
  'AI models now generate code faster than most junior developers.',
  'Quantum computers use qubits, not binary bits.',
  'JavaScript runs on both browsers and servers.',
  '90% of the world\'s data was created in the last two years.',
  'Dark mode saves battery on OLED screens.',
  'The first computer mouse was made of wood.',
  'Python is named after a comedy show, not a snake.',
  'Cloud computing reduced infrastructure costs by over 40%.',
  'Smartphones have more computing power than Apollo missions.',
  'Git was created to manage Linux development.',
  'Zero Trust security assumes no user is trusted by default.',
  'APIs are the backbone of modern software integrations.',
  'AI can now generate realistic voices in seconds.',
  'The first website is still online today.',
  'Passwordless authentication is rapidly replacing passwords.',
  'CSS was invented to separate content from design.',
  'Blockchain is essentially an append-only distributed database.',
  'A single Google search uses less energy than a light bulb minute.',
  'RAM loses data immediately when power is off.',
  'Edge computing reduces latency for real-time applications.',
  'The term "bug" came from an actual moth.',
  'Containers start faster than virtual machines.',
  'Machine learning improves with more high-quality data.',
  'SSDs have no moving mechanical parts.',
  'DevOps focuses on collaboration, not just tools.',
  'Wi-Fi doesn\'t stand for anything.',
  'Emojis were first created in Japan.',
  'Encryption protects data even if systems are breached.',
  'Microservices increase scalability but add complexity.',
  'The first email was sent in 1971.',
  'AI can detect diseases earlier than humans in some cases.',
  'HTML is not a programming language.',
  '5G enables ultra-low latency communication.',
  'Open-source software powers most internet servers.',
  'Cookies were invented to remember user sessions.',
  'Biometrics are harder to reset than passwords.',
  'Programming languages evolve faster than human languages.',
  'Tech debt slows innovation over time.',
  'AI hallucinations are confident but incorrect outputs.',
  'The first hard drive weighed over a ton.',
  'Browsers sandbox tabs for security.',
  'CAPTCHA tests humans, not robots—ironically using AI.',
  'Modern chips are measured in nanometers.',
  'Voice assistants rely heavily on cloud processing.',
  'UX design directly impacts conversion rates.',
  'Databases optimize reads differently than writes.',
  'The internet works without a central authority.',
  'AI models consume massive energy during training.',
  'Software updates fix bugs and introduce new ones.',
  'Tech trends change faster than hardware lifecycles.',
];

const addTechSnippetsTable = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Create tech_snippets table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tech_snippets (
        id SERIAL PRIMARY KEY,
        snippet TEXT NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert snippets (ignore duplicates)
    for (const snippet of techSnippets) {
      await client.query(
        `INSERT INTO tech_snippets (snippet) 
         VALUES ($1) 
         ON CONFLICT (snippet) DO NOTHING`,
        [snippet]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ Tech snippets table created and ${techSnippets.length} snippets inserted`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error creating tech snippets table:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migration
addTechSnippetsTable()
  .then(() => {
    console.log('✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });
