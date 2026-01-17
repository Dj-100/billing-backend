const mongoose = require('mongoose');

const BillSchema = new mongoose.Schema({
  invoiceNo: { type: Number, required: true },
  globalOrderNo: { type: Number },
  status: { type: String, enum: ['ACTIVE', 'CANCELLED'], default: 'ACTIVE' },

  invoiceDate: { type: Date, required: true },
  orderDate: { type: Date },

  customer: {
    name: String,
    phone: String,
    address: String,
    gstin: String
  },
  
  items: [
    {
      srNo: Number,
      particulars: String,
      purity: String, // <--- ADDED PURITY
      grossWeight: Number,
      netWeight: Number,
      rate: Number,
      amount: Number
    }
  ],
  
  grandTotal: Number,
  taxableValue: Number,
  cgstAmount: Number,
  sgstAmount: Number,
  amountInWords: String,
  paymentMode: String
}, { timestamps: true });

module.exports = mongoose.model('Bill', BillSchema);