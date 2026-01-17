const router = require('express').Router();
const Bill = require('../models/Bill');
const Counter = require('../models/Counter');

// Helper: Financial Year
const getFinancialYear = () => {
  const today = new Date();
  const month = today.getMonth(); 
  const year = today.getFullYear();
  const startYear = month >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  return `${startYear.toString().slice(-2)}${endYear.toString().slice(-2)}`;
};

// 1. CREATE BILL (Standard)
router.post('/create', async (req, res) => {
  try {
    const { customer, items, invoiceDate, orderDate, paymentMode, amountInWords } = req.body;

    // A. INVOICE NO (Resets Yearly)
    const currentFY = getFinancialYear();
    let invCounter = await Counter.findOne({ id: 'invoiceNo' });
    if (!invCounter) {
      invCounter = await Counter.create({ id: 'invoiceNo', financialYear: currentFY, seq: 0 });
    } else if (invCounter.financialYear !== currentFY) {
      invCounter.financialYear = currentFY;
      invCounter.seq = 0;
    }
    invCounter.seq += 1;
    await invCounter.save();
    const finalInvoiceNo = Number(`${invCounter.financialYear}${invCounter.seq.toString().padStart(2, '0')}`);

    // B. GLOBAL ORDER NO (Lifetime)
    let globalCounter = await Counter.findOne({ id: 'globalOrder' });
    if (!globalCounter) globalCounter = await Counter.create({ id: 'globalOrder', seq: 0 });
    globalCounter.seq += 1;
    await globalCounter.save();

    // C. MATH
    const grandTotal = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const taxableValue = (grandTotal / 1.03);
    const totalTax = grandTotal - taxableValue;

    const newBill = new Bill({
      invoiceNo: finalInvoiceNo,
      globalOrderNo: globalCounter.seq,
      status: 'ACTIVE',
      invoiceDate,
      orderDate,
      customer,
      items,
      grandTotal,
      taxableValue: taxableValue.toFixed(2),
      cgstAmount: (totalTax / 2).toFixed(2),
      sgstAmount: (totalTax / 2).toFixed(2),
      amountInWords,
      paymentMode
    });

    await newBill.save();
    res.status(201).json(newBill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. CANCEL BILL (Soft Delete)
router.put('/cancel/:invoiceNo', async (req, res) => {
  try {
    const bill = await Bill.findOneAndUpdate(
      { invoiceNo: req.params.invoiceNo },
      { status: 'CANCELLED' },
      { new: true }
    );
    if(!bill) return res.status(404).json({msg: "Bill not found"});
    res.json(bill);
  } catch (err) { res.status(500).json(err); }
});

// 3. GET HISTORY (Last 10 Bills)
router.get('/history', async (req, res) => {
  try {
    // Sort by createdAt descending (newest first), limit 10
    const bills = await Bill.find().sort({ createdAt: -1 }).limit(10);
    res.json(bills);
  } catch (err) { res.status(500).json(err); }
});

// 4. SEARCH (Include Status)
router.get('/search/:invoiceNo', async (req, res) => {
    try {
      const bill = await Bill.findOne({ invoiceNo: req.params.invoiceNo });
      res.json(bill); 
    } catch (err) { res.status(500).json(err); }
});

// 5. GET BY ID
router.get('/:id', async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id);
        res.json(bill);
    } catch (err) { res.status(500).json(err); }
});

module.exports = router;