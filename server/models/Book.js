const mongoose = require('mongoose');

const bookSchema = mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    publisher: { type: String, required: true },
    category: { type: String, required: true },
    buyingPrice: { type: Number, required: true },
    minSellingPrice: { type: Number, required: true },
    maxSellingPrice: { type: Number, required: true }, // Optional: could be just sellingPrice
    sellingPrice: { type: Number, required: true }, // Current selling price
    currentStock: { type: Number, required: true, default: 0 },
    supplier: { type: String, required: true },
    barcode: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' }, // Who added it
}, {
    timestamps: true
});

module.exports = mongoose.model('Book', bookSchema);
