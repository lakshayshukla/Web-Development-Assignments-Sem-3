# Inventory & Data Management System

Node.js + Express + MongoDB (Mongoose) + dotenv

## Setup
1. Install MongoDB locally (or use Atlas and put the URI in `.env`)
2. `npm install`
3. `npm run seed`   (optional - adds 12 sample products)
4. `npm start`      (server on http://localhost:5000)

## Endpoints
| Method | URL | Description |
|--------|-----|-------------|
| POST   | /api/products | Create product |
| GET    | /api/products | List (filter, sort, paginate) |
| GET    | /api/products/:id | Single product |
| PUT    | /api/products/:id | Update product details |
| PATCH  | /api/products/:id/stock | Body `{ "change": 10 }` restock, `{ "change": -3 }` sale |
| DELETE | /api/products/:id | Delete product |
| GET    | /api/products/low-stock | quantity <= reorderLevel |
| GET    | /api/products/summary | Category-wise aggregation |

### Query params for GET /api/products
`category`, `supplier`, `search`, `minPrice`, `maxPrice`, `inStock=true|false`,
`sort=-price,name`, `page=1`, `limit=10`

Example: `/api/products?category=Electronics&minPrice=500&sort=-price&page=1&limit=5`

### Sample POST body
```json
{ "name": "Gel Pen Pack of 15", "sku": "STNY-PN-713", "category": "Stationery",
  "price": 120, "quantity": 40, "reorderLevel": 20, "supplier": "Cello Pens" }
```
