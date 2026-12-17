/**
 * OpenAPI 3.0.3 paths for Group 1: Customer Auth (Email + OTP).
 */
export const userAuthPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/auth/user/send-otp': {
    post: {
      tags: ['1. Customer Auth (Email + OTP)'],
      summary: 'Send 6-digit login/signup OTP via Brevo',
      description:
        'Generates a 6-digit OTP, stores its bcrypt hash with a 5-minute TTL, and emails a branded Lucky Heritage Co. template via Brevo. Rate-limited to 3 requests per 10 minutes per email/IP.',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: {
                email: { type: 'string', format: 'email' },
                fullName: { type: 'string' },
              },
            },
            example: {
              email: 'aarav.sharma@example.com',
              fullName: 'Aarav Sharma',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'OTP dispatched successfully',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Verification OTP sent to your email address.',
                data: {
                  email: 'aarav.sharma@example.com',
                  expiresInSeconds: 300,
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        429: { $ref: '#/components/responses/RateLimit' },
      },
    },
  },

  '/api/v1/auth/user/verify-otp': {
    post: {
      tags: ['1. Customer Auth (Email + OTP)'],
      summary: 'Verify 6-digit OTP and issue Customer JWT',
      description:
        'Validates the 6-digit OTP, auto-creates the customer account if new, marks email verified, and returns a Customer JWT (`JWT_USER_SECRET`).',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'otp'],
              properties: {
                email: { type: 'string', format: 'email' },
                otp: { type: 'string', pattern: '^\\d{6}$' },
                fullName: { type: 'string' },
              },
            },
            example: {
              email: 'aarav.sharma@example.com',
              otp: '482910',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Customer authenticated successfully',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Signed in successfully.',
                data: {
                  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.user_jwt_token',
                  isNewUser: false,
                  user: {
                    id: '675a101f9c8b4a1e2d3f4001',
                    fullName: 'Aarav Sharma',
                    email: 'aarav.sharma@example.com',
                    addresses: [],
                    cartCount: 0,
                    wishlistCount: 0,
                    isEmailVerified: true,
                    isActive: true,
                  },
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
      },
    },
  },
};
