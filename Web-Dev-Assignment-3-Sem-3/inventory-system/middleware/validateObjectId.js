const mongoose = require("mongoose");

// Rejects invalid MongoDB ids before they hit the controller
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: `Invalid product id: ${req.params.id}` });
  }
  next();
};

module.exports = validateObjectId;
