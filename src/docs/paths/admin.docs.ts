/**
 * OpenAPI 3.0.3 paths for Groups 8, 9 & 10: Admin Management Suite.
 */
export const adminPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/admin/dashboard/stats': {
    get: {
      tags: ['8. Admin — Dashboard & Analytics'],
      summary: 'Get store revenue, order, customer & low-stock analytics',
      security: [{ AdminBearerAuth: [] }],
      responses: {
        200: {
          description: 'Dashboard analytics retrieved',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Dashboard analytics retrieved.',
                data: {
                  totalRevenue: 482950,
                  totalOrders: 142,
                  paidOrders: 136,
                  activeCustomers: 89,
                  totalProducts: 44,
                  lowStockAlerts: [
                    {
                      id: '675a1b2c3d4e5f6a7b8c9d02',
                      title: 'Hand-Block Elephant Canvas Tote Bag',
                      sku: 'LHC-TOT-441B',
                      stock: 3,
                      category: 'tote-bags',
                    },
                  ],
                },
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/admin/products': {
    get: {
      tags: ['9. Admin — Products & Media (Images/Videos)'],
      summary: 'List all products (including inactive/drafts)',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } },
        {
          name: 'category',
          in: 'query',
          schema: { type: 'string', enum: ['jewellery', 'tote-bags', 'charms'] },
        },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: {
          description: 'Admin product list retrieved',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Admin products retrieved.',
                data: { items: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 0 } },
              },
            },
          },
        },
      },
    },
    post: {
      tags: ['9. Admin — Products & Media (Images/Videos)'],
      summary: 'Create a new product',
      security: [{ AdminBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              title: 'Jaipuri Lotus Brass Bag Charm',
              description:
                'Hand-cast antique brass bag charm featuring a sculpted lotus motif with turquoise enamel inlay.',
              craftStory: 'Hand-finished by Jaipur brass artisans.',
              category: 'charms',
              motifs: ['lotus', 'evil-eye'],
              price: 1299,
              discountPercent: 10,
              taxRate: 12,
              stock: 35,
              isFeatured: true,
              variants: [
                { name: 'Plating', value: 'Antique Brass', stock: 20 },
                { name: 'Plating', value: 'Silver Oxidised', stock: 15 },
              ],
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Product created',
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
        400: { $ref: '#/components/responses/ValidationError' },
      },
    },
  },

  '/api/v1/admin/products/{id}': {
    patch: {
      tags: ['9. Admin — Products & Media (Images/Videos)'],
      summary: 'Update product price, discount, or stock',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a1b2c3d4e5f6a7b8c9d01',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              price: 3699,
              discountPercent: 20,
              stock: 25,
            },
          },
        },
      },
      responses: {
        200: { description: 'Product updated' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
    delete: {
      tags: ['9. Admin — Products & Media (Images/Videos)'],
      summary: 'Delete product and all Cloudinary media',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a1b2c3d4e5f6a7b8c9d01',
        },
      ],
      responses: {
        200: {
          description: 'Product deleted',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Product and associated media deleted.',
                data: null,
              },
            },
          },
        },
      },
    },
  },

  '/api/v1/admin/products/{id}/featured': {
    patch: {
      tags: ['9. Admin — Products & Media (Images/Videos)'],
      summary: 'Toggle product featured status',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a1b2c3d4e5f6a7b8c9d01',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: { isFeatured: true },
          },
        },
      },
      responses: {
        200: { description: 'Featured flag updated' },
      },
    },
  },

  '/api/v1/admin/products/{id}/media': {
    post: {
      tags: ['9. Admin — Products & Media (Images/Videos)'],
      summary: 'Upload product images & 360° showcase videos to Cloudinary',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        {
          name: 'id',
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
              properties: {
                images: {
                  type: 'array',
                  items: { type: 'string', format: 'binary' },
                  description: 'Up to 8 product images (<= 5MB each)',
                },
                videos: {
                  type: 'array',
                  items: { type: 'string', format: 'binary' },
                  description: 'Up to 3 showcase videos (<= 50MB each)',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Media uploaded to Cloudinary and attached to product',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Product media uploaded successfully.',
                data: {
                  id: '675a1b2c3d4e5f6a7b8c9d01',
                  media: {
                    images: [
                      {
                        url: 'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/products/images/jhumka.webp',
                        publicId: 'lucky-heritage/products/images/jhumka',
                        isPrimary: true,
                      },
                    ],
                    videos: [
                      {
                        url: 'https://res.cloudinary.com/lucky-heritage/video/upload/v1734000000/lucky-heritage/products/videos/jhumka-360.mp4',
                        publicId: 'lucky-heritage/products/videos/jhumka-360',
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  '/api/v1/admin/products/{id}/media/{publicId}': {
    delete: {
      tags: ['9. Admin — Products & Media (Images/Videos)'],
      summary: 'Remove a product image or video from Cloudinary & MongoDB',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        {
          name: 'publicId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'URL-encoded Cloudinary publicId',
        },
      ],
      responses: {
        200: { description: 'Media removed' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/admin/users': {
    get: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'List all registered customers',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        { name: 'search', in: 'query', schema: { type: 'string' } },
      ],
      responses: {
        200: { description: 'Customer list retrieved' },
      },
    },
  },

  '/api/v1/admin/users/{id}': {
    get: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Get single customer full profile',
      security: [{ AdminBearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Customer profile retrieved' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/admin/users/{id}/status': {
    patch: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Activate or suspend a customer account',
      security: [{ AdminBearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: { isActive: false },
          },
        },
      },
      responses: {
        200: { description: 'Customer status updated' },
      },
    },
  },

  '/api/v1/admin/orders': {
    get: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'List all customer orders with status filter',
      security: [{ AdminBearerAuth: [] }],
      parameters: [
        { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
        {
          name: 'status',
          in: 'query',
          schema: {
            type: 'string',
            enum: ['placed', 'confirmed', 'handcrafting', 'shipped', 'delivered', 'cancelled'],
          },
        },
      ],
      responses: {
        200: { description: 'Orders retrieved' },
      },
    },
  },

  '/api/v1/admin/orders/{id}/status': {
    patch: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Update order fulfillment status',
      security: [{ AdminBearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              orderStatus: 'shipped',
            },
          },
        },
      },
      responses: {
        200: { description: 'Order status updated' },
      },
    },
  },

  '/api/v1/admin/orders/{id}/resend-invoice': {
    post: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Resend customer Tax Invoice email via Brevo',
      security: [{ AdminBearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            example: { email: 'aarav.sharma@example.com' },
          },
        },
      },
      responses: {
        200: { description: 'Tax Invoice resent successfully' },
      },
    },
  },

  '/api/v1/admin/blogs': {
    get: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'List all Jaipur Journal blogs (drafts & published)',
      security: [{ AdminBearerAuth: [] }],
      responses: {
        200: { description: 'All blogs retrieved' },
      },
    },
    post: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Create a Jaipur Journal blog post',
      security: [{ AdminBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['title', 'excerpt', 'content'],
              properties: {
                title: { type: 'string', example: 'The Royal Art of Jaipur Meenakari' },
                excerpt: { type: 'string', example: '16th-century enameling craft in Johari Bazaar.' },
                content: { type: 'string', example: '<p>Full article...</p>' },
                authorName: { type: 'string', example: 'Meera Rathore' },
                isPublished: { type: 'boolean', example: true },
                image: { type: 'string', format: 'binary' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Blog post created' },
      },
    },
  },

  '/api/v1/admin/blogs/{id}': {
    patch: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Update a blog post',
      security: [{ AdminBearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: { isPublished: true, title: 'Updated Meenakari Craft Story' },
          },
        },
      },
      responses: {
        200: { description: 'Blog post updated' },
      },
    },
    delete: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Delete a blog post and its Cloudinary cover image',
      security: [{ AdminBearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Blog post deleted' },
      },
    },
  },

  '/api/v1/admin/gallery': {
    post: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Upload a Lookbook / Artisan Gallery item to Cloudinary',
      security: [{ AdminBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['title', 'media'],
              properties: {
                title: { type: 'string', example: 'Hawa Mahal Twilight Lookbook' },
                caption: { type: 'string', example: 'Elephant Tote & Peacock Jhumkas' },
                category: {
                  type: 'string',
                  enum: ['lookbook', 'artisans', 'jaipur-studio', 'campaigns'],
                },
                isFeatured: { type: 'boolean', example: true },
                media: { type: 'string', format: 'binary' },
              },
            },
          },
        },
      },
      responses: {
        201: { description: 'Gallery item created' },
      },
    },
  },

  '/api/v1/admin/gallery/{id}': {
    delete: {
      tags: ['10. Admin — Users, Orders & Editorial'],
      summary: 'Delete a gallery item and its Cloudinary asset',
      security: [{ AdminBearerAuth: [] }],
      parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'Gallery item deleted' },
      },
    },
  },
};
