import { useEffect, useMemo, useState } from 'react';
import { CircleDollarSign, Plus, ReceiptText, Trash2, UsersRound } from 'lucide-react';

const STORAGE_KEY = 'couples-expense-splitter:v1';

const people = ['Me', 'Partner'];

const splitTypes = [
  { value: 'shared', label: 'Shared 50/50' },
  { value: 'custom', label: 'Custom Split' },
  { value: 'individual', label: 'Individual' },
];

const initialForm = {
  itemName: '',
  amount: '',
  paidBy: 'Me',
  splitType: 'shared',
  customMe: '',
  customPartner: '',
  liabilityOwner: 'Me',
};

const sampleExpenses = [
  {
    id: 'sample-hotel',
    itemName: 'Hotel',
    amount: 186.01,
    paidBy: 'Me',
    splitType: 'shared',
    liabilities: { Me: 93.005, Partner: 93.005 },
  },
  {
    id: 'sample-angpao',
    itemName: 'Angpao',
    amount: 300,
    paidBy: 'Partner',
    splitType: 'custom',
    liabilities: { Me: 120, Partner: 180 },
  },
  {
    id: 'sample-salted-chicken',
    itemName: 'Salted Chicken',
    amount: 36,
    paidBy: 'Partner',
    splitType: 'individual',
    liabilities: { Me: 0, Partner: 36 },
  },
  {
    id: 'sample-kaya-puff',
    itemName: 'Kaya Puff',
    amount: 13,
    paidBy: 'Partner',
    splitType: 'individual',
    liabilities: { Me: 0, Partner: 13 },
  },
  {
    id: 'sample-kopi',
    itemName: 'Kopi',
    amount: 26,
    paidBy: 'Me',
    splitType: 'individual',
    liabilities: { Me: 26, Partner: 0 },
  },
];

