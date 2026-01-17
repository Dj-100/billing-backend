const mongoose = require('mongoose');

const CounterSchema = new mongoose.Schema({
  id: { type: String, required: true }, // 'invoiceNo'
  financialYear: { type: String },      // e.g. "2526"
  seq: { type: Number, default: 0 }     // The running number (1, 2, 3...)
});

module.exports = mongoose.model('Counter', CounterSchema);