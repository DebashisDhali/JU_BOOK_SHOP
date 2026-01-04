const asyncHandler = require('express-async-handler');
const Sale = require('../models/Sale');
const Book = require('../models/Book');

// @desc    Create new sale
// @route   POST /api/sales
// @access  Private
const createSale = asyncHandler(async (req, res) => {
    const { barcode, quantity, sellingPrice } = req.body;

    const book = await Book.findOne({ barcode });

    if (!book) {
        res.status(404);
        throw new Error('Book not found');
    }

    if (book.currentStock < quantity) {
        res.status(400);
        throw new Error(`Insufficient stock. Only ${book.currentStock} copies available.`);
    }

    // Validate selling price limits
    const priceToUse = sellingPrice || book.sellingPrice;
    if (priceToUse < book.minSellingPrice || priceToUse > book.maxSellingPrice) {
        res.status(400);
        throw new Error(`Price must be between ${book.minSellingPrice} and ${book.maxSellingPrice}`);
    }

    const sale = await Sale.create({
        book: book._id,
        barcode: book.barcode,
        quantity,
        sellingPrice: priceToUse,
        buyingPrice: book.buyingPrice,
        totalAmount: priceToUse * quantity,
        soldBy: req.user._id,
    });

    if (sale) {
        // Reduce stock
        book.currentStock -= quantity;
        await book.save();
        res.status(201).json(sale);
    } else {
        res.status(400);
        throw new Error('Invalid sale data');
    }
});

// @desc    Get all sales
// @route   GET /api/sales
// @access  Private
const getSales = asyncHandler(async (req, res) => {
    const sales = await Sale.find({})
        .populate('book', 'title')
        .populate('soldBy', 'name')
        .sort({ createdAt: -1 });
    res.json(sales);
});

module.exports = { createSale, getSales };
