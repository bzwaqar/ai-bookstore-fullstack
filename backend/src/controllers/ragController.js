const embeddingService = require('../services/embeddingService');
const retrievalService = require('../services/retrievalService');
const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Returns a static fallback conversational response listing retrieved books
 * when GEMINI_API_KEY is not configured.
 * @param {string} query - The user's query.
 * @param {Object[]} books - Array of retrieved books.
 * @returns {string} - Conversational Markdown response.
 */
function generateFallbackResponse(query, books) {
  if (books.length === 0) {
    return "I couldn't find any books in our catalogue that match your request. Try asking about other genres like **fiction**, **travel**, or **classics**!";
  }

  let response = `I found some books matching your query **"${query}"** in our catalogue:\n\n`;
  books.forEach((book, index) => {
    const ratingStars = '★'.repeat(Math.round(book.Rating)) + '☆'.repeat(5 - Math.round(book.Rating));
    const catName = book.category?.name || 'Uncategorized';
    
    response += `${index + 1}. **${book.Title}**  \n`;
    response += `   * **Genre**: ${catName} | **Price**: ${book.Price} | **Rating**: ${ratingStars} (${book.Rating}/5)  \n`;
    
    if (book.Description) {
      const shortDesc = book.Description.length > 150 
        ? book.Description.substring(0, 150).trim() + '...' 
        : book.Description.trim();
      response += `   * **About**: _${shortDesc}_  \n`;
    }
    response += `\n`;
  });

  response += `\n*(Note: To enable dynamic AI-generated answers, configure \`GEMINI_API_KEY\` in the backend \`.env\` file!)*`;
  return response;
}

/**
 * Handles RAG chat recommendation queries.
 * @route   POST /api/chat
 * @access  Private
 */
exports.chat = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim() === '') {
      return res.status(400).json({ success: false, message: 'Please provide a search query.' });
    }

    console.log(`[RAG QUERY] "${query}" from user: ${req.user?._id}`);

    // 1. Convert query into embedding
    let queryEmbedding;
    try {
      queryEmbedding = await embeddingService.generateEmbedding(query);
    } catch (embError) {
      console.error('[EMBEDDING GENERATION FAILED]', embError.message);
      return res.status(500).json({ 
        success: false, 
        message: 'Could not compute vector representation for your query: ' + embError.message 
      });
    }

    // 2. Perform semantic similarity search in MongoDB
    const topBooks = await retrievalService.retrieveRelevantBooks(queryEmbedding, 5);

    // 3. Check for Gemini API key configuration
    const apiKey = process.env.GEMINI_API_KEY;
    let answer = '';

    if (apiKey && apiKey.trim() !== '') {
      try {
        console.log('[RAG LLM] Requesting Gemini generative response...');
        const genAI = new GoogleGenerativeAI(apiKey);
        // Using gemini-1.5-flash for fast and efficient text completion
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        // Build context from retrieve books
        const contextText = topBooks.map((book, idx) => {
          const categoryName = book.category?.name || 'Uncategorized';
          return `Book #${idx + 1}:
Title: ${book.Title}
Category: ${categoryName}
Price: ${book.Price}
Rating: ${book.Rating}/5
Description: ${book.Description || 'No description available.'}
---`;
        }).join('\n');

        const prompt = `You are a helpful and knowledgeable book store AI assistant for the BookScraper application.
The user is asking: "${query}"

Here are the top matching book documents retrieved from our MongoDB catalogue based on vector similarity search:
${contextText}

Instructions:
1. Answer the user's question in a friendly, conversational, and natural manner.
2. Recommend the most relevant books from the context above. Explicitly reference their titles, prices, and categories.
3. Use markdown formatting (bullet points, bolding, italics) to present the details clearly.
4. If none of the books are relevant, explain that they might not fit exactly, but mention them anyway as they are the closest matches, and advise checking other terms. Do not invent any book titles that are not present in the context.
5. Keep your response concise, readable, and structured (under 250 words).`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        answer = response.text();
      } catch (geminiError) {
        console.error('[GEMINI GENERATION FAILED] Falling back to template:', geminiError.message);
        answer = `${generateFallbackResponse(query, topBooks)}\n\n*(AI Generation error: ${geminiError.message})*`;
      }
    } else {
      console.log('[RAG] No GEMINI_API_KEY detected. Using template response fallback.');
      answer = generateFallbackResponse(query, topBooks);
    }

    // Return the response and the source books list to display on frontend
    return res.json({
      success: true,
      answer,
      books: topBooks.map(b => ({
        _id: b._id,
        Title: b.Title,
        Price: b.Price,
        Rating: b.Rating,
        Image_Path: b.Image_Path,
        category: b.category,
        Availability: b.Availability
      }))
    });

  } catch (error) {
    console.error('[RAG CHAT GENERAL ERROR]', error.message);
    return res.status(500).json({ success: false, message: 'Internal assistant error: ' + error.message });
  }
};