function money(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getLiabilities(form) {
  const amount = Number(form.amount);

  if (form.splitType === 'shared') {
    return { Me: amount / 2, Partner: amount / 2 };
  }

  if (form.splitType === 'custom') {
    return {
      Me: Number(form.customMe),
      Partner: Number(form.customPartner),
    };
  }

  return {
    Me: form.liabilityOwner === 'Me' ? amount : 0,
    Partner: form.liabilityOwner === 'Partner' ? amount : 0,
  };
}

function calculateSummary(expenses) {
  const summary = {
    totalExpenses: 0,
    advances: { Me: 0, Partner: 0 },
    liabilities: { Me: 0, Partner: 0 },
    balances: { Me: 0, Partner: 0 },
  };

  for (const expense of expenses) {
    summary.totalExpenses += expense.amount;
    summary.advances[expense.paidBy] += expense.amount;
    summary.liabilities.Me += expense.liabilities.Me;
    summary.liabilities.Partner += expense.liabilities.Partner;
  }

  for (const person of people) {
    summary.balances[person] = summary.liabilities[person] - summary.advances[person];
  }

  return summary;
}

function getSettlementText(summary) {
  const meBalance = summary.balances.Me;
  const rounded = Math.round(Math.abs(meBalance) * 100) / 100;

  if (rounded === 0) {
    return 'All settled up';
  }

  if (meBalance > 0) {
    return `Me owes Partner ${money(rounded)}`;
  }

  return `Partner owes Me ${money(rounded)}`;
}

function StatCard({ icon: Icon, label, value, accent = 'text-emerald-700' }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-100 ${accent}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-stone-500">{label}</p>
          <p className="truncate text-xl font-semibold text-stone-950">{value}</p>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [expenses, setExpenses] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const summary = useMemo(() => calculateSummary(expenses), [expenses]);
  const settlementText = useMemo(() => getSettlementText(summary), [summary]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const submitExpense = (event) => {
    event.preventDefault();
    const amount = Number(form.amount);

    if (!form.itemName.trim()) {
      setError('Add an item name.');
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }

    const liabilities = getLiabilities(form);
    const liabilityTotal = liabilities.Me + liabilities.Partner;

    if (form.splitType === 'custom' && Math.abs(liabilityTotal - amount) > 0.005) {
      setError('Custom split must equal the full amount.');
      return;
    }

    setExpenses((current) => [
      {
        id: crypto.randomUUID(),
        itemName: form.itemName.trim(),
        amount,
        paidBy: form.paidBy,
        splitType: form.splitType,
        liabilities,
      },
      ...current,
    ]);
    setForm(initialForm);
  };

  const deleteExpense = (id) => {
    setExpenses((current) => current.filter((expense) => expense.id !== id));
  };

  const loadSample = () => {
    setExpenses(sampleExpenses);
    setError('');
  };

  return (
    <main className="min-h-screen bg-[#f5f7f4] px-4 py-5 text-stone-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-5">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">Couples trip ledger</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-950 sm:text-4xl">Expense Splitter</h1>
          </div>
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-emerald-500 hover:text-emerald-700"
          >
            <ReceiptText size={18} aria-hidden="true" />
            Load test data
          </button>
        </header>

        <section className="grid gap-3 sm:grid-cols-3">
          <StatCard icon={CircleDollarSign} label="Total Shared Expenses" value={money(summary.totalExpenses)} />
          <StatCard
            icon={UsersRound}
            label="Advance Payments"
            value={`Me ${money(summary.advances.Me)} / Partner ${money(summary.advances.Partner)}`}
            accent="text-sky-700"
          />
          <div className="rounded-lg border border-emerald-200 bg-emerald-900 p-4 text-white shadow-sm">
            <p className="text-sm font-medium text-emerald-100">Final Settlement</p>
            <p className="mt-2 text-2xl font-bold tracking-tight">{settlementText}</p>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
          <section className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Plus className="text-emerald-700" size={20} aria-hidden="true" />
              <h2 className="text-lg font-semibold">Add Expense</h2>
            </div>

            <form className="grid gap-4" onSubmit={submitExpense}>
              <label className="grid gap-1.5">
                <span className="text-sm font-medium text-stone-700">Item Name</span>
                <input
                  value={form.itemName}
                  onChange={(event) => updateField('itemName', event.target.value)}
                  className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  placeholder="Dinner, hotel, tickets"
                />
              </label>

              <label className="grid gap-1.5">
                <span className="text-sm font-medium text-stone-700">Amount</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(event) => updateField('amount', event.target.value)}
                  className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  placeholder="0.00"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <label className="grid gap-1.5">
                  <span className="text-sm font-medium text-stone-700">Paid By</span>
                  <select
                    value={form.paidBy}
                    onChange={(event) => updateField('paidBy', event.target.value)}
                    className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  >
                    {people.map((person) => (
                      <option key={person}>{person}</option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-1.5">
                  <span className="text-sm font-medium text-stone-700">Split Type</span>
                  <select
                    value={form.splitType}
                    onChange={(event) => updateField('splitType', event.target.value)}
                    className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  >
                    {splitTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {form.splitType === 'custom' && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  <label className="grid gap-1.5">
                    <span className="text-sm font-medium text-stone-700">Me Liability</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.customMe}
                      onChange={(event) => updateField('customMe', event.target.value)}
                      className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="0.00"
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-sm font-medium text-stone-700">Partner Liability</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.customPartner}
                      onChange={(event) => updateField('customPartner', event.target.value)}
                      className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="0.00"
                    />
                  </label>
                </div>
              )}

              {form.splitType === 'individual' && (
                <label className="grid gap-1.5">
                  <span className="text-sm font-medium text-stone-700">Liability</span>
                  <select
                    value={form.liabilityOwner}
                    onChange={(event) => updateField('liabilityOwner', event.target.value)}
                    className="h-11 rounded-lg border border-stone-300 bg-white px-3 text-stone-950 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                  >
                    {people.map((person) => (
                      <option key={person}>{person}</option>
                    ))}
                  </select>
                </label>
              )}

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200"
              >
                <Plus size={18} aria-hidden="true" />
                Add Expense
              </button>
            </form>
          </section>

          <section className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
            <div className="border-b border-stone-200 p-4">
              <h2 className="text-lg font-semibold">Expense List</h2>
            </div>

            {expenses.length === 0 ? (
              <div className="grid min-h-64 place-items-center p-6 text-center">
                <div>
                  <ReceiptText className="mx-auto text-stone-400" size={36} aria-hidden="true" />
                  <p className="mt-3 font-semibold text-stone-700">No expenses yet</p>
                  <p className="mt-1 text-sm text-stone-500">Add the first trip item to start the balance.</p>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-stone-200">
                {expenses.map((expense) => (
                  <article key={expense.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="truncate text-base font-semibold">{expense.itemName}</h3>
                        <span className="rounded-md bg-stone-100 px-2 py-1 text-xs font-semibold text-stone-600">
                          {splitTypes.find((type) => type.value === expense.splitType)?.label}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-stone-600">
                        {money(expense.amount)} paid by {expense.paidBy}
                      </p>
                      <p className="mt-1 text-sm text-stone-500">
                        Liability: Me {money(expense.liabilities.Me)} / Partner {money(expense.liabilities.Partner)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteExpense(expense.id)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-300 text-stone-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      aria-label={`Delete ${expense.itemName}`}
                      title="Delete"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default App;
