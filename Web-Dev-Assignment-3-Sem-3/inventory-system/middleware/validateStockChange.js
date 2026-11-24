// Validates body of PATCH /:id/stock  ->  { "change": 10 } or { "change": -5 }
const validateStockChange = (req, res, next) => {
  const { change } = req.body;

  if (typeof change !== "number" || !Number.isInteger(change)) {
    return res.status(400).json({ message: "'change' must be an integer (positive = restock, negative = sale)" });
  }
  if (change === 0) {
    return res.status(400).json({ message: "'change' cannot be 0" });
  }
  next();
};

module.exports = validateStockChange;
