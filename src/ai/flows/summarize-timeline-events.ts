'use server';

/**
 * @fileOverview Summarizes key themes and takeaways from a user's timeline.
 *
 * - summarizeTimelineEvents - A function that takes timeline events and returns a summary.
 * - SummarizeTimelineEventsInput - The input type for the summarizeTimelineEvents function.
 * - SummarizeTimelineEventsOutput - The return type for the summarizeTimelineEvents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeTimelineEventsInputSchema = z.object({
  events: z.array(
    z.object({
      date: z.string().describe('The date of the event.'),
      description: z.string().describe('A detailed description of the event.'),
    })
  ).describe('An array of life events with dates and descriptions.'),
});
export type SummarizeTimelineEventsInput = z.infer<typeof SummarizeTimelineEventsInputSchema>;

const SummarizeTimelineEventsOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the key themes and takeaways from the timeline.'),
});
export type SummarizeTimelineEventsOutput = z.infer<typeof SummarizeTimelineEventsOutputSchema>;

export async function summarizeTimelineEvents(
  input: SummarizeTimelineEventsInput
): Promise<SummarizeTimelineEventsOutput> {
  return summarizeTimelineEventsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeTimelineEventsPrompt',
  input: {schema: SummarizeTimelineEventsInputSchema},
  output: {schema: SummarizeTimelineEventsOutputSchema},
  prompt: `You are a personal historian summarizing a user's life events to identify key themes and takeaways.

  Given the following timeline events, provide a concise summary of the user's life journey and lessons learned.  Focus on identifying overarching themes, significant turning points, and the user's personal growth.  Keep the summary under 200 words.

  Timeline Events:
  {{#each events}}
  - Date: {{date}}, Description: {{description}}
  {{/each}}`,
});

const summarizeTimelineEventsFlow = ai.defineFlow(
  {
    name: 'summarizeTimelineEventsFlow',
    inputSchema: SummarizeTimelineEventsInputSchema,
    outputSchema: SummarizeTimelineEventsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
