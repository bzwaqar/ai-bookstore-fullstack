const Book = require('../models/Book');
const Category = require('../models/Category');
const mongoose = require('mongoose');

// @desc    Get all books (with search, category filter, pagination, and sorting)
// @route   GET /api/books
// @access  Public
exports.getBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const { search, category, sort } = req.query;

    let pipeline = [];

    // 1. Match stage (Search and Category Filter)
    let match = {};
    if (search) {
      match.Title = { $regex: search, $options: 'i' };
    }
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      match.category = new mongoose.Types.ObjectId(category);
    }
    if (Object.keys(match).length > 0) {
      pipeline.push({ $match: match });
    }

    // 2. Add temporary numeric field to clean and convert Price e.g. "£45.17" -> 45.17
    pipeline.push({
      $addFields: {
        numericPrice: {
          $convert: {
            input: {
              $replaceOne: {
                input: "$Price",
                find: "£",
                replacement: ""
              }
            },
            to: "double",
            onError: 0.0,
            onNull: 0.0
          }
        }
      }
    });

    // 3. Sort Stage
    let sortStage = {};
    if (sort === 'price_asc') {
      sortStage.numericPrice = 1;
    } else if (sort === 'price_desc') {
      sortStage.numericPrice = -1;
    } else if (sort === 'rating_asc') {
      sortStage.Rating = 1;
    } else if (sort === 'rating_desc') {
      sortStage.Rating = -1;
    } else {
      sortStage._id = -1; // default: newest
    }
    pipeline.push({ $sort: sortStage });

    // 4. Facet for count metadata and pagination
    pipeline.push({
      $facet: {
        metadata: [{ $count: "total" }],
        data: [
          { $skip: skip },
          { $limit: limit },
          // Lookup category relationship details
          {
            $lookup: {
              from: 'categories',
              localField: 'category',
              foreignField: '_id',
              as: 'categoryDetails'
            }
          },
          { $unwind: { path: '$categoryDetails', preserveNullAndEmptyArrays: true } }
        ]
      }
    });

    const results = await Book.aggregate(pipeline);
    
    const total = results[0]?.metadata[0]?.total || 0;
    const books = results[0]?.data || [];

    // Format fields for frontend consumption if needed
    const formattedBooks = books.map(book => ({
      _id: book._id,
      Title: book.Title,
      Price: book.Price,
      Rating: book.Rating,
      Availability: book.Availability,
      Description: book.Description,
      Image_Path: book.Image_Path,
      Product_URL: book.Product_URL,
      category: book.categoryDetails || null
    }));

    return res.json({
      success: true,
      count: formattedBooks.length,
      page,
      pages: Math.ceil(total / limit),
      total,
      books: formattedBooks
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get a single book details
// @route   GET /api/books/:id
// @access  Public
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('category');
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    return res.json({ success: true, book });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a book record
// @route   POST /api/books
// @access  Private/Admin
exports.createBook = async (req, res) => {
  try {
    const { Title, Price, Rating, categoryId, Availability, Description, Image_Path } = req.body;

    if (!Title || !Price || Rating === undefined || !categoryId || !Image_Path) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      return res.status(400).json({ success: false, message: 'Invalid category selection' });
    }

    // Standardize price string to start with '£' if they entered a plain number
    const formattedPrice = Price.toString().startsWith('£') ? Price : `£${Price}`;

    const book = await Book.create({
      Title,
      Price: formattedPrice,
      Rating: Number(Rating),
      category: categoryId,
      Availability: Availability || 'In Stock',
      Description: Description || '',
      Image_Path
    });

    return res.status(201).json({ success: true, book });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a book record
// @route   PUT /api/books/:id
// @access  Private/Admin
exports.updateBook = async (req, res) => {
  try {
    const { Title, Price, Rating, categoryId, Availability, Description, Image_Path } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    if (categoryId) {
      const categoryExists = await Category.findById(categoryId);
      if (!categoryExists) {
        return res.status(400).json({ success: false, message: 'Invalid category selection' });
      }
      book.category = categoryId;
    }

    book.Title = Title || book.Title;
    book.Price = Price ? (Price.toString().startsWith('£') ? Price : `£${Price}`) : book.Price;
    book.Rating = Rating !== undefined ? Number(Rating) : book.Rating;
    book.Availability = Availability || book.Availability;
    book.Description = Description !== undefined ? Description : book.Description;
    book.Image_Path = Image_Path || book.Image_Path;

    const updatedBook = await book.save();
    return res.json({ success: true, book: updatedBook });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a book record
// @route   DELETE /api/books/:id
// @access  Private/Admin
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    await Book.deleteOne({ _id: book._id });
    return res.json({ success: true, message: 'Book deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
