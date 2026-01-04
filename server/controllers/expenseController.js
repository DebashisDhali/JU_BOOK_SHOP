const asyncHandler = require('express-async-handler');
const Expense = require('../models/Expense');

// @desc    Create new expense
// @route   POST /api/expenses
// @access  Private/Admin
const createExpense = asyncHandler(async (req, res) => {
    const { title, amount, category, description } = req.body;

    const expense = await Expense.create({
        title,
        amount,
        category,
        description,
        recordedBy: req.user._id,
    });

    if (expense) {
        res.status(201).json(expense);
    } else {
        res.status(400);
        throw new Error('Invalid expense data');
    }
});

// @desc    Get all expenses
// @route   GET /api/expenses
// @access  Private/Admin
const getExpenses = asyncHandler(async (req, res) => {
    const expenses = await Expense.find({}).sort({ date: -1 });
    res.json(expenses);
});

module.exports = { createExpense, getExpenses };
