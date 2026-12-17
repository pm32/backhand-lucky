/**
 * OpenAPI 3.0.3 paths for Group 5: Products (Public Storefront).
 */
export const productPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/products': {
    get: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'List storefront products with filters & pagination',
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } },
        {
          name: 'category',
          in: 'query',
          schema: { type: 'string', enum: ['jewellery', 'tote-bags', 'charms'] },
        },
        {
          name: 'motif',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['elephant', 'peacock', 'lotus', 'evil-eye', 'tree-of-life'],
          },
        },
        { name: 'minPrice', in: 'query', schema: { type: 'number', example: 500 } },
        { name: 'maxPrice', in: 'query', schema: { type: 'number', example: 5000 } },
        { name: 'search', in: 'query', schema: { type: 'string', example: 'Meenakari' } },
        {
          name: 'sort',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['newest', 'price-asc', 'price-desc', 'discount'],
            default: 'newest',
          },
        },
      ],
      responses: {
        200: {
          description: 'Paginated product catalog',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Products retrieved.',
                data: {
                  items: [
                    {
                      id: '675a1b2c3d4e5f6a7b8c9d01',
                      title: 'Meenakari Royal Peacock Jhumka Earrings',
                      slug: 'meenakari-royal-peacock-jhumka-earrings',
                      category: 'jewellery',
                      motifs: ['peacock', 'lotus'],
                      price: 3499,
                      discountPercent: 15,
                      finalPrice: 2974,
                      isFeatured: true,
                      stock: 18,
                    },
                  ],
                  pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
                },
              },
            },
          },
        },
      },
    },
  },

  '/api/v1/products/featured': {
    get: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'Get featured products for Home page',
      parameters: [{ name: 'limit', in: 'query', schema: { type: 'integer', default: 8 } }],
      responses: {
        200: {
          description: 'Featured products list',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Featured products retrieved.',
                data: [],
              },
            },
          },
        },
      },
    },
  },

  '/api/v1/products/{slug}': {
    get: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'Get single product detail by slug',
      parameters: [
        {
          name: 'slug',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: 'meenakari-royal-peacock-jhumka-earrings',
        },
      ],
      responses: {
        200: {
          description: 'Full product detail including images[], videos[], and variants[]',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/Product' },
                },
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/products/{slug}/related': {
    get: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'Get motif-matched & cross-sell related products',
      parameters: [
        {
          name: 'slug',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: 'meenakari-royal-peacock-jhumka-earrings',
        },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 4 } },
      ],
      responses: {
        200: {
          description: 'Related products list',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Related products retrieved.',
                data: [],
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
