const router = require('express').Router();

router.post('/login', (req, res) => {
  const { password } = req.body;
  
  // Check against the hidden environment variable
  if (password === process.env.ADMIN_PASSWORD) {
    res.json({ success: true, message: "Welcome Boss" });
  } else {
    res.status(401).json({ success: false, message: "Wrong Password" });
  }
});

module.exports = router;