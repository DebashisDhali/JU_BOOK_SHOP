const mongoose = require('mongoose');

const saleSchema = mongoose.Schema({
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    barcode: { type: String, required: true },
    quantity: { type: Number, required: true, default: 1 },
    sellingPrice: { type: Number, required: true },
    buyingPrice: { type: Number, required: true }, // Snapshot for profit calc
    totalAmount: { type: Number, required: true },
    soldBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
    timestamps: true
});

module.exports = mongoose.model('Sale', saleSchema);
