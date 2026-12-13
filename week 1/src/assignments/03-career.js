import { z } from 'zod';
import { text } from '../schemas.js';

export const career = {
  path: '/career/analyze',
  schema: z.object({
    targetRole: text,
    currentSkills: z.array(text),
    experienceLevel: text,
    location: text,
  }),
  tools: ['search'],
  requiresSearch: true,
  instructions: `Research recent job requirements for the target role and location using Tavily before making market claims.
Summarize observed market requirements, existing strengths, prioritized skill gaps, a four-week plan, and project ideas.
Cite only URLs actually retrieved. If the evidence is sparse, say so. Do not invent vacancies, statistics or sources.`,
};
