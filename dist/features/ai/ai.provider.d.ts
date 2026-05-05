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
export declare class AIProviderFactory {
    static getProvider(provider?: string): AIProvider;
}
//# sourceMappingURL=ai.provider.d.ts.map