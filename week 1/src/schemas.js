import { z } from 'zod';

export const text = z.string().trim().min(1);
export const prompt = z.object({ prompt: text });
