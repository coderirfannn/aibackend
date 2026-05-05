import { IUser } from '../../database/models/User';
export declare class UserRepository {
    findById(id: string): Promise<IUser | null>;
    findByEmail(email: string): Promise<IUser | null>;
    findByUsername(username: string): Promise<IUser | null>;
    create(data: {
        email: string;
        username: string;
        passwordHash: string;
        firstName: string;
        lastName: string;
    }): Promise<IUser>;
    updateRefreshToken(userId: string, token: string, isRevoke?: boolean): Promise<void>;
    updateUser(userId: string, updates: Partial<IUser>): Promise<IUser | null>;
    updatePassword(userId: string, passwordHash: string): Promise<void>;
    delete(userId: string): Promise<void>;
    verifyEmail(userId: string): Promise<void>;
    revokeAllRefreshTokens(userId: string): Promise<void>;
}
export declare const userRepository: UserRepository;
//# sourceMappingURL=auth.repository.d.ts.map