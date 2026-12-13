import { z } from 'zod';
import { prompt, text } from '../schemas.js';

const expenses = [
  ['food', 450], ['travel', 1200], ['shopping', 2500], ['food', 800],
  ['entertainment', 1500], ['travel', 600], ['food', 950], ['shopping', 3000],
  ['utilities', 1800], ['entertainment', 700],
];
const budget = 20000;
const breakdown = Object.fromEntries(Map.groupBy(expenses, ([category]) => category)
  .entries().map(([category, entries]) => [
    category, entries.reduce((sum, [, amount]) => sum + amount, 0),
  ]));
const total = Object.values(breakdown).reduce((sum, amount) => sum + amount, 0);

export const expense = {
  path: '/expenses/chat',
  schema: prompt,
  requiresTool: true,
  tools: [
    {
      name: 'get_total_expenses', description: 'Total recorded monthly spending in INR.',
      schema: z.object({}), run: () => ({ total }),
    },
    {
      name: 'get_category_expenses', description: 'Recorded spending for a named category in INR.',
      schema: z.object({ category: text }),
      run: ({ category }) => {
        const normalized = category.trim().toLowerCase();
        return { category: normalized, amount: Object.hasOwn(breakdown, normalized) ? breakdown[normalized] : null };
      },
    },
    {
      name: 'get_expense_breakdown', description: 'Spending by recorded category in INR.',
      schema: z.object({}), run: () => breakdown,
    },
    {
      name: 'get_budget_status', description: 'Monthly budget, spending and balance. Pass a proposed purchase to calculate its impact.',
      schema: z.object({ proposedAmount: z.number().nonnegative().optional().describe('Proposed spend in INR') }),
      run: ({ proposedAmount = null }) => ({
        budget, total, remaining: budget - total,
        ...(proposedAmount === null ? {} : {
          balanceAfterPurchase: budget - total - proposedAmount,
          amountOverBudget: Math.max(0, proposedAmount - (budget - total)),
        }),
      }),
    },
  ],
  instructions: `Use tools for all figures and base suggestions on the spending breakdown.
Use all tools needed for combined questions. For proposed spending, pass the amount to the budget tool.
A null category amount means there is no recorded category. All amounts are in INR.`,
};
