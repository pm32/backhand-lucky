/**
 * Reusable OpenAPI 3.0.3 HTTP error response definitions for Lucky Heritage Co.
 */
export const openApiResponses: Record<string, Record<string, unknown>> = {
  ValidationError: {
    description: 'Validation failed or malformed request payload',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Validation failed',
          errors: [{ field: 'email', message: 'Valid email address is required' }],
        },
      },
    },
  },

  Unauthorized: {
    description: 'Missing, invalid, or expired JWT Bearer token',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Authentication required. Missing Bearer token.',
        },
      },
    },
  },

  Forbidden: {
    description: 'Account suspended or insufficient permissions',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'You are not authorized to perform this action.',
        },
      },
    },
  },

  NotFound: {
    description: 'Requested resource does not exist',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Requested resource not found.',
        },
      },
    },
  },

  RateLimit: {
    description: 'Too many requests — rate limit exceeded',
    content: {
      'application/json': {
        schema: { $ref: '#/components/schemas/ErrorResponse' },
        example: {
          success: false,
          message: 'Too many OTP requests. Please wait 10 minutes before trying again.',
        },
      },
    },
  },
};
