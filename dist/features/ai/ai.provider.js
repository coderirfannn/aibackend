"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIProviderFactory = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = __importDefault(require("../../config"));
const logger_1 = __importDefault(require("../../config/logger"));
const asyncUtils_1 = require("../../utils/asyncUtils");
class GeminiProvider {
    constructor() {
        this.apiKey = config_1.default.ai.geminiKey;
        this.client = axios_1.default.create({
            baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
        });
    }
    async analyze(problemText, userAnswer) {
        try {
            const response = await (0, asyncUtils_1.retryWithExponentialBackoff)(async () => {
                const result = await (0, asyncUtils_1.withTimeout)(this.client.post('chat/completions', {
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
                }), 30000, 'Gemini API timeout');
                return result;
            }, 2, 1000);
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
        }
        catch (error) {
            logger_1.default.error('Gemini API error', error);
            throw error;
        }
    }
    getName() {
        return 'Gemini';
    }
}
class OpenAIProvider {
    constructor() {
        this.apiKey = config_1.default.ai.openaiKey;
        this.client = axios_1.default.create({
            baseURL: 'https://api.openai.com/v1',
            headers: {
                Authorization: `Bearer ${this.apiKey}`,
            },
        });
    }
    async analyze(problemText, userAnswer) {
        try {
            const response = await (0, asyncUtils_1.retryWithExponentialBackoff)(async () => {
                return await (0, asyncUtils_1.withTimeout)(this.client.post('chat/completions', {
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
                }), 30000, 'OpenAI API timeout');
            }, 2, 1000);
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
        }
        catch (error) {
            logger_1.default.error('OpenAI API error', error);
            throw error;
        }
    }
    getName() {
        return 'OpenAI';
    }
}
class GrokProvider {
    constructor() {
        this.apiKey = config_1.default.ai.grokKey;
        this.client = axios_1.default.create({
            baseURL: 'https://api.x.ai/v1',
            headers: {
                Authorization: `Bearer ${this.apiKey}`,
            },
        });
    }
    async analyze(problemText, userAnswer) {
        try {
            const response = await (0, asyncUtils_1.retryWithExponentialBackoff)(async () => {
                return await (0, asyncUtils_1.withTimeout)(this.client.post('chat/completions', {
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
                }), 30000, 'Grok API timeout');
            }, 2, 1000);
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
        }
        catch (error) {
            logger_1.default.error('Grok API error', error);
            throw error;
        }
    }
    getName() {
        return 'Grok';
    }
}
class AIProviderFactory {
    static getProvider(provider) {
        const selectedProvider = provider || config_1.default.ai.provider;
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
exports.AIProviderFactory = AIProviderFactory;
//# sourceMappingURL=ai.provider.js.map