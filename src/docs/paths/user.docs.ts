/**
 * OpenAPI 3.0.3 paths for Group 3 (User Profile & Addresses) and Group 4 (Cart & Wishlist).
 */
export const userPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/users/me': {
    get: {
      tags: ['3. User Profile & Addresses'],
      summary: 'Get current customer profile',
      security: [{ UserBearerAuth: [] }],
      responses: {
        200: {
          description: 'Full customer profile with addresses, cart count & billing preferences',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Customer profile retrieved.',
                data: {
                  id: '675a101f9c8b4a1e2d3f4001',
                  fullName: 'Aarav Sharma',
                  email: 'aarav.sharma@example.com',
                  mobileNumber: '+919829012345',
                  addresses: [
                    {
                      id: '675a201f9c8b4a1e2d3f4a01',
                      label: 'Home',
                      recipientName: 'Aarav Sharma',
                      mobileNumber: '+919829012345',
                      street: '14, Johari Bazaar, Badi Chaupar',
                      landmark: 'Near Hawa Mahal',
                      city: 'Jaipur',
                      state: 'Rajasthan',
                      pincode: '302001',
                      isDefault: true,
                    },
                  ],
                  cartCount: 2,
                  wishlistCount: 4,
                  billingPreferences: {
                    gstin: '08AABCU9603R1ZM',
                    companyName: 'Sharma Heritage Exports Pvt Ltd',
                  },
                  isEmailVerified: true,
                  isActive: true,
                },
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
    patch: {
      tags: ['3. User Profile & Addresses'],
      summary: 'Update customer profile & GST billing preferences',
      security: [{ UserBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              fullName: 'Aarav Vikram Sharma',
              mobileNumber: '+919829012345',
              billingPreferences: {
                gstin: '08AABCU9603R1ZM',
                companyName: 'Sharma Heritage Exports Pvt Ltd',
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Customer profile updated',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Customer profile updated.',
                data: {
                  id: '675a101f9c8b4a1e2d3f4001',
                  fullName: 'Aarav Vikram Sharma',
                  email: 'aarav.sharma@example.com',
                  mobileNumber: '+919829012345',
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/users/me/avatar': {
    post: {
      tags: ['3. User Profile & Addresses'],
      summary: 'Upload customer profile avatar to Cloudinary',
      security: [{ UserBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['avatar'],
              properties: {
                avatar: {
                  type: 'string',
                  format: 'binary',
                  description: 'Profile image file (JPEG, PNG, WEBP, AVIF; max 5MB)',
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Avatar uploaded to Cloudinary',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Profile avatar updated.',
                data: {
                  id: '675a101f9c8b4a1e2d3f4001',
                  profileImage: {
                    url: 'https://res.cloudinary.com/lucky-heritage/image/upload/v1734000000/lucky-heritage/avatars/aarav.webp',
                    publicId: 'lucky-heritage/avatars/aarav',
                  },
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/users/me/addresses': {
    post: {
      tags: ['3. User Profile & Addresses'],
      summary: 'Add a new delivery address',
      security: [{ UserBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              label: 'Home',
              recipientName: 'Aarav Sharma',
              mobileNumber: '+919829012345',
              street: '14, Johari Bazaar, Badi Chaupar',
              landmark: 'Near Hawa Mahal',
              city: 'Jaipur',
              state: 'Rajasthan',
              pincode: '302001',
              isDefault: true,
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Address added',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Address added successfully.',
                data: [
                  {
                    id: '675a201f9c8b4a1e2d3f4a01',
                    label: 'Home',
                    recipientName: 'Aarav Sharma',
                    city: 'Jaipur',
                    state: 'Rajasthan',
                    pincode: '302001',
                    isDefault: true,
                  },
                ],
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/users/me/addresses/{addressId}': {
    patch: {
      tags: ['3. User Profile & Addresses'],
      summary: 'Update a saved delivery address',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'addressId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a201f9c8b4a1e2d3f4a01',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              label: 'Work',
              city: 'Ahmedabad',
              state: 'Gujarat',
              pincode: '380009',
              isDefault: false,
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Address updated',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Address updated successfully.',
                data: [],
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
    delete: {
      tags: ['3. User Profile & Addresses'],
      summary: 'Delete a saved delivery address',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'addressId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a201f9c8b4a1e2d3f4a01',
        },
      ],
      responses: {
        200: {
          description: 'Address deleted',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Address removed successfully.',
                data: [],
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/users/me/cart': {
    get: {
      tags: ['4. Cart & Liked Products (Wishlist)'],
      summary: 'Get populated customer cart',
      security: [{ UserBearerAuth: [] }],
      responses: {
        200: {
          description: 'Populated cart items',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Cart retrieved.',
                data: [
                  {
                    productId: '675a1b2c3d4e5f6a7b8c9d01',
                    variant: 'Antique Gold',
                    quantity: 2,
                    product: {
                      id: '675a1b2c3d4e5f6a7b8c9d01',
                      title: 'Meenakari Royal Peacock Jhumka Earrings',
                      price: 3499,
                      discountPercent: 15,
                      finalPrice: 2974,
                    },
                  },
                ],
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
    post: {
      tags: ['4. Cart & Liked Products (Wishlist)'],
      summary: 'Add product to cart',
      security: [{ UserBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              productId: '675a1b2c3d4e5f6a7b8c9d01',
              variant: 'Antique Gold',
              quantity: 2,
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Item added to cart',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Item added to cart.',
                data: [],
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
      },
    },
  },

  '/api/v1/users/me/cart/{productId}': {
    patch: {
      tags: ['4. Cart & Liked Products (Wishlist)'],
      summary: 'Update cart item quantity',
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
          'application/json': {
            example: {
              quantity: 3,
              variant: 'Antique Gold',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Cart updated',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Cart updated.',
                data: [],
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
    delete: {
      tags: ['4. Cart & Liked Products (Wishlist)'],
      summary: 'Remove item from cart',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'productId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a1b2c3d4e5f6a7b8c9d01',
        },
        {
          name: 'variant',
          in: 'query',
          required: false,
          schema: { type: 'string' },
          example: 'Antique Gold',
        },
      ],
      responses: {
        200: {
          description: 'Item removed from cart',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Item removed from cart.',
                data: [],
              },
            },
          },
        },
      },
    },
  },

  '/api/v1/users/me/wishlist': {
    get: {
      tags: ['4. Cart & Liked Products (Wishlist)'],
      summary: 'Get liked/wishlist products',
      security: [{ UserBearerAuth: [] }],
      responses: {
        200: {
          description: 'List of saved Jaipuri products',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Wishlist retrieved.',
                data: [],
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/users/me/wishlist/toggle/{productId}': {
    post: {
      tags: ['4. Cart & Liked Products (Wishlist)'],
      summary: 'Toggle product in wishlist',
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
      responses: {
        200: {
          description: 'Wishlist toggled',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Added to wishlist.',
                data: {
                  liked: true,
                  wishlistCount: 4,
                },
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
