export interface ApiResponse<T> {
    success: boolean;
    statusCode: number;
    message: string;
    data?: T;
    errors?: Record<string, any>;
}
export declare const successResponse: <T>(message: string, data?: T, statusCode?: number) => ApiResponse<T>;
export declare const errorResponse: (message: string, statusCode?: number, errors?: Record<string, any>) => ApiResponse<null>;
export declare const paginatedResponse: <T>(items: T[], page: number, limit: number, total: number, message?: string) => {
    success: boolean;
    statusCode: number;
    message: string;
    data: {
        items: T[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
        };
    };
};
//# sourceMappingURL=response.d.ts.map