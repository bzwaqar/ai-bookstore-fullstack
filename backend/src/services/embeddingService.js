const { pipeline } = require('@xenova/transformers');

let extractorInstance = null;

// Lazy initialize the model to avoid slow startup for other routes
async function getExtractor() {
  if (!extractorInstance) {
    console.log('[INFO] Loading Sentence Transformer model (Xenova/all-MiniLM-L6-v2)...');
    extractorInstance = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    console.log('[INFO] Model loaded successfully.');
  }
  return extractorInstance;
}

/**
 * Generates a 384-dimensional vector embedding for a given text query.
 * @param {string} text - The input text to embed.
 * @returns {Promise<number[]>} - The embedding vector.
 */
async function generateEmbedding(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Input text must be a non-empty string.');
  }
  
  const extractor = await getExtractor();
  // Perform feature extraction with pooling and normalization
  const output = await extractor(text, { pooling: 'mean', normalize: true });
  
  // Convert Float32Array to standard JavaScript array of numbers
  return Array.from(output.data);
}

module.exports = {
  generateEmbedding
};
