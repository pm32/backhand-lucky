/**
 * Reusable OpenAPI 3.0.3 component schemas for Lucky Heritage Co. DTOs.
 */
export const openApiSchemas: Record<string, Record<string, unknown>> = {
  ErrorResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string', example: 'Validation failed' },
      errors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            field: { type: 'string', example: 'email' },
            message: { type: 'string', example: 'Valid email address is required' },
          },
        },
      },
    },
  },

  Address: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '675a201f9c8b4a1e2d3f4a01' },
      label: { type: 'string', enum: ['Home', 'Work', 'Other'], example: 'Home' },
      recipientName: { type: 'string', example: 'Aarav Sharma' },
      mobileNumber: { type: 'string', example: '+919829012345' },
      street: { type: 'string', example: '14, Johari Bazaar, Badi Chaupar' },
      landmark: { type: 'string', example: 'Near Hawa Mahal' },
      city: { type: 'string', example: 'Jaipur' },
      state: { type: 'string', example: 'Rajasthan' },
      pincode: { type: 'string', example: '302001' },
      isDefault: { type: 'boolean', example: true },
    },
  },

  UserProfile: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '675a101f9c8b4a1e2d3f4001' },
      fullName: { type: 'string', example: 'Aarav Sharma' },
      email: { type: 'string', format: 'email', example: 'aarav.sharma@example.com' },
      mobileNumber: { type: 'string', example: '+919829012345' },
      profileImage: {
        type: 'object',
        properties: {
          url: {
            type: 'string',
            example:
              'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/avatars/aarav.webp',
          },
          publicId: { type: 'string', example: 'lucky-heritage/avatars/aarav' },
        },
      },
      addresses: {
        type: 'array',
        items: { $ref: '#/components/schemas/Address' },
      },
      cartCount: { type: 'integer', example: 2 },
      wishlistCount: { type: 'integer', example: 4 },
      billingPreferences: {
        type: 'object',
        properties: {
          gstin: { type: 'string', example: '08AABCU9603R1ZM' },
          companyName: { type: 'string', example: 'Sharma Heritage Exports Pvt Ltd' },
        },
      },
      isEmailVerified: { type: 'boolean', example: true },
      isActive: { type: 'boolean', example: true },
      lastLoginAt: { type: 'string', format: 'date-time' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  },

  AdminProfile: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '675a001f9c8b4a1e2d3f0001' },
      name: { type: 'string', example: 'Lucky Heritage Super Admin' },
      email: { type: 'string', format: 'email', example: 'admin@luckyheritage.in' },
      role: { type: 'string', enum: ['super-admin', 'manager'], example: 'super-admin' },
      permissions: {
        type: 'array',
        items: { type: 'string' },
        example: ['*'],
      },
      isActive: { type: 'boolean', example: true },
      lastLoginAt: { type: 'string', format: 'date-time' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  },

  Product: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '675a1b2c3d4e5f6a7b8c9d01' },
      title: { type: 'string', example: 'Meenakari Royal Peacock Jhumka Earrings' },
      slug: { type: 'string', example: 'meenakari-royal-peacock-jhumka-earrings' },
      sku: { type: 'string', example: 'LHC-JWL-8A21C0' },
      description: {
        type: 'string',
        example:
          'Handcrafted in Johari Bazaar, Jaipur with 22k gold-plated brass, Kundan stones, and vibrant emerald Meenakari enamel.',
      },
      craftStory: {
        type: 'string',
        example: 'Crafted over 14 hours by third-generation Jaipur Meenakari karigars.',
      },
      category: {
        type: 'string',
        enum: ['jewellery', 'tote-bags', 'charms'],
        example: 'jewellery',
      },
      motifs: {
        type: 'array',
        items: {
          type: 'string',
          enum: ['elephant', 'peacock', 'lotus', 'evil-eye', 'tree-of-life'],
        },
        example: ['peacock', 'lotus'],
      },
      media: {
        type: 'object',
        properties: {
          primaryImage: {
            type: 'object',
            properties: {
              url: {
                type: 'string',
                example:
                  'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/products/images/peacock-jhumka.webp',
              },
              publicId: {
                type: 'string',
                example: 'lucky-heritage/products/images/peacock-jhumka',
              },
              alt: { type: 'string', example: 'Meenakari Royal Peacock Jhumka Earrings' },
              isPrimary: { type: 'boolean', example: true },
            },
          },
          images: { type: 'array', items: { type: 'object' } },
          videos: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                url: {
                  type: 'string',
                  example:
                    'https://res.cloudinary.com/lucky-heritage/video/upload/v1734000000/lucky-heritage/products/videos/peacock-jhumka-360.mp4',
                },
                publicId: {
                  type: 'string',
                  example: 'lucky-heritage/products/videos/peacock-jhumka-360',
                },
                thumbnailUrl: {
                  type: 'string',
                  example:
                    'https://res.cloudinary.com/lucky-heritage/video/upload/w_600/lucky-heritage/products/videos/peacock-jhumka-360.jpg',
                },
                duration: { type: 'integer', example: 12 },
              },
            },
          },
        },
      },
      price: { type: 'number', example: 3499 },
      discountPercent: { type: 'number', example: 15 },
      finalPrice: { type: 'number', example: 2974 },
      savingsAmount: { type: 'number', example: 525 },
      taxRate: { type: 'number', example: 3 },
      isFeatured: { type: 'boolean', example: true },
      stock: { type: 'integer', example: 18 },
      inStock: { type: 'boolean', example: true },
      variants: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Finish' },
            value: { type: 'string', example: 'Antique Gold' },
            stock: { type: 'integer', example: 10 },
          },
        },
      },
      badges: {
        type: 'array',
        items: { type: 'string' },
        example: ['Featured', '15% OFF', '360° Video'],
      },
      averageRating: { type: 'number', example: 4.8 },
      reviewCount: { type: 'integer', example: 12 },
      isActive: { type: 'boolean', example: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },

  Review: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '675a401f9c8b4a1e2d3f8801' },
      productId: { type: 'string', example: '675a1b2c3d4e5f6a7b8c9d01' },
      userId: { type: 'string', example: '675a101f9c8b4a1e2d3f4001' },
      reviewer: {
        type: 'object',
        properties: {
          fullName: { type: 'string', example: 'Oliver Bennett' },
          profileImageUrl: {
            type: 'string',
            nullable: true,
            example:
              'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/avatars/oliver.webp',
          },
        },
      },
      rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
      title: { type: 'string', example: 'Exquisite Jaipuri Craftsmanship!' },
      comment: {
        type: 'string',
        example:
          'The Meenakari lotus detailing looks even richer in person. Arrived quickly in London.',
      },
      images: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              example:
                'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/reviews/meenakari-review-1.webp',
            },
            publicId: { type: 'string', example: 'lucky-heritage/reviews/meenakari-review-1' },
          },
        },
      },
      isVerifiedPurchase: { type: 'boolean', example: true },
      isApproved: { type: 'boolean', example: true },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },

  CartItem: {
    type: 'object',
    properties: {
      productId: { type: 'string', example: '675a1b2c3d4e5f6a7b8c9d01' },
      variant: { type: 'string', example: 'Antique Gold' },
      quantity: { type: 'integer', example: 2 },
      product: { $ref: '#/components/schemas/Product' },
    },
  },

  BillSummary: {
    type: 'object',
    properties: {
      itemsMrpTotal: { type: 'number', example: 150.0 },
      productDiscountTotal: { type: 'number', example: 20.0 },
      couponCode: { type: 'string', example: 'JAIPUR10' },
      couponDiscount: { type: 'number', example: 13.0 },
      netAmount: { type: 'number', example: 117.0 },
      vatAmount: { type: 'number', example: 23.4 },
      shippingFee: { type: 'number', example: 0 },
      grandTotal: { type: 'number', example: 140.4 },
    },
  },

  Order: {
    type: 'object',
    properties: {
      id: { type: 'string', example: '675a301f9c8b4a1e2d3f9901' },
      orderNumber: { type: 'string', example: 'LHC-2026-482910' },
      invoiceNumber: { type: 'string', example: 'INV-2026-482910' },
      userId: { type: 'string', example: '675a101f9c8b4a1e2d3f4001' },
      shippingAddress: { $ref: '#/components/schemas/Address' },
      billingDetails: {
        type: 'object',
        properties: {
          billingName: { type: 'string', example: 'Oliver Bennett' },
          email: { type: 'string', example: 'oliver.bennett@example.co.uk' },
          mobileNumber: { type: 'string', example: '+447700900123' },
          billingAddress: {
            type: 'string',
            example: '10 Downing Street, Westminster, London, SW1A 1AA',
          },
          gstin: { type: 'string', example: 'GB123456789' },
        },
      },
      items: { type: 'array', items: { type: 'object' } },
      billSummary: { $ref: '#/components/schemas/BillSummary' },
      payment: {
        type: 'object',
        properties: {
          gateway: { type: 'string', enum: ['stripe', 'cod'], example: 'stripe' },
          stripeSessionId: { type: 'string', example: 'cs_test_a1b2c3d4e5f6g7h8i9j0' },
          stripePaymentIntentId: { type: 'string', example: 'pi_3QZx92Xyz789012' },
          currency: { type: 'string', enum: ['gbp'], example: 'gbp' },
          status: {
            type: 'string',
            enum: ['pending', 'paid', 'failed', 'refunded'],
            example: 'paid',
          },
          paidAt: { type: 'string', format: 'date-time' },
        },
      },
      orderStatus: {
        type: 'string',
        enum: ['placed', 'confirmed', 'handcrafting', 'shipped', 'delivered', 'cancelled'],
        example: 'confirmed',
      },
      vatRate: { type: 'number', example: 20 },
      currency: { type: 'string', enum: ['gbp'], example: 'gbp' },
      invoiceSentAt: { type: 'string', format: 'date-time' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  },

  Blog: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '675a401f9c8b4a1e2d3f5001' },
      title: { type: 'string', example: 'The Royal Art of Jaipur Meenakari Enameling' },
      slug: { type: 'string', example: 'the-royal-art-of-jaipur-meenakari-enameling' },
      excerpt: {
        type: 'string',
        example:
          'Discover how 16th-century Persian enameling fused with Rajputana goldsmithing in Johari Bazaar.',
      },
      content: { type: 'string', example: '<p>Full editorial story content...</p>' },
      coverImage: {
        type: 'object',
        properties: {
          url: {
            type: 'string',
            example:
              'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/editorial/meenakari-blog.webp',
          },
          publicId: { type: 'string', example: 'lucky-heritage/editorial/meenakari-blog' },
        },
      },
      authorName: { type: 'string', example: 'Meera Rathore' },
      tags: { type: 'array', items: { type: 'string' }, example: ['Meenakari', 'Jaipur'] },
      isPublished: { type: 'boolean', example: true },
      publishedAt: { type: 'string', format: 'date-time' },
    },
  },

  Gallery: {
    type: 'object',
    properties: {
      _id: { type: 'string', example: '675a501f9c8b4a1e2d3f6001' },
      title: { type: 'string', example: 'Hawa Mahal Twilight Lookbook' },
      caption: {
        type: 'string',
        example: 'Hand-block printed Elephant Tote paired with Kundan Peacock Jhumkas.',
      },
      category: {
        type: 'string',
        enum: ['lookbook', 'artisans', 'jaipur-studio', 'campaigns'],
        example: 'lookbook',
      },
      mediaType: { type: 'string', enum: ['image', 'video'], example: 'image' },
      media: {
        type: 'object',
        properties: {
          url: {
            type: 'string',
            example:
              'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/editorial/hawa-mahal-lookbook.webp',
          },
          publicId: {
            type: 'string',
            example: 'lucky-heritage/editorial/hawa-mahal-lookbook',
          },
        },
      },
      isFeatured: { type: 'boolean', example: true },
      displayOrder: { type: 'integer', example: 1 },
    },
  },
};
