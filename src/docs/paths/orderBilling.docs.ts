/**
 * OpenAPI 3.0.3 paths for Group 6: Orders, Billing & Invoice Email (UK GBP £ / Stripe).
 */
export const orderBillingPaths: Record<string, Record<string, unknown>> = {
  '/api/v1/orders/calculate-bill': {
    post: {
      tags: ['6. Orders, Billing & Invoice Email'],
      summary: 'Live UK VAT (20%) & discount bill preview (GBP £)',
      description:
        'Calculates item discounts, promo codes (`JAIPUR10`, `HERITAGE20`), UK shipping (`Free >= £100`), and 20% UK Standard VAT in GBP (£).',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              items: [
                {
                  productId: '675a1b2c3d4e5f6a7b8c9d01',
                  variant: 'Antique Gold',
                  quantity: 2,
                },
              ],
              shippingState: 'Greater London',
              couponCode: 'JAIPUR10',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Itemized UK VAT bill breakdown (GBP £)',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Bill calculated successfully.',
                data: {
                  vatRate: 20,
                  currency: 'gbp',
                  freeShippingThreshold: 100,
                  amountForFreeShipping: 0,
                  billSummary: {
                    itemsMrpTotal: 150.0,
                    productDiscountTotal: 20.0,
                    couponCode: 'JAIPUR10',
                    couponDiscount: 13.0,
                    netAmount: 117.0,
                    vatAmount: 23.4,
                    shippingFee: 0,
                    grandTotal: 140.4,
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

  '/api/v1/orders/checkout': {
    post: {
      tags: ['6. Orders, Billing & Invoice Email'],
      summary: 'Create pending GBP order & Stripe Checkout Session',
      security: [{ UserBearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              items: [
                {
                  productId: '675a1b2c3d4e5f6a7b8c9d01',
                  variant: 'Antique Gold',
                  quantity: 2,
                },
              ],
              shippingAddress: {
                recipientName: 'Oliver Bennett',
                mobileNumber: '+447700900123',
                street: '10 Downing Street',
                landmark: 'Westminster',
                city: 'London',
                state: 'Greater London',
                pincode: 'SW1A 1AA',
              },
              billingDetails: {
                billingName: 'Oliver Bennett',
                email: 'oliver.bennett@example.co.uk',
                mobileNumber: '+447700900123',
                billingAddress: '10 Downing Street, Westminster, London, SW1A 1AA',
                gstin: 'GB123456789',
              },
              couponCode: 'JAIPUR10',
              gateway: 'stripe',
            },
          },
        },
      },
      responses: {
        201: {
          description: 'Pending order & Stripe Checkout Session created',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Stripe checkout session initialized.',
                data: {
                  sessionId: 'cs_test_a1b2c3d4e5f6g7h8i9j0',
                  checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_a1b2c3d4e5f6g7h8i9j0',
                  order: {
                    id: '675a301f9c8b4a1e2d3f9901',
                    orderNumber: 'LHC-2026-482910',
                    invoiceNumber: 'INV-2026-482910',
                    orderStatus: 'placed',
                    currency: 'gbp',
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

  '/api/v1/orders/session-status/{sessionId}': {
    get: {
      tags: ['6. Orders, Billing & Invoice Email'],
      summary: 'Retrieve Stripe Checkout Session status & matching order',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'sessionId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: 'cs_test_a1b2c3d4e5f6g7h8i9j0',
        },
      ],
      responses: {
        200: {
          description: 'Stripe session status & order retrieved',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Stripe checkout session status retrieved.',
                data: {
                  sessionId: 'cs_test_a1b2c3d4e5f6g7h8i9j0',
                  status: 'complete',
                  paymentStatus: 'paid',
                  order: {
                    id: '675a301f9c8b4a1e2d3f9901',
                    orderNumber: 'LHC-2026-482910',
                    invoiceNumber: 'INV-2026-482910',
                    orderStatus: 'confirmed',
                    currency: 'gbp',
                  },
                },
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
      },
    },
  },

  '/api/v1/webhooks/stripe': {
    post: {
      tags: ['6. Orders, Billing & Invoice Email'],
      summary: 'Stripe Webhook handler (raw body + stripe-signature)',
      description:
        'Verifies `stripe-signature` using `STRIPE_WEBHOOK_SECRET`, handles `checkout.session.completed` idempotently, decrements stock, clears cart, and sends the Brevo UK VAT invoice email.',
      parameters: [
        {
          name: 'stripe-signature',
          in: 'header',
          required: true,
          schema: { type: 'string' },
          example: 't=1734000000,v1=5257a869e7ecebeda32affa62cdca3fa51cad7e77a0e56ff536d0ce8e108d8bd',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              id: 'evt_1QZx92Xyz789012',
              object: 'event',
              type: 'checkout.session.completed',
              data: {
                object: {
                  id: 'cs_test_a1b2c3d4e5f6g7h8i9j0',
                  object: 'checkout.session',
                  currency: 'gbp',
                  amount_total: 14040,
                  payment_status: 'paid',
                  payment_intent: 'pi_3QZx92Xyz789012',
                  customer_email: 'oliver.bennett@example.co.uk',
                  metadata: {
                    orderId: '675a301f9c8b4a1e2d3f9901',
                    orderNumber: 'LHC-2026-482910',
                  },
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Webhook event acknowledged',
          content: {
            'application/json': {
              example: {
                received: true,
                eventType: 'checkout.session.completed',
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
      },
    },
  },

  '/api/v1/orders/my-orders': {
    get: {
      tags: ['6. Orders, Billing & Invoice Email'],
      summary: 'List authenticated customer order history',
      security: [{ UserBearerAuth: [] }],
      responses: {
        200: {
          description: 'Customer orders retrieved',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Orders retrieved.',
                data: [],
              },
            },
          },
        },
        401: { $ref: '#/components/responses/Unauthorized' },
      },
    },
  },

  '/api/v1/orders/{orderId}': {
    get: {
      tags: ['6. Orders, Billing & Invoice Email'],
      summary: 'Get single order & UK VAT Invoice breakdown',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'orderId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a301f9c8b4a1e2d3f9901',
        },
      ],
      responses: {
        200: {
          description: 'Order & UK VAT Invoice retrieved',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  message: { type: 'string' },
                  data: { $ref: '#/components/schemas/Order' },
                },
              },
            },
          },
        },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },

  '/api/v1/orders/{orderId}/send-invoice': {
    post: {
      tags: ['6. Orders, Billing & Invoice Email'],
      summary: 'Forward formatted UK VAT Invoice HTML email via Brevo',
      security: [{ UserBearerAuth: [] }],
      parameters: [
        {
          name: 'orderId',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          example: '675a301f9c8b4a1e2d3f9901',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            example: {
              recipientEmail: 'accounts@clientcompany.co.uk',
            },
          },
        },
      },
      responses: {
        200: {
          description: 'UK VAT Invoice forwarded via Brevo',
          content: {
            'application/json': {
              example: {
                success: true,
                message: 'Tax Invoice forwarded to accounts@clientcompany.co.uk.',
                data: {
                  orderNumber: 'LHC-2026-482910',
                  invoiceNumber: 'INV-2026-482910',
                  invoiceSentAt: '2026-12-11T07:05:00.000Z',
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/ValidationError' },
        404: { $ref: '#/components/responses/NotFound' },
      },
    },
  },
};
