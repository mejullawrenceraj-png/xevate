import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

// This script updates existing sections with YouTube video IDs
// Since we can't reliably search YouTube API without API key, we'll use placeholders
// that can be updated manually, or you can integrate YouTube Data API v3

const updateSectionVideoIds = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Get all sections without video IDs
    const sectionsResult = await client.query(
      `SELECT id, title, description FROM course_sections WHERE youtube_video_id IS NULL OR youtube_video_id = ''`
    );

    console.log(`📹 Found ${sectionsResult.rows.length} sections without video IDs`);

    // Common educational YouTube video IDs as placeholders
    // These are popular educational videos - replace with actual relevant videos
    const placeholderVideoIds = [
      'jNQXAC9IVRw', // React tutorial
      'hQAHSlTtcmY', // Node.js tutorial
      'T34fHh_dw9U', // JavaScript basics
      'bMknfKXIFA8', // Python tutorial
      'Z1RJmh_OqeA', // CSS tutorial
    ];

    let updated = 0;
    for (let i = 0; i < sectionsResult.rows.length; i++) {
      const section = sectionsResult.rows[i];
      // Use a placeholder video ID (cycling through the array)
      const videoId = placeholderVideoIds[i % placeholderVideoIds.length];
      
      await client.query(
        `UPDATE course_sections SET youtube_video_id = $1 WHERE id = $2`,
        [videoId, section.id]
      );
      
      console.log(`  ✅ Updated section "${section.title}" with video ID: ${videoId}`);
      updated++;
    }

    await client.query('COMMIT');
    console.log(`\n✅ Updated ${updated} sections with placeholder video IDs`);
    console.log('⚠️  Note: These are placeholder IDs. Update them with relevant video IDs for each section.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error updating video IDs:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run if called directly
if (process.argv[1] && process.argv[1].includes('updateSectionVideoIds.js')) {
  updateSectionVideoIds()
    .then(() => {
      console.log('✅ Video ID update script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Video ID update script failed:', error);
      process.exit(1);
    });
}

export default updateSectionVideoIds;
