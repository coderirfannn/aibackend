export declare const config: {
    port: number;
    nodeEnv: string;
    apiVersion: string;
    frontendUrl: string;
    mongoUri: string;
    mongoTestUri: string;
    redis: {
        host: string;
        port: number;
        password: string | undefined;
    };
    jwt: {
        secret: string;
        refreshSecret: string;
        expiresIn: string;
        refreshExpiresIn: string;
    };
    ai: {
        provider: string;
        openaiKey: string | undefined;
        geminiKey: string | undefined;
        grokKey: string | undefined;
    };
    ocr: {
        provider: string;
        timeout: number;
    };
    rateLimit: {
        windowMs: number;
        maxRequests: number;
    };
    upload: {
        maxSize: number;
        directory: string;
        allowedMimeTypes: string[];
    };
    logging: {
        level: string;
        directory: string;
    };
    sentry: {
        dsn: string | undefined;
    };
    isDevelopment: boolean;
    isProduction: boolean;
    isTest: boolean;
};
export default config;
//# sourceMappingURL=index.d.ts.map