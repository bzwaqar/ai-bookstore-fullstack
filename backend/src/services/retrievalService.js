const Book = require('../models/Book');

/**
 * Calculates the cosine similarity between two vectors.
 * @param {number[]} vecA - Vector A
 * @param {number[]} vecB - Vector B
 * @returns {number} - Cosine similarity value between -1.0 and 1.0
 */
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) {
    return 0;
  }
  
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0 || normB === 0) {
    return 0;
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Retrieves the top relevant books based on cosine similarity against query embedding.
 * Performs similarity search in memory (lightweight approach).
 * @param {number[]} queryEmbedding - The embedding vector of the search query.
 * @param {number} limit - Maximum number of books to retrieve.
 * @returns {Promise<Object[]>} - Array of top matching Mongoose book documents.
 */
async function retrieveRelevantBooks(queryEmbedding, limit = 5) {
  // Fetch all books that have non-empty embeddings from MongoDB
  const books = await Book.find({ 
    embedding: { $exists: true, $not: { $size: 0 } } 
  }).populate('category', 'name');

  if (books.length === 0) {
    console.log('[WARNING] No books with embeddings found in database.');
    return [];
  }

  // Calculate similarity score for each book
  const scoredBooks = books.map(book => {
    const similarity = cosineSimilarity(queryEmbedding, book.embedding);
    return { book, similarity };
  });

  // Sort by similarity descending
  scoredBooks.sort((a, b) => b.similarity - a.similarity);

  // Return the top N populated books
  return scoredBooks.slice(0, limit).map(item => item.book);
}

module.exports = {
  cosineSimilarity,
  retrieveRelevantBooks
};
