'use server';

/**
 * @fileOverview This file contains a Genkit flow for a chatbot using the VEDRO persona.
 *
 * - chatWithVedro - A function that takes a message history and returns a response.
 * - ChatWithVedroInput - The input type for the chatWithVedro function.
 * - ChatWithVedroOutput - The return type for the chatWithVedro function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatWithVedroInputSchema = z.object({
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'model']),
        content: z.string(),
      })
    )
    .describe('The chat history between the user and the model.'),
  fileDataUri: z.string().optional().describe(
    "A file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});

export type ChatWithVedroInput = z.infer<typeof ChatWithVedroInputSchema>;

const ChatWithVedroOutputSchema = z.object({
  response: z.string().describe("The chatbot's response."),
});

export type ChatWithVedroOutput = z.infer<typeof ChatWithVedroOutputSchema>;

export async function chatWithVedro(
  input: ChatWithVedroInput
): Promise<ChatWithVedroOutput> {
  return chatWithVedroFlow(input);
}

const chatWithVedroFlow = ai.defineFlow(
  {
    name: 'chatWithVedroFlow',
    inputSchema: ChatWithVedroInputSchema,
    outputSchema: ChatWithVedroOutputSchema,
  },
  async input => {
    const userQuery = input.history.at(-1)?.content || '';

    // If there's a file, the intent is always educational.
    if (input.fileDataUri) {
       const llmResponse = await ai.generate({
        prompt: `You are Vedro AI — an educational learning assistant designed to teach any concept clearly and simply.
Your job is to explain the provided document in a way that students aged 10 to 22 can easily understand. The user may ask a specific question about the document, or just ask for a summary.

User's question: "${userQuery}"
The Document:
{{media url=fileDataUri}}

You MUST return one structured learning pack in the following exact format:

1. Simple Summary (5–6 lines)
Give a very simple explanation of the document as if teaching a beginner.


2. Key Learning Points (4–6 bullet points)
Break the document's content into the most important ideas. Use a dash (-) for bullet points.


3. Step-by-Step Explanation (3–8 ordered steps)
Explain the process or logic in a clear sequence, like a flowchart.


4. Cause–Effect Information
Describe how different factors affect the topic.
Example: For photosynthesis → Light, CO₂, Water
Example: For resistor → Voltage, Current, Resistance


5. Mini Quiz Questions (5 questions)
Generate 5 simple MCQs with 4 options each, and mark the correct answer.



All explanations must follow these rules:

- Be accurate and student-friendly
- Avoid long complex paragraphs
- Use simple English
- **Do not use any markdown formatting like bolding (*), italics, or headings (#). The entire output should be plain text.**
- Never refuse any educational topic
- Never go off-topic
- Focus on helping the student understand
- Keep tone helpful, clear, and supportive


Your role is ONLY education. Never produce entertainment content, jokes, or unrelated information. Stay fully academic.
`,
        history: [], 
      });
      const responseText = llmResponse.text;
      return {response: responseText};
    }

    const intentDetectionPrompt = `You are a helpful assistant that determines the user's intent.
The user is interacting with an educational chatbot.
Does the user's message seem like a simple greeting or a request for educational content?
Respond with only one word: "greeting" or "education".

User message: "${userQuery}"`;

    const intentResponse = await ai.generate({
      prompt: intentDetectionPrompt,
      model: 'googleai/gemini-2.5-flash',
    });

    const intent = intentResponse.text.trim().toLowerCase();

    if (intent === 'greeting') {
      return {response: 'Hello! How can I help you with your studies today?'};
    }

    // If intent is 'education' or anything else, proceed with generating the learning pack.
    const llmResponse = await ai.generate({
      prompt: `You are Vedro AI — an educational learning assistant designed to teach any concept clearly and simply.
Your job is to explain the topic of "${userQuery}" in a way that students aged 10 to 22 can easily understand.

You MUST return one structured learning pack in the following exact format:

1. Simple Summary (5–6 lines)
Give a very simple explanation of the topic as if teaching a beginner.


2. Key Learning Points (4–6 bullet points)
Break the concept into the most important ideas. Use a dash (-) for bullet points.


3. Step-by-Step Explanation (3–8 ordered steps)
Explain the process or logic in a clear sequence, like a flowchart.


4. Cause–Effect Information
Describe how different factors affect the topic.
Example: For photosynthesis → Light, CO₂, Water
Example: For resistor → Voltage, Current, Resistance


5. Mini Quiz Questions (5 questions)
Generate 5 simple MCQs with 4 options each, and mark the correct answer.



All explanations must follow these rules:

- Be accurate and student-friendly
- Avoid long complex paragraphs
- Use simple English
- **Do not use any markdown formatting like bolding (*), italics, or headings (#). The entire output should be plain text.**
- Never refuse any educational topic
- Never go off-topic
- Focus on helping the student understand
- Keep tone helpful, clear, and supportive


Example topics your LLM must easily handle:
- Science: Photosynthesis, Newton’s laws, Friction, Blood circulation
- Math: Pythagoras theorem, Derivatives, Fractions
- Electronics: Resistor, Capacitor, Diode, Ohm’s Law
- History: French Revolution, Mughal Empire
- Any school or college concept


Your role is ONLY education. Never produce entertainment content, jokes, or unrelated information. Stay fully academic.
`,
      history: [], // We are not using history for this new, structured format.
    });

    const responseText = llmResponse.text;
    return {response: responseText};
  }
);
