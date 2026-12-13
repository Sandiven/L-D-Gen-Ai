import express from 'express';
import { assignments } from './routes.js';

export function createApp(ai) {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  for (const assignment of assignments) {
    app.post(assignment.path, async (req, res) => {
      const input = assignment.schema.safeParse(req.body);
      if (!input.success) {
        return res.status(400).json({ error: 'Invalid request', fields: input.error.issues.map((issue) => issue.path.join('.')) });
      }

      try {
        const output = await (assignment.run
          ? assignment.run(input.data, ai)
          : ai.runAgent(assignment, input.data));
        if (typeof output !== 'string' || !output.trim()) throw new Error('Empty AI response');
        return res.json({ response: output.trim() });
      } catch {
        console.error(`[upstream] ${assignment.path} could not complete the request`);
        return res.status(502).json({ error: 'AI service or required search is unavailable' });
      }
    });
  }

  app.use((error, _req, res, next) => {
    if (error.status === 400) return res.status(400).json({ error: 'Malformed JSON request' });
    if (error.status === 413) return res.status(413).json({ error: 'Request body is too large' });
    return next(error);
  });
  return app;
}
