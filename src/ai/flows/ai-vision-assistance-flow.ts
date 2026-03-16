'use server';
/**
 * @fileOverview This file defines a Genkit flow for AI Vision Assistance.
 * When activated, it captures an image of the user's surroundings,
 * describes it using an AI model, and converts the description into audible speech.
 *
 * - aiVisionAssistance - The function that handles the AI vision assistance process.
 * - AiVisionAssistanceInput - The input type for the aiVisionAssistance function.
 * - AiVisionAssistanceOutput - The return type for the aiVisionAssistance function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';

const AiVisionAssistanceInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of the user's surroundings, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AiVisionAssistanceInput = z.infer<typeof AiVisionAssistanceInputSchema>;

const AiVisionAssistanceOutputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "A data URI of the AI's audio description of the image, including a MIME type and Base64 encoding. Expected format: 'data:audio/wav;base64,<encoded_data>'."
    ),
});
export type AiVisionAssistanceOutput = z.infer<typeof AiVisionAssistanceOutputSchema>;

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const describeImagePrompt = ai.definePrompt({
  name: 'describeImagePrompt',
  input: { schema: AiVisionAssistanceInputSchema },
  prompt: `You are an AI assistant for a visually impaired user.
Your task is to describe the contents of the image in a concise yet informative way, focusing on objects, people, and the general environment.
Your description should be suitable for someone who cannot see.

Image: {{media url=imageDataUri}}`,
});

const aiVisionAssistanceFlow = ai.defineFlow(
  {
    name: 'aiVisionAssistanceFlow',
    inputSchema: AiVisionAssistanceInputSchema,
    outputSchema: AiVisionAssistanceOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-image'),
      prompt: await describeImagePrompt(input),
      config: {
        responseModalities: ['TEXT'],
      },
    });

    if (!output?.text) {
      throw new Error('Failed to get a text description from the image.');
    }

    const descriptionText = output.text;

    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: descriptionText,
    });

    if (!media) {
      throw new Error('No audio media returned.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const wavBase64 = await toWav(audioBuffer);

    return {
      audioDataUri: 'data:audio/wav;base64,' + wavBase64,
    };
  }
);

export async function aiVisionAssistance(
  input: AiVisionAssistanceInput
): Promise<AiVisionAssistanceOutput> {
  return aiVisionAssistanceFlow(input);
}
