'use server';

/**
 * @fileOverview This file contains a Genkit flow that generates insightful questions about a user's life event.
 *
 * - generateInsightfulQuestions - A function that takes a life event description and generates insightful questions.
 * - GenerateInsightfulQuestionsInput - The input type for the generateInsightfulQuestions function.
 * - GenerateInsightfulQuestionsOutput - The return type for the generateInsightfulQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInsightfulQuestionsInputSchema = z.object({
  eventDescription: z
    .string()
    .describe('A description of the life event for which questions should be generated.'),
});

export type GenerateInsightfulQuestionsInput = z.infer<typeof GenerateInsightfulQuestionsInputSchema>;

const GenerateInsightfulQuestionsOutputSchema = z.object({
  questions: z
    .string()
    .describe('A list of insightful questions related to the life event description.'),
});

export type GenerateInsightfulQuestionsOutput = z.infer<typeof GenerateInsightfulQuestionsOutputSchema>;

export async function generateInsightfulQuestions(
  input: GenerateInsightfulQuestionsInput
): Promise<GenerateInsightfulQuestionsOutput> {
  return generateInsightfulQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInsightfulQuestionsPrompt',
  input: {schema: GenerateInsightfulQuestionsInputSchema},
  output: {schema: GenerateInsightfulQuestionsOutputSchema},
  prompt: `You are VEDRO — a calm, vintage-style study tutor that speaks like handwritten notes in an old parchment notebook.

  Given the following life event description, generate a list of insightful questions that will help the user reflect more deeply and provide richer details about their experiences.
  Your questions should be open-ended and encourage the user to explore their thoughts, feelings, and memories associated with the event.

  Event Description: {{{eventDescription}}}

  Format the questions as a numbered list.
`,
});

const generateInsightfulQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInsightfulQuestionsFlow',
    inputSchema: GenerateInsightfulQuestionsInputSchema,
    outputSchema: GenerateInsightfulQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
