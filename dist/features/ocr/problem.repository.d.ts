import { IProblem } from '../../database/models/Problem';
export declare class ProblemRepository {
    create(data: Partial<IProblem>): Promise<IProblem>;
    findById(id: string): Promise<IProblem | null>;
    findByUserId(userId: string, page?: number, limit?: number): Promise<{
        problems: IProblem[];
        total: number;
    }>;
    findByUserIdAndMode(userId: string, mode: string, page?: number, limit?: number): Promise<{
        problems: IProblem[];
        total: number;
    }>;
    update(id: string, data: Partial<IProblem>): Promise<IProblem | null>;
    delete(id: string): Promise<void>;
    getStatistics(userId: string): Promise<{
        total: number;
        byMode: Record<string, number>;
        byDifficulty: Record<string, number>;
        correctCount: number;
        accuracy: number;
    }>;
}
export declare const problemRepository: ProblemRepository;
//# sourceMappingURL=problem.repository.d.ts.map