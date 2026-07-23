const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB database
connectDB();

const app = express();

// Security Headers (Configure helmet with cross-origin policies for images)
app.use(helmet({
  crossOriginResourcePolicy: false // Allows loading images from server in frontend
}));

// CORS Configuration
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174'
];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, postman)
    if (!origin) return callback(null, true);
    
    // Check if origin is a localhost pattern or in the allowedOrigins list
    if (
      origin.startsWith('http://localhost:') || 
      origin.startsWith('http://127.0.0.1:') || 
      allowedOrigins.includes(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};
app.use(cors(corsOptions));

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  }
});
app.use('/api/', apiLimiter);

// Conditional JSON body parser to bypass Stripe Webhook
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payments/webhook' || req.originalUrl === '/api/purchases/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

// Statically serve the root images folder
app.use('/images', express.static(path.join(__dirname, '../../images')));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/purchases', require('./routes/purchaseRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api', require('./routes/ragRoutes'));

// Root path fallback
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Book Scraper Full-Stack API',
    status: 'Running'
  });
});

// Port configuration
const PORT = process.env.PORT || 8000;

// Only listen if running locally (not in Vercel serverless environment)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[SERVER] Express server running on port ${PORT}`);
  });
}

// Export the app for Vercel Serverless Functions
module.exports = app;
