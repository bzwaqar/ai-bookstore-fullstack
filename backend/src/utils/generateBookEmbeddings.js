const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Book = require('../models/Book');
const { generateEmbedding } = require('../services/embeddingService');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function seedEmbeddings() {
  // Connect to DB
  await connectDB();

  try {
    // Find all books that don't have embeddings yet
    const booksToProcess = await Book.find({
      $or: [
        { embedding: { $exists: false } },
        { embedding: { $size: 0 } }
      ]
    });

    console.log(`[SEED] Found ${booksToProcess.length} books requiring vector embeddings.`);

    if (booksToProcess.length === 0) {
      console.log('[SEED] All books already have embeddings. Migration complete.');
      process.exit(0);
    }

    let count = 0;
    for (const book of booksToProcess) {
      count++;
      // Compile text context (Title + Description)
      const textToEmbed = `Title: ${book.Title}. Description: ${book.Description || 'No description available.'}`;
      
      try {
        console.log(`[SEED] [${count}/${booksToProcess.length}] Generating embedding for: "${book.Title}"...`);
        const vector = await generateEmbedding(textToEmbed);
        
        book.embedding = vector;
        await book.save();
      } catch (err) {
        console.error(`[SEED] [ERROR] Failed to embed book "${book.Title}":`, err.message);
      }
    }

    console.log(`[SEED] Successfully generated and saved embeddings for ${count} books!`);
    process.exit(0);
  } catch (error) {
    console.error('[SEED] Fatal error in migration script:', error.message);
    process.exit(1);
  }
}

seedEmbeddings();
