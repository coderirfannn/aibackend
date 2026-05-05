import axios, { AxiosInstance } from 'axios';
import config from '../../config';
import logger from '../../config/logger';
import { retryWithExponentialBackoff, withTimeout } from '../../utils/asyncUtils';

export interface AIAnalysisResult {
  isCorrect: boolean;
  confidence: number;
  explanation: string;
  mistakeType?: string;
  weakAreas: string[];
  suggestedTopics: string[];
}

export interface AIProvider {
  analyze(problemText: string, userAnswer: string): Promise<AIAnalysisResult>;
  getName(): string;
}

class GeminiProvider implements AIProvider {
  private client: AxiosInstance;
  private apiKey: string;

  constructor() {
    this.apiKey = config.ai.geminiKey!;
    this.client = axios.create({
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
    });
  }

  async analyze(problemText: string, userAnswer: string): Promise<AIAnalysisResult> {
    try {
      const response = await retryWithExponentialBackoff(
        async () => {
          const result = await withTimeout(
            this.client.post('chat/completions', {
              model: 'gemini-1.5-pro',
              messages: [
                {
                  role: 'system',
                  content: `You are an expert educational AI assistant. Analyze the student's answer to the problem and provide:
1. Whether the answer is correct (true/false)
2. Confidence level (0-1)
3. Clear explanation of the solution
4. Type of mistake if incorrect (e.g., "calculation error", "conceptual misunderstanding")
5. Weak areas identified (array of strings)
6. Suggested topics for improvement (array of strings)

Return response as valid JSON with keys: isCorrect, confidence, explanation, mistakeType, weakAreas, suggestedTopics`,
                },
                {
                  role: 'user',
                  content: `Problem: ${problemText}\n\nStudent's Answer: ${userAnswer}`,
                },
              ],
              temperature: 0.7,
              max_tokens: 500,
            }),
            30000,
            'Gemini API timeout'
          );

          return result;
        },
        2,
        1000
      );

      const content = response.data.choices[0].message.content;
      const parsed = JSON.parse(content);

      return {
        isCorrect: parsed.isCorrect,
        confidence: parsed.confidence,
        explanation: parsed.explanation,
        mistakeType: parsed.mistakeType,
        weakAreas: parsed.weakAreas || [],
        suggestedTopics: parsed.suggestedTopics || [],
      };
    } catch (error) {
      logger.error('Gemini API error', error);
      throw error;
    }
  }

  getName(): string {
    return 'Gemini';
  }
}

class OpenAIProvider implements AIProvider {
  private client: AxiosInstance;
  private apiKey: string;

  constructor() {
    this.apiKey = config.ai.openaiKey!;
    this.client = axios.create({
      baseURL: 'https://api.openai.com/v1',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    });
  }

  async analyze(problemText: string, userAnswer: string): Promise<AIAnalysisResult> {
    try {
      const response = await retryWithExponentialBackoff(
        async () => {
          return await withTimeout(
            this.client.post('chat/completions', {
              model: 'gpt-4',
              messages: [
                {
                  role: 'system',
                  content: `You are an expert educational AI assistant. Analyze the student's answer to the problem and provide:
1. Whether the answer is correct (true/false)
2. Confidence level (0-1)
3. Clear explanation of the solution
4. Type of mistake if incorrect
5. Weak areas identified (array of strings)
6. Suggested topics for improvement (array of strings)

Return response as valid JSON with keys: isCorrect, confidence, explanation, mistakeType, weakAreas, suggestedTopics`,
                },
                {
                  role: 'user',
                  content: `Problem: ${problemText}\n\nStudent's Answer: ${userAnswer}`,
                },
              ],
              temperature: 0.7,
              max_tokens: 500,
            }),
            30000,
            'OpenAI API timeout'
          );
        },
        2,
        1000
      );

      const content = response.data.choices[0].message.content;
      const parsed = JSON.parse(content);

      return {
        isCorrect: parsed.isCorrect,
        confidence: parsed.confidence,
        explanation: parsed.explanation,
        mistakeType: parsed.mistakeType,
        weakAreas: parsed.weakAreas || [],
        suggestedTopics: parsed.suggestedTopics || [],
      };
    } catch (error) {
      logger.error('OpenAI API error', error);
      throw error;
    }
  }

  getName(): string {
    return 'OpenAI';
  }
}

class GrokProvider implements AIProvider {
  private client: AxiosInstance;
  private apiKey: string;

  constructor() {
    this.apiKey = config.ai.grokKey!;
    this.client = axios.create({
      baseURL: 'https://api.x.ai/v1',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    });
  }

  async analyze(problemText: string, userAnswer: string): Promise<AIAnalysisResult> {
    try {
      const response = await retryWithExponentialBackoff(
        async () => {
          return await withTimeout(
            this.client.post('chat/completions', {
              model: 'grok-beta',
              messages: [
                {
                  role: 'system',
                  content: `You are an expert educational AI assistant. Analyze the student's answer and provide analysis as JSON.`,
                },
                {
                  role: 'user',
                  content: `Problem: ${problemText}\n\nStudent's Answer: ${userAnswer}`,
                },
              ],
              temperature: 0.7,
              max_tokens: 500,
            }),
            30000,
            'Grok API timeout'
          );
        },
        2,
        1000
      );

      const content = response.data.choices[0].message.content;
      const parsed = JSON.parse(content);

      return {
        isCorrect: parsed.isCorrect,
        confidence: parsed.confidence,
        explanation: parsed.explanation,
        mistakeType: parsed.mistakeType,
        weakAreas: parsed.weakAreas || [],
        suggestedTopics: parsed.suggestedTopics || [],
      };
    } catch (error) {
      logger.error('Grok API error', error);
      throw error;
    }
  }

  getName(): string {
    return 'Grok';
  }
}

export class AIProviderFactory {
  static getProvider(provider?: string): AIProvider {
    const selectedProvider = provider || config.ai.provider;

    switch (selectedProvider.toLowerCase()) {
      case 'openai':
        return new OpenAIProvider();
      case 'grok':
        return new GrokProvider();
      case 'gemini':
      default:
        return new GeminiProvider();
    }
  }
}
