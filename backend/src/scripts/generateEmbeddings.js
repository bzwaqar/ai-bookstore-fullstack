const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Book = require('../models/Book');
const Category = require('../models/Category');
const embeddingService = require('../services/embeddingService');

// Load environment variables from backend root directory
dotenv.config();

async function run() {
  console.log('[INFO] Connecting to MongoDB...');
  try {
    await connectDB();
    console.log('[INFO] MongoDB connected successfully.');

    // Fetch all books and populate category details
    const books = await Book.find({}).populate('category');
    console.log(`[INFO] Found ${books.length} total books in database.`);

    let count = 0;
    for (let i = 0; i < books.length; i++) {
      const book = books[i];
      const categoryName = book.category?.name || 'Uncategorized';
      
      // Construct a meaningful string representing the book to generate an embedding for
      const textToEmbed = `Title: ${book.Title}. Category: ${categoryName}. Description: ${book.Description || ''}`;

      console.log(`[${i + 1}/${books.length}] Embedding book: "${book.Title}"...`);
      try {
        const embedding = await embeddingService.generateEmbedding(textToEmbed);
        
        // Save embedding to book document
        book.embedding = embedding;
        await book.save();
        count++;
      } catch (err) {
        console.error(`[ERROR] Failed to generate embedding for "${book.Title}":`, err.message);
      }
    }

    console.log(`\n[SUCCESS] Embeddings successfully generated and saved for ${count}/${books.length} books.`);
  } catch (error) {
    console.error('[ERROR] Embedding generation script failed:', error);
  } finally {
    // Close the mongoose connection
    await mongoose.connection.close();
    console.log('[INFO] Database connection closed.');
    process.exit(0);
  }
}

run();
