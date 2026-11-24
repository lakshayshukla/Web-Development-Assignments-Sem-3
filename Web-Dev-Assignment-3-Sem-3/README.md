# Inventory and Data Management System

A RESTful backend for managing a store/warehouse product catalogue, built with **Node.js, Express.js, MongoDB and Mongoose**.
It supports full CRUD, filtering, sorting, pagination, safe stock adjustment, and inventory reports using MongoDB aggregation pipelines.

> Course: Web Dev III | Unit 3 | CO3 | Assignment 3

## Features

- Mongoose schema with field-level validation (required, min/max, unique SKU, regex, integer quantity)
- Virtual field `stockValue` (price x quantity)
- Complete CRUD for products
- Query-string filtering, sorting and pagination
- Atomic stock restock/sale operation (stock can never go negative)
- Low-stock alert report (aggregation)
- Category-wise inventory summary (aggregation)
- Centralized error handling and input validation middleware
- Environment variables via dotenv

## Tech Stack

Node.js, Express.js, MongoDB, Mongoose, dotenv

## Project Structure

```
inventory-system/
├── config/db.js                    # MongoDB connection
├── controllers/productController.js
├── middleware/
│   ├── errorHandler.js             # 404 + centralized error handler
│   ├── validateObjectId.js
│   └── validateStockChange.js
├── models/Product.js               # Mongoose schema
├── routes/productRoutes.js
├── seed.js                         # Sample data (12 products)
├── server.js
├── .env.example
└── package.json
```

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally (or a MongoDB Atlas URI)

### Installation

```bash
git clone <your-repo-url>
cd inventory-system
npm install
```

Create a `.env` file (copy from `.env.example`):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/inventory_db
```

Load sample data (optional) and start the server:

```bash
npm run seed
npm start
```

Server runs at `http://localhost:5000`.

> Windows PowerShell users: if you get a "running scripts is disabled" error, use `npm.cmd` instead of `npm`, or use Command Prompt.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/products` | Create a product |
| GET | `/api/products` | Get all products (filter, sort, paginate) |
| GET | `/api/products/:id` | Get a single product |
| PUT | `/api/products/:id` | Update product details |
| PATCH | `/api/products/:id/stock` | Adjust stock (restock / sale) |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/products/low-stock` | Products where quantity <= reorderLevel |
| GET | `/api/products/summary` | Category-wise inventory summary |

### Query parameters for `GET /api/products`

| Param | Example | Description |
|-------|---------|-------------|
| `category` | `category=Electronics` | Filter by category |
| `supplier` | `supplier=dell` | Filter by supplier (partial match) |
| `search` | `search=pen` | Search by product name |
| `minPrice`, `maxPrice` | `minPrice=500&maxPrice=5000` | Price range |
| `inStock` | `inStock=true` | In-stock / out-of-stock |
| `sort` | `sort=-price,name` | Sort (prefix `-` for descending) |
| `page`, `limit` | `page=2&limit=5` | Pagination (default 1 / 10) |

Example: `GET /api/products?category=Electronics&sort=-price&page=1&limit=5`

### Sample request bodies

**Create product** (`POST /api/products`)
```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 40,
  "reorderLevel": 20,
  "supplier": "Cello Pens"
}
```

**Adjust stock** (`PATCH /api/products/:id/stock`)
```json
{ "change": 10 }
```
Positive = restock, negative = sale. A sale larger than available stock returns `400 Insufficient stock`.

### Error responses

| Status | When |
|--------|------|
| 400 | Validation failed / invalid id / insufficient stock |
| 404 | Product or route not found |
| 409 | Duplicate SKU |

## Screenshots

| API | Screenshot |
|-----|-----------|
| GET all products | ![GET all](screenshots/01-get-all.png) |
| POST create | ![POST](screenshots/02-post.png) |
| PUT update | ![PUT](screenshots/03-put.png) |
| DELETE | ![DELETE](screenshots/04-delete.png) |
| Low-stock report | ![Low stock](screenshots/05-low-stock.png) |
| Category summary | ![Summary](screenshots/06-summary.png) |
| PATCH stock | ![PATCH](screenshots/07-patch-stock.png) |

## Author

Lakshay Shukla (Roll No: 2501660031)
