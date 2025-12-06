'use server';

import { generateInsightfulQuestions } from '@/ai/flows/generate-insightful-questions';
import { summarizeTimelineEvents, type SummarizeTimelineEventsInput } from '@/ai/flows/summarize-timeline-events';
import { z } from 'zod';

const insightfulQuestionsSchema = z.object({
  eventDescription: z.string().min(1, 'Event description cannot be empty.'),
});

export async function getInsightfulQuestions(input: { eventDescription: string }) {
  try {
    const { eventDescription } = insightfulQuestionsSchema.parse(input);
    const result = await generateInsightfulQuestions({ eventDescription });
    
    const questions = result.questions
      .split('\n')
      .map(q => q.trim())
      .filter(q => q.length > 0)
      .map(q => q.replace(/^\d+\.\s*/, '')); // remove numbering e.g. "1. "

    return { success: true, questions };
  } catch (error) {
    console.error('Error generating questions:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input.' };
    }
    return { success: false, error: 'Failed to generate insightful questions. Please try again later.' };
  }
}

const summaryInputSchema = z.object({
  events: z.array(z.object({
    date: z.string(),
    description: z.string(),
  }))
});

export async function getTimelineSummary(input: SummarizeTimelineEventsInput) {
    try {
        summaryInputSchema.parse(input);
        const result = await summarizeTimelineEvents(input);
        return { success: true, summary: result.summary };
    } catch (error) {
        console.error('Error generating summary:', error);
        if (error instanceof z.ZodError) {
            return { success: false, error: 'Invalid input for summary.' };
        }
        return { success: false, error: 'Failed to generate summary. Please try again later.' };
    }
}
