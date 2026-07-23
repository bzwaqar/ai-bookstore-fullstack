const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  Title: { 
    type: String, 
    required: true, 
    trim: true 
  },
  Price: { 
    type: String, 
    required: true 
  },
  Rating: { 
    type: Number, 
    required: true, 
    min: 0, 
    max: 5 
  },
  Category: { 
    type: String 
  },
  category: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Category', 
    required: true 
  },
  Availability: { 
    type: String, 
    required: true, 
    default: 'In Stock' 
  },
  Description: { 
    type: String, 
    default: '' 
  },
  Image_Path: { 
    type: String, 
    required: true 
  },
  Product_URL: { 
    type: String,
    default: ''
  },
  embedding: {
    type: [Number],
    default: []
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Book', bookSchema);
