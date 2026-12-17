/**
 * OpenAPI 3.0.3 paths for Product Reviews with Cloudinary Photo Uploads.
 */
export const reviewPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/products/{productId}/reviews': {
    get: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'Get paginated approved reviews & rating summary for a product',
      parameters: [
        {
          name: 'productId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'Product MongoDB ObjectId or slug',
          example: '675a1b2c3d4e5f6a7b8c9d01',
        },
        {
          name: 'page',
          in: 'query',
          schema: { type: 'integer', default: 1 },
        },
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', default: 10 },
        },
        {
          name: 'ratingFilter',
          in: 'query',
          schema: { type: 'integer', minimum: 1, maximum: 5 },
          description: 'Filter reviews by star rating (1–5)',
        },
        {
          name: 'sort',
          in: 'query',
          schema: { type: 'string', enum: ['newest', 'oldest', 'highest', 'lowest'], default: 'newest' },
        },
      ],
      responses: {
        200: {
          description: 'Paginated approved reviews and rating summary',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Product reviews retrieved successfully.',
                data: {
                  items: [
                    {
                      id: '675a401f9c8b4a1e2d3f8801',
                      productId: '675a1b2c3d4e5f6a7b8c9d01',
                      userId: '675a101f9c8b4a1e2d3f4001',
                      reviewer: {
                        fullName: 'Oliver Bennett',
                        profileImageUrl:
                          'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/avatars/oliver.webp',
                      },
                      rating: 5,
                      title: 'Exquisite Jaipuri Craftsmanship!',
                      comment:
                        'The Meenakari lotus detailing looks even richer in person. Arrived quickly in London.',
                      images: [
                        {
                          url: 'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/reviews/meenakari-review-1.webp',
                          publicId: 'lucky-heritage/reviews/meenakari-review-1',
                        },
                      ],
                      isVerifiedPurchase: true,
                      isApproved: true,
                      createdAt: '2026-12-12T10:15:00.000Z',
                      updatedAt: '2026-12-12T10:15:00.000Z',
                    },
                  ],
                  pagination: {
                    page: 1,
                    limit: 10,
                    total: 1,
                    totalPages: 1,
                  },
                  summary: {
                    averageRating: 4.8,
                    reviewCount: 12,
                    ratingDistribution: {
                      '5': 9,
                      '4': 3,
                      '3': 0,
                      '2': 0,
                      '1': 0,
                    },
                  },
                },
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },

    post: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'Submit or update a product review with up to 4 customer photos',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'productId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a1b2c3d4e5f6a7b8c9d01',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['rating', 'title', 'comment'],
              properties: {
                rating: {
                  type: 'integer',
                  minimum: 1,
                  maximum: 5,
                  example: 5,
                },
                title: {
                  type: 'string',
                  maxLength: 120,
                  example: 'Exquisite Jaipuri Craftsmanship!',
                },
                comment: {
                  type: 'string',
                  maxLength: 1000,
                  example:
                    'The Meenakari lotus detailing looks even richer in person. Arrived quickly in London.',
                },
                images: {
                  type: 'array',
                  maxItems: 4,
                  items: {
                    type: 'string',
                    format: 'binary',
                  },
                  description: 'Up to 4 customer photos (JPEG, PNG, WebP, AVIF, max 5MB each)',
                },
              },
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Review submitted and product rating stats updated',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Review submitted successfully.',
                data: {
                  id: '675a401f9c8b4a1e2d3f8801',
                  productId: '675a1b2c3d4e5f6a7b8c9d01',
                  userId: '675a101f9c8b4a1e2d3f4001',
                  reviewer: {
                    fullName: 'Oliver Bennett',
                    profileImageUrl:
                      'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/avatars/oliver.webp',
                  },
                  rating: 5,
                  title: 'Exquisite Jaipuri Craftsmanship!',
                  comment:
                    'The Meenakari lotus detailing looks even richer in person. Arrived quickly in London.',
                  images: [
                    {
                      url: 'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/reviews/meenakari-review-1.webp',
                      publicId: 'lucky-heritage/reviews/meenakari-review-1',
                    },
                  ],
                  isVerifiedPurchase: true,
                  isApproved: true,
                  createdAt: '2026-12-12T10:15:00.000Z',
                  updatedAt: '2026-12-12T10:15:00.000Z',
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/reviews/{reviewId}': {
    patch: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'Update your own review or add/remove customer photos',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'reviewId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a401f9c8b4a1e2d3f8801',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                title: { type: 'string', maxLength: 120, example: 'Exquisite Jaipuri Craftsmanship!' },
                comment: {
                  type: 'string',
                  maxLength: 1000,
                  example:
                    'The Meenakari lotus detailing looks even richer in person. Arrived quickly in London.',
                },
                removePublicIds: {
                  type: 'string',
                  example: '["lucky-heritage/reviews/old-photo-1"]',
                  description: 'JSON array or comma-separated Cloudinary publicIds to remove',
                },
                images: {
                  type: 'array',
                  maxItems: 4,
                  items: { type: 'string', format: 'binary' },
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Review updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Review updated successfully.' },
                  data: { $ref: '#/components/schemas/Review' },
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },

    delete: {
      tags: ['5. Products (Public Storefront)'],
      summary: 'Delete your own review and purge its Cloudinary photos',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'reviewId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a401f9c8b4a1e2d3f8801',
        },
      ],
      responses: {
        200: {
          description: 'Review deleted',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Review deleted successfully.',
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/admin/reviews': {
    get: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'List all product reviews across catalog for moderation',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'isApproved', in: 'query', schema: { type: 'boolean' } },
        { name: 'rating', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 5 } },
        { name: 'productId', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: {
          description: 'Paginated admin review list',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Admin reviews retrieved successfully.',
                data: {
                  items: [],
                  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
                },
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/admin/reviews/{reviewId}/status': {
    patch: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Approve or hide a customer review',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        {
          name: 'reviewId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a401f9c8b4a1e2d3f8801',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: { isApproved: false },
          },
        },
      },
      responses: {
        200: {
          description: 'Review moderation status updated and product rating recalculated',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string', example: 'Review hidden successfully.' },
                  data: { $ref: '#/components/schemas/Review' },
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/admin/reviews/{reviewId}': {
    delete: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Delete any review and purge its Cloudinary photos',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        {
          name: 'reviewId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a401f9c8b4a1e2d3f8801',
        },
      ],
      responses: {
        200: {
          description: 'Review deleted by admin',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Review deleted by admin.',
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
