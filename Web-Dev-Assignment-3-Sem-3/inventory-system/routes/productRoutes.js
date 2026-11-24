const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  adjustStock,
  deleteProduct,
  getLowStock,
  getCategorySummary,
} = require("../controllers/productController");
const validateObjectId = require("../middleware/validateObjectId");
const validateStockChange = require("../middleware/validateStockChange");

// NOTE: static routes MUST come before "/:id" or they get treated as ids
router.get("/low-stock", getLowStock);
router.get("/summary", getCategorySummary);

router.route("/").get(getProducts).post(createProduct);

router
  .route("/:id")
  .get(validateObjectId, getProductById)
  .put(validateObjectId, updateProduct)
  .delete(validateObjectId, deleteProduct);

router.patch("/:id/stock", validateObjectId, validateStockChange, adjustStock);

module.exports = router;
