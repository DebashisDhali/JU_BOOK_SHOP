const asyncHandler = require('express-async-handler');
const Sale = require('../models/Sale');
const Book = require('../models/Book');
const Expense = require('../models/Expense');
const mongoose = require('mongoose');

// @desc    Get dashboard stats
// @route   GET /api/analytics/stats
// @access  Private
const getStats = asyncHandler(async (req, res) => {
    const totalSalesDocs = await Sale.find({});
    const totalBooks = await Book.countDocuments();
    const lowStockBooks = await Book.countDocuments({ currentStock: { $lt: 5 } });
    const totalExpensesDocs = await Expense.find({});

    const totalRevenue = totalSalesDocs.reduce((acc, item) => acc + item.totalAmount, 0);
    const totalProfit = totalSalesDocs.reduce((acc, item) => acc + (item.sellingPrice - item.buyingPrice) * item.quantity, 0);
    const totalExpenses = totalExpensesDocs.reduce((acc, item) => acc + item.amount, 0);
    const netProfit = totalProfit - totalExpenses;

    res.json({
        totalRevenue,
        totalProfit,
        totalExpenses,
        netProfit,
        totalBooks,
        lowStockBooks,
        totalSalesCount: totalSalesDocs.length,
        isStaffView: false
    });
});

// @desc    Get sales trend (last 30 days)
// @route   GET /api/analytics/trend
// @access  Private
const getSalesTrend = asyncHandler(async (req, res) => {
    const { period = 'daily' } = req.query;
    const format = period === 'monthly' ? "%Y-%m" : "%Y-%m-%d";

    const sales = await Sale.aggregate([
        { $match: {} },
        {
            $group: {
                _id: { $dateToString: { format: format, date: "$createdAt" } },
                totalSales: { $sum: "$totalAmount" },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: -1 } },
        { $limit: 30 }
    ]);

    res.json(sales.reverse()); // Show in chronological order on chart
});

// @desc    Get top selling books
// @route   GET /api/analytics/top-books
// @access  Private
const getTopBooks = asyncHandler(async (req, res) => {
    const topBooks = await Sale.aggregate([
        { $match: {} },
        {
            $group: {
                _id: "$book",
                totalSold: { $sum: "$quantity" },
                revenue: { $sum: "$totalAmount" }
            }
        },
        { $sort: { totalSold: -1 } },
        { $limit: 10 },
        {
            $lookup: {
                from: "books",
                localField: "_id",
                foreignField: "_id",
                as: "bookDetails"
            }
        },
        { $unwind: "$bookDetails" },
        {
            $project: {
                title: "$bookDetails.title",
                totalSold: 1,
                revenue: 1
            }
        }
    ]);

    res.json(topBooks);
});

module.exports = { getStats, getSalesTrend, getTopBooks };
