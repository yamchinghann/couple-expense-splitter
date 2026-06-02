# Couple Expense Splitter

A small React app for tracking couple trip expenses and calculating who owes whom at the end of the trip.

Repository: <https://github.com/yamchinghann/couple-expense-splitter.git>

## Features

- Add expenses with item name, amount, payer, and split type.
- Supports shared 50/50, custom amount splits, and individual liability.
- Shows total expenses, advance payments, and final settlement.
- Stores expenses in browser `localStorage`.
- Includes sample test data for quick checking.
- Built with React, Vite, Tailwind CSS, and lucide-react icons.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Structure

```text
.
├── index.html
├── package.json
├── src/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tailwind.config.js
└── vite.config.js
```

## Notes

- The app is frontend-only and does not require a backend or database.
- Expense data is saved per browser/device through `localStorage`.
- The current display currency is USD.
