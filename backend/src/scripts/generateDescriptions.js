const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Book = require('../models/Book');
const Category = require('../models/Category');

// Load environment variables
dotenv.config();

// Fallback rule-based description generator when Gemini is not configured
function generateTemplateDescription(title, categoryName, rating, price) {
  const cleanTitle = title.trim();
  const cat = categoryName || 'Literature';
  const rateWord = rating >= 4 ? 'highly acclaimed' : rating >= 3 ? 'popular' : 'intriguing';
  
  const intros = [
    `Delve into the pages of "${cleanTitle}", a ${rateWord} work within the ${cat} category.`,
    `"${cleanTitle}" offers readers an engaging experience, capturing the essence of the ${cat} genre.`,
    `A standout title in ${cat}, "${cleanTitle}" explores compelling themes with unique insights.`
  ];
  
  const bodies = [
    `Priced at ${price}, this book has earned a rating of ${rating}/5 stars from readers.`,
    `This edition, offered at ${price}, holds a strong ${rating}/5 star rating, making it a worthy addition to your collection.`,
    `Readers have rated this title ${rating}/5 stars, appreciating its structure, style, and flow.`
  ];
  
  const conclusions = [
    `Whether you are a newcomer to ${cat} or a long-time enthusiast, this book is sure to satisfy your curiosity.`,
    `Highly recommended for anyone looking to expand their bookshelf with quality ${cat} titles.`,
    `A must-read that will linger in your thoughts long after you turn the final page.`
  ];

  // Determinstically choose sentence combinations based on title length
  const sum = cleanTitle.length + cat.length;
  const intro = intros[sum % intros.length];
  const body = bodies[sum % bodies.length];
  const conclusion = conclusions[sum % conclusions.length];

  return `${intro} ${body} ${conclusion}`;
}

async function run() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('[ERROR] MONGO_URI is not set in backend .env file.');
    process.exit(1);
  }

  console.log('[DATABASE] Connecting to MongoDB...');
  await mongoose.connect(mongoUri);
  console.log('[DATABASE] Connected successfully.');

  // Find books that have no description or empty description
  console.log('[QUERY] Checking database for books missing descriptions...');
  const booksToUpdate = await Book.find({
    $or: [
      { Description: { $exists: false } },
      { Description: null },
      { Description: '' }
    ]
  }).populate('category');

  console.log(`[QUERY] Found ${booksToUpdate.length} books requiring description updates.`);

  if (booksToUpdate.length === 0) {
    console.log('[SUCCESS] All books in database already have descriptions. No updates needed.');
    await mongoose.disconnect();
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  let genAI = null;
  let model = null;

  if (apiKey && apiKey.trim() !== '') {
    console.log('[AI CONFIG] GEMINI_API_KEY detected. Using Gemini AI model for generations.');
    try {
      genAI = new GoogleGenerativeAI(apiKey);
      model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    } catch (err) {
      console.warn('[AI WARNING] Failed to initialize Gemini client, falling back to templates:', err.message);
      genAI = null;
    }
  } else {
    console.log('[AI CONFIG] No GEMINI_API_KEY detected in .env. Using smart template fallback generator.');
  }

  const bulkOps = [];

  for (let i = 0; i < booksToUpdate.length; i++) {
    const book = booksToUpdate[i];
    const categoryName = book.category?.name || 'Uncategorized';
    let generatedDescription = '';

    if (genAI && model) {
      try {
        console.log(`[AI PROGRESS] Generating AI description [${i + 1}/${booksToUpdate.length}] for "${book.Title}"...`);
        const prompt = `Write a short, engaging description (2 to 3 sentences, maximum 60 words) for a book titled '${book.Title}' which is in the genre of '${categoryName}'. Write in a professional publishing tone. Do not use quotes around the title in the first sentence.`;
        const result = await model.generateContent(prompt);
        generatedDescription = result.response.text().trim();
        
        if (generatedDescription.startsWith('"') && generatedDescription.endsWith('"')) {
          generatedDescription = generatedDescription.substring(1, generatedDescription.length - 1);
        }
      } catch (geminiErr) {
        console.warn(`[GEMINI ERROR] Failed to generate for "${book.Title}", using template fallback. Error: ${geminiErr.message}`);
        generatedDescription = generateTemplateDescription(book.Title, categoryName, book.Rating, book.Price);
      }
    } else {
      generatedDescription = generateTemplateDescription(book.Title, categoryName, book.Rating, book.Price);
    }

    bulkOps.push({
      updateOne: {
        filter: { _id: book._id },
        update: { $set: { Description: generatedDescription } }
      }
    });
  }

  console.log(`[DATABASE] Committing bulk updates for ${bulkOps.length} books...`);
  const bulkResult = await Book.bulkWrite(bulkOps);
  console.log(`[SUCCESS] Bulk update completed. Matched: ${bulkResult.matchedCount}, Modified: ${bulkResult.modifiedCount} records.`);

  await mongoose.disconnect();
  console.log('[DATABASE] Disconnected.');
}

run().catch(err => {
  console.error('[CRITICAL ERROR]', err);
  process.exit(1);
});
