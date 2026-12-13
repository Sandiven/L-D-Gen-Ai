import { z } from 'zod';
import { prompt, text } from '../schemas.js';

const products = [
  { id: 1, name: 'Lenovo IdeaPad', category: 'laptop', price: 45000, stock: 8, ram: '8GB' },
  { id: 2, name: 'ASUS Vivobook', category: 'laptop', price: 55000, stock: 5, ram: '16GB' },
  { id: 3, name: 'MacBook Air', category: 'laptop', price: 90000, stock: 3, ram: '16GB' },
  { id: 4, name: 'Dell Inspiron', category: 'laptop', price: 60000, stock: 0, ram: '16GB' },
  { id: 5, name: 'Logitech Mouse', category: 'accessories', price: 1500, stock: 20 },
  { id: 6, name: 'Mechanical Keyboard', category: 'accessories', price: 3500, stock: 12 },
];
const normalize = (value) => value.trim().toLowerCase();
const findProduct = (name) => products.find((product) => normalize(product.name) === normalize(name));
const nameSchema = z.object({ productName: text });

export const shopping = {
  path: '/shopping/chat',
  schema: prompt,
  tools: [
    {
      name: 'search_product', description: 'Find a store product by its full name, including price, stock and specs.',
      schema: nameSchema, run: ({ productName }) => ({ product: findProduct(productName) ?? null }),
    },
    {
      name: 'filter_products', description: 'Filter the store catalogue by category (laptop or accessories), inclusive price and minimum RAM.',
      schema: z.object({
        category: text,
        maxPrice: z.number().nonnegative().optional(),
        minRamGB: z.number().positive().optional(),
      }),
      run: ({ category, maxPrice, minRamGB }) => products.filter((product) =>
        product.category === normalize(category)
        && (maxPrice === undefined || product.price <= maxPrice)
        && (minRamGB === undefined || (product.ram && Number.parseInt(product.ram, 10) >= minRamGB)),
      ),
    },
    {
      name: 'check_stock', description: 'Check store availability by full product name.',
      schema: nameSchema, run: ({ productName }) => {
        const product = findProduct(productName);
        return { stock: product?.stock ?? null, available: Boolean(product?.stock) };
      },
    },
    'search',
  ],
  instructions: `Use catalogue tools for all store facts. All store prices are in INR.
Disclose zero stock and never recommend unavailable items as buyable now.
Use Tavily only for requested current market information or comparisons. Cite actual retrieved URLs.
Report store and external offers separately. Disclose uncertainty when model IDs or configurations are missing.
For bundles, check all relevant categories and stay within the total budget. Answer general questions directly.`,
};
