"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginatedResponse = exports.errorResponse = exports.successResponse = void 0;
const successResponse = (message, data, statusCode = 200) => {
    return {
        success: true,
        statusCode,
        message,
        data,
    };
};
exports.successResponse = successResponse;
const errorResponse = (message, statusCode = 500, errors) => {
    return {
        success: false,
        statusCode,
        message,
        errors,
    };
};
exports.errorResponse = errorResponse;
const paginatedResponse = (items, page, limit, total, message = 'Success') => {
    return {
        success: true,
        statusCode: 200,
        message,
        data: {
            items,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
                hasNextPage: page < Math.ceil(total / limit),
                hasPrevPage: page > 1,
            },
        },
    };
};
exports.paginatedResponse = paginatedResponse;
//# sourceMappingURL=response.js.map