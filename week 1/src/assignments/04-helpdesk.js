import { z } from 'zod';
import { prompt, text } from '../schemas.js';

const policies = new Map([
  ['attendance', 'Students must maintain a minimum attendance of 75%.'],
  ['examination', 'End-term examinations begin on December 15.'],
  ['fees', 'The semester fee payment deadline is December 5.'],
  ['library', 'The library is open from 8 AM to 10 PM.'],
  ['assignments', 'Late submissions carry a penalty of 10% per day.'],
  ['scholarship', 'Students with a CGPA above 9 are eligible to apply for a merit scholarship.'],
]);

export const helpdesk = {
  path: '/helpdesk/chat',
  schema: prompt,
  tools: [{
    name: 'get_university_information',
    description: 'Look up one topic: attendance, examination, fees, library, assignments, scholarship.',
    schema: z.object({ topic: text }),
    run: ({ topic }) => ({ information: policies.get(topic.trim().toLowerCase()) ?? null }),
  }],
  requiresTool: true,
  instructions: `Use the lookup tool for each relevant university topic, including multiple calls for combined questions.
Map paraphrases to known topics. If the lookup has no answer, say the information is unavailable.
Ground university claims in the lookup data and distinguish eligibility to apply from guaranteed approval.`,
};
