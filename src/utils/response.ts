export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  errors?: Record<string, any>;
}

export const successResponse = <T>(
  message: string,
  data?: T,
  statusCode: number = 200
): ApiResponse<T> => {
  return {
    success: true,
    statusCode,
    message,
    data,
  };
};

export const errorResponse = (
  message: string,
  statusCode: number = 500,
  errors?: Record<string, any>
): ApiResponse<null> => {
  return {
    success: false,
    statusCode,
    message,
    errors,
  };
};

export const paginatedResponse = <T>(
  items: T[],
  page: number,
  limit: number,
  total: number,
  message: string = 'Success'
) => {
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
