import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const aiIdeas = [
  { emoji: '🤖', text: 'Try using Claude for long document analysis and careful reasoning.' },
  { emoji: '🔍', text: 'Try using Gemini for research, search-based answers, and multimodal tasks.' },
  { emoji: '💡', text: 'Try using Perplexity for citation-backed, real-time web research.' },
  { emoji: '📊', text: 'Try using Microsoft Copilot for Office productivity and enterprise workflows.' },
  { emoji: '💻', text: 'Try using GitHub Copilot for faster coding and inline suggestions.' },
  { emoji: '⌨️', text: 'Try using Cursor for AI-powered codebase understanding.' },
  { emoji: '🔄', text: 'Try using Replit for instant coding and AI debugging.' },
  { emoji: '🎨', text: 'Try using Midjourney for artistic, high-quality image generation.' },
  { emoji: '🖼️', text: 'Try using DALL·E for prompt-based image creation.' },
  { emoji: '🎭', text: 'Try using Stable Diffusion for customizable image generation locally.' },
  { emoji: '🎬', text: 'Try using Runway for AI video editing and effects.' },
  { emoji: '📹', text: 'Try using Pika for text-to-video creation.' },
  { emoji: '🎓', text: 'Try using Synthesia for corporate training videos.' },
  { emoji: '🎙️', text: 'Try using Descript for podcast editing via text.' },
  { emoji: '🗣️', text: 'Try using ElevenLabs for realistic voiceovers.' },
  { emoji: '🎧', text: 'Try using Whisper for accurate audio transcription.' },
  { emoji: '📝', text: 'Try using Notion AI for notes, summaries, and planning.' },
  { emoji: '✅', text: 'Try using ClickUp AI for task summaries and planning.' },
  { emoji: '📢', text: 'Try using Jasper for marketing and brand content.' },
  { emoji: '🛒', text: 'Try using Copy.ai for sales and ad copy.' },
  { emoji: '✍️', text: 'Try using Writesonic for blogs and landing pages.' },
  { emoji: '✏️', text: 'Try using Grammarly for grammar and tone improvement.' },
  { emoji: '📄', text: 'Try using QuillBot for rewriting and summarizing text.' },
  { emoji: '🌐', text: 'Try using DeepL for high-quality translations.' },
  { emoji: '🎤', text: 'Try using Otter.ai for meeting notes and transcripts.' },
  { emoji: '🔥', text: 'Try using Fireflies.ai for automated meeting summaries.' },
  { emoji: '📹', text: 'Try using Zoom AI Companion for meeting insights and highlights.' },
  { emoji: '📖', text: 'Try using Tome for storytelling presentations.' },
  { emoji: '📊', text: 'Try using Gamma for fast, clean slide decks.' },
  { emoji: '🎨', text: 'Try using Canva AI for quick designs and visuals.' },
  { emoji: '🎯', text: 'Try using Figma AI for UI design acceleration.' },
  { emoji: '📐', text: 'Try using Uizard for wireframes from text.' },
  { emoji: '🔗', text: 'Try using Zapier for AI-driven workflow automation.' },
  { emoji: '⚙️', text: 'Try using Make for complex automation flows.' },
  { emoji: '🔗', text: 'Try using LangChain for building LLM-powered applications.' },
  { emoji: '🔍', text: 'Try using Pinecone for semantic search and embeddings.' },
  { emoji: '🔎', text: 'Try using Weaviate for AI-powered search systems.' },
  { emoji: '🤗', text: 'Try using Hugging Face for open-source AI models.' },
  { emoji: '🔄', text: 'Try using OpenRouter for accessing multiple LLMs.' },
  { emoji: '🎨', text: 'Try using Krea for real-time visual generation.' },
  { emoji: '🎮', text: 'Try using Leonardo AI for game-ready images.' },
  { emoji: '📷', text: 'Try using Luma AI for realistic 3D captures.' },
  { emoji: '🎵', text: 'Try using Suno for creating songs from text.' },
  { emoji: '🎶', text: 'Try using Udio for high-quality AI music.' },
  { emoji: '🪄', text: 'Try using Bardeen for browser task automation.' },
  { emoji: '🔧', text: 'Try using Phind for technical problem solving.' },
  { emoji: '💻', text: 'Try using Codeium for free AI code completion.' },
  { emoji: '🔒', text: 'Try using Snyk for AI-assisted security scans.' },
  { emoji: '⚡', text: 'Try using Mistral for fast, efficient language models.' }
];

async function migrate() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Starting AI Ideas migration...');
    
    // Create table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS ai_ideas (
        id SERIAL PRIMARY KEY,
        emoji VARCHAR(10) NOT NULL,
        text TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log('✅ Table ai_ideas created or already exists');
    
    // Check if ideas already exist
    const existingCount = await client.query('SELECT COUNT(*) as count FROM ai_ideas');
    
    if (parseInt(existingCount.rows[0].count) === 0) {
      // Insert all ideas
      console.log(`📝 Inserting ${aiIdeas.length} AI ideas...`);
      
      for (const idea of aiIdeas) {
        await client.query(
          'INSERT INTO ai_ideas (emoji, text) VALUES ($1, $2)',
          [idea.emoji, idea.text]
        );
      }
      
      console.log(`✅ Successfully inserted ${aiIdeas.length} AI ideas`);
    } else {
      console.log(`ℹ️  AI ideas already exist (${existingCount.rows[0].count} records). Skipping insertion.`);
    }
    
    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration error:', error);
    throw error;
  } finally {
    client.release();
  }
}

migrate()
  .then(() => {
    console.log('✅ AI Ideas migration script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ AI Ideas migration script failed:', error);
    process.exit(1);
  });
