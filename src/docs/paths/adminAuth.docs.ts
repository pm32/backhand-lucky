/**
 * OpenAPI 3.0.3 paths for Group 2: Admin Auth (Isolated `admins` collection).
 */
export const adminAuthPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/auth/admin/login': {
    post: {
      tags: ['2. Admin Auth'],
      summary: 'Admin email & password login',
      description:
        'Authenticates an administrator against the isolated `admins` collection and issues an Admin JWT (`JWT_ADMIN_SECRET`).',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { type: 'string', format: 'email' },
                password: { type: 'string', format: 'password' },
              },
            },
            example: {
              email: 'admin@luckyheritage.in',
              password: 'Admin@12345',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Admin authenticated successfully',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Admin authenticated successfully.',
                data: {
                  token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.admin_jwt_token',
                  admin: {
                    id: '675a001f9c8b4a1e2d3f0001',
                    name: 'Lucky Heritage Super Admin',
                    email: 'admin@luckyheritage.in',
                    role: 'super-admin',
                    permissions: ['*'],
                    isActive: true,
                  },
                },
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/auth/admin/me': {
    get: {
      tags: ['2. Admin Auth'],
      summary: 'Get authenticated Admin profile',
      security: [{ AdminBearerAuth: [] }],
      responses: {
        200: {
          description: 'Admin profile retrieved',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Admin profile retrieved.',
                data: {
                  id: '675a001f9c8b4a1e2d3f0001',
                  name: 'Lucky Heritage Super Admin',
                  email: 'admin@luckyheritage.in',
                  role: 'super-admin',
                  permissions: ['*'],
                  isActive: true,
                },
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },
};
