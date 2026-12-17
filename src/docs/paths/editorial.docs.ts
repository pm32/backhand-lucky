/**
 * OpenAPI 3.0.3 paths for Group 7: Blogs & Gallery (Public).
 */
export const editorialPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/blogs': {
    get: {
      tags: ['7. Blogs & Gallery (Public)'],
      summary: 'List published Jaipur Journal blog posts',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
      ],
      responses: {
        200: {
          description: 'Published blogs retrieved',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Published blogs retrieved.',
                data: {
                  items: [],
                  pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
                },
              },
            },
          },
        },
      },
    },
  },

  '/api/v1/blogs/{slug}': {
    get: {
      tags: ['7. Blogs & Gallery (Public)'],
      summary: 'Get a single published blog article by slug',
      parameters: [
        {
          name: 'slug',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: 'the-royal-art-of-jaipur-meenakari-enameling',
        },
      ],
      responses: {
        200: {
          description: 'Blog post retrieved',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/Blog' },
                },
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/gallery': {
    get: {
      tags: ['7. Blogs & Gallery (Public)'],
      summary: 'List Lookbook & Artisan Gallery items',
      parameters: [
        {
          name: 'category',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['lookbook', 'artisans', 'jaipur-studio', 'campaigns'],
          },
        },
      ],
      responses: {
        200: {
          description: 'Gallery items retrieved',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Gallery items retrieved.',
                data: [],
              },
            },
          },
        },
      },
    },
  },
};
