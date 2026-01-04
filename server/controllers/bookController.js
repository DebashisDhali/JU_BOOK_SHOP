const asyncHandler = require('express-async-handler');
const Book = require('../models/Book');

// @desc    Fetch all books
// @route   GET /api/books
// @access  Public
const getBooks = asyncHandler(async (req, res) => {
    const keyword = req.query.keyword
        ? {
              $or: [
                  { title: { $regex: req.query.keyword, $options: 'i' } },
                  { barcode: { $regex: req.query.keyword, $options: 'i' } },
              ],
          }
        : {};

    const books = await Book.find({ ...keyword }).sort({ createdAt: -1 });
    res.json(books);
});

// @desc    Fetch single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBookById = asyncHandler(async (req, res) => {
    const book = await Book.findById(req.params.id);

    if (book) {
        res.json(book);
    } else {
        res.status(404);
        throw new Error('Book not found');
    }
});

// @desc    Fetch single book by Barcode
// @route   GET /api/books/barcode/:code
// @access  Public
const getBookByBarcode = asyncHandler(async (req, res) => {
    const book = await Book.findOne({ barcode: { $regex: new RegExp(`^${req.params.code}$`, 'i') } });

    if (book) {
        res.json(book);
    } else {
        res.status(404);
        throw new Error('Book not found');
    }
});

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin
const createBook = asyncHandler(async (req, res) => {
    const {
        title,
        author,
        publisher,
        category,
        buyingPrice,
        minSellingPrice,
        maxSellingPrice,
        sellingPrice,
        currentStock,
        supplier,
        barcode,
        description,
    } = req.body;

    // Generate unique barcode if not provided
    // Format: JU-BS-YYYY-XXXXXX
    // Simple logic: timestamp + random
    let finalBarcode = barcode;
    if (!finalBarcode) {
         const date = new Date();
         const year = date.getFullYear();
         const random = Math.floor(100000 + Math.random() * 900000);
         finalBarcode = `JU-BS-${year}-${random}`;
    }

    const bookExists = await Book.findOne({ barcode: finalBarcode });
    if(bookExists) {
        res.status(400);
        throw new Error('Barcode already exists, try again');
    }

    const book = new Book({
        title,
        author,
        publisher,
        category,
        buyingPrice,
        minSellingPrice,
        maxSellingPrice,
        sellingPrice,
        currentStock,
        supplier,
        barcode: finalBarcode,
        description,
        user: req.user._id,
    });

    const createdBook = await book.save();
    res.status(201).json(createdBook);
});

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = asyncHandler(async (req, res) => {
    const {
        title,
        author,
        publisher,
        category,
        buyingPrice,
        minSellingPrice,
        maxSellingPrice,
        sellingPrice,
        currentStock,
        supplier,
        description,
    } = req.body;

    const book = await Book.findById(req.params.id);

    if (book) {
        book.title = title || book.title;
        book.author = author || book.author;
        book.publisher = publisher || book.publisher;
        book.category = category || book.category;
        book.buyingPrice = buyingPrice || book.buyingPrice;
        book.minSellingPrice = minSellingPrice || book.minSellingPrice;
        book.maxSellingPrice = maxSellingPrice || book.maxSellingPrice;
        book.sellingPrice = sellingPrice || book.sellingPrice;
        book.currentStock = currentStock || book.currentStock;
        book.supplier = supplier || book.supplier;
        book.description = description || book.description;

        const updatedBook = await book.save();
        res.json(updatedBook);
    } else {
        res.status(404);
        throw new Error('Book not found');
    }
});

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = asyncHandler(async (req, res) => {
    const book = await Book.findById(req.params.id);

    if (book) {
        await book.deleteOne();
        res.json({ message: 'Book removed' });
    } else {
        res.status(404);
        throw new Error('Book not found');
    }
});

module.exports = {
    getBooks,
    getBookById,
    getBookByBarcode,
    createBook,
    updateBook,
    deleteBook,
};
