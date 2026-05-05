export declare class AuthService {
    register(data: {
        email: string;
        username: string;
        password: string;
        firstName: string;
        lastName: string;
    }): Promise<{
        user: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            username: string;
            firstName: string;
            lastName: string;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    login(email: string, password: string): Promise<{
        user: {
            id: import("mongoose").Types.ObjectId;
            email: string;
            username: string;
            firstName: string;
            lastName: string;
        };
        accessToken: string;
        refreshToken: string;
    }>;
    refreshAccessToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(userId: string, refreshToken: string): Promise<void>;
    logoutAllDevices(userId: string): Promise<void>;
}
export declare const authService: AuthService;
//# sourceMappingURL=auth.service.d.ts.map