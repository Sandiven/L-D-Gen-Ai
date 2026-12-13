import 'dotenv/config';
import { createAi } from './ai.js';
import { createApp } from './app.js';

const port = Number(process.env.PORT || 3000);
const authSettings = ['GEMINI_API_KEY', 'GEMINI_MODEL', 'TAVILY_API_KEY'];
const missing = authSettings.filter((name) => !process.env[name]);
if (missing.length > 0) console.warn('Missing configuration:', missing.join(', '));

createApp(createAi(process.env)).listen(port, '127.0.0.1', () => {
  console.info(`Week 1 API listening at http://127.0.0.1:${port}`);
});
