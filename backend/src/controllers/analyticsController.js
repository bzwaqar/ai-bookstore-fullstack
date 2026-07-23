const Order = require('../models/Order');
const Book = require('../models/Book');
const Category = require('../models/Category');

/**
 * Get overall book sales analytics (Admin)
 * Returns the total number of times each book has been sold in completed orders.
 */
exports.getBookSalesAnalytics = async (req, res) => {
  try {
    const pipeline = [
      { $match: { status: 'completed' } },
      { $unwind: '$books' },
      {
        $group: {
          _id: '$books',
          totalSold: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'books', // The books collection
          localField: '_id',
          foreignField: '_id',
          as: 'bookDetails'
        }
      },
      { $unwind: '$bookDetails' },
      {
        $project: {
          _id: 1,
          totalSold: 1,
          title: '$bookDetails.Title',
          image: '$bookDetails.Image_Path',
          price: '$bookDetails.Price',
          availability: '$bookDetails.Availability'
        }
      },
      { $sort: { totalSold: -1 } }
    ];

    const analytics = await Order.aggregate(pipeline);
    res.status(200).json({ success: true, analytics });
  } catch (error) {
    console.error('Error fetching book analytics:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch book analytics', error: error.message });
  }
};

/**
 * Get category sales analytics (Admin)
 * Returns the total number of sales per category.
 */
exports.getCategorySalesAnalytics = async (req, res) => {
  try {
    const pipeline = [
      { $match: { status: 'completed' } },
      { $unwind: '$books' },
      {
        $lookup: {
          from: 'books',
          localField: 'books',
          foreignField: '_id',
          as: 'bookInfo'
        }
      },
      { $unwind: '$bookInfo' },
      {
        $group: {
          _id: '$bookInfo.category',
          totalSold: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails'
        }
      },
      {
        $unwind: { path: '$categoryDetails', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          _id: 1,
          totalSold: 1,
          categoryName: { $ifNull: ['$categoryDetails.name', 'Uncategorized'] }
        }
      },
      { $sort: { totalSold: -1 } }
    ];

    const analytics = await Order.aggregate(pipeline);
    res.status(200).json({ success: true, analytics });
  } catch (error) {
    console.error('Error fetching category analytics:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch category analytics', error: error.message });
  }
};

/**
 * Get specific book sales count (Public/Users/Admin)
 * Returns the total times a specific book ID has been sold.
 */
exports.getSingleBookSales = async (req, res) => {
  try {
    const bookId = req.params.id;
    
    // Validate bookId is a valid ObjectId, otherwise just return 0
    if (!bookId || !bookId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(200).json({ success: true, totalSold: 0 });
    }

    const mongoose = require('mongoose');
    const objectId = new mongoose.Types.ObjectId(bookId);

    const pipeline = [
      { $match: { status: 'completed' } },
      { $unwind: '$books' },
      { $match: { books: objectId } },
      {
        $group: {
          _id: null,
          totalSold: { $sum: 1 }
        }
      }
    ];

    const result = await Order.aggregate(pipeline);
    const totalSold = result.length > 0 ? result[0].totalSold : 0;
    
    res.status(200).json({ success: true, totalSold });
  } catch (error) {
    console.error('Error fetching single book sales:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch single book sales', error: error.message });
  }
};
