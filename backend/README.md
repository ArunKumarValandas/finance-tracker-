## Coin Care Backend (Node.js + Express + MySQL)

This backend powers the Coin Care finance tracker React frontend in `coin-care-cosmos-main`.

It exposes REST APIs to create and fetch transactions and stores them in a MySQL database.

### 1. Prerequisites

- Node.js 18+ installed
- MySQL server running locally

### 2. Install dependencies

From the project root (where this `backend` folder lives):

```bash
cd backend
npm install
```

### 3. Configure the database

1. Copy the example env file:

```bash
cd backend
cp .env.example .env
```

2. Edit `.env` and set your MySQL credentials:

- `DB_HOST` – usually `localhost`
- `DB_PORT` – usually `3306`
- `DB_USER` – MySQL user
- `DB_PASSWORD` – MySQL password
- `DB_NAME` – database name (defaults to `coin_care_db`)

On first start the server will:

- Create the database if it does not exist
- Create a `transactions` table with columns:
  - `id` (auto-increment primary key)
  - `description` (string)
  - `amount` (decimal)
  - `type` (`income` or `expense`)
  - `category` (salary, freelance, food, transport, entertainment, shopping, bills, health, education, other)
  - `date` (date)
  - `created_at` (timestamp)

### 4. Run the backend server

```bash
cd backend
npm run dev   # or: npm start
```

By default the API runs on `http://localhost:4000`.

Main endpoints:

- `GET /api/transactions` – list all stored transactions
- `POST /api/transactions` – create a transaction

Example JSON body for `POST /api/transactions`:

```json
{
  "description": "Grocery Store",
  "amount": 42.5,
  "type": "expense",
  "category": "food",
  "date": "2026-03-11"
}
```

### 5. Connect the frontend to the backend

The React frontend in `coin-care-cosmos-main` should:

- Load existing transactions with `GET http://localhost:4000/api/transactions`
- Send new transactions with `POST http://localhost:4000/api/transactions`

In a typical integration:

- The "Add Transaction" form submits a `POST` request to `/api/transactions`
- After a successful response, the new transaction is added to UI state or the list is re-fetched with `GET /api/transactions`

Make sure both the frontend dev server (Vite, default `http://localhost:5173`) and the backend (`http://localhost:4000`) are running simultaneously.

