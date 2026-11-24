const Product = require("../models/Product");

const httpError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Fields allowed for sorting
const SORTABLE = ["name", "sku", "category", "price", "quantity", "createdAt", "updatedAt"];

// POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

// GET /api/products?category=&supplier=&minPrice=&maxPrice=&inStock=&search=&sort=&page=&limit=
exports.getProducts = async (req, res, next) => {
  try {
    const { category, supplier, minPrice, maxPrice, inStock, search, sort } = req.query;

    // ---- Filtering ----
    const filter = {};
    if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
    if (supplier) filter.supplier = new RegExp(escapeRegex(supplier), "i");
    if (search) filter.name = new RegExp(escapeRegex(search), "i");
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (inStock === "true") filter.quantity = { $gt: 0 };
    if (inStock === "false") filter.quantity = 0;

    // ---- Sorting (e.g. sort=price or sort=-price,name) ----
    let sortBy = { createdAt: -1 };
    if (sort) {
      const parsed = {};
      sort.split(",").forEach((field) => {
        const desc = field.startsWith("-");
        const key = field.replace(/^-/, "");
        if (SORTABLE.includes(key)) parsed[key] = desc ? -1 : 1;
      });
      if (Object.keys(parsed).length) sortBy = parsed;
    }

    // ---- Pagination ----
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter).sort(sortBy).skip(skip).limit(limit),
    ]);

    res.json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      count: products.length,
      products,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) throw httpError("Product not found", 404);
    res.json(product);
  } catch (err) {
    next(err);
  }
};

// PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) throw httpError("Product not found", 404);
    res.json(product);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/products/:id/stock   { "change": 10 } = restock, { "change": -3 } = sale
exports.adjustStock = async (req, res, next) => {
  try {
    const { change } = req.body;

    // Atomic update: for a sale, only update if enough stock exists
    const filter = { _id: req.params.id };
    if (change < 0) filter.quantity = { $gte: Math.abs(change) };

    const product = await Product.findOneAndUpdate(
      filter,
      { $inc: { quantity: change } },
      { new: true, runValidators: true }
    );

    if (!product) {
      const exists = await Product.exists({ _id: req.params.id });
      if (!exists) throw httpError("Product not found", 404);
      throw httpError("Insufficient stock for this sale", 400);
    }

    res.json({ message: "Stock updated", product });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw httpError("Product not found", 404);
    res.json({ message: "Product deleted", id: product.id });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/low-stock   (quantity <= reorderLevel)
exports.getLowStock = async (req, res, next) => {
  try {
    const raw = await Product.aggregate([
      { $match: { $expr: { $lte: ["$quantity", "$reorderLevel"] } } },
      { $sort: { quantity: 1 } },
    ]);

    // aggregate() returns plain objects (no virtuals), so add them manually
    const lowStockItems = raw.map((p) => ({
      ...p,
      stockValue: p.price * p.quantity,
      id: p._id.toString(),
    }));

    res.json({ count: lowStockItems.length, lowStockItems });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/summary   (category-wise aggregation)
exports.getCategorySummary = async (req, res, next) => {
  try {
    const summary = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          totalItems: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" },
          totalStockValue: { $sum: { $multiply: ["$price", "$quantity"] } },
          avgPrice: { $avg: "$price" },
        },
      },
      { $sort: { totalStockValue: -1 } },
    ]);

    res.json({ categories: summary.length, summary });
  } catch (err) {
    next(err);
  }
};
