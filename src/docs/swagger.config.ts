import { SwaggerUiOptions } from 'swagger-ui-express';
import { env } from '../config/env';
import { openApiResponses } from './components/responses.docs';
import { openApiSchemas } from './components/schemas.docs';
import { adminPaths } from './paths/admin.docs';
import { adminAuthPaths } from './paths/adminAuth.docs';
import { editorialPaths } from './paths/editorial.docs';
import { orderBillingPaths } from './paths/orderBilling.docs';
import { productPaths } from './paths/product.docs';
import { reviewPaths } from './paths/review.docs';
import { userPaths } from './paths/user.docs';
import { userAuthPaths } from './paths/userAuth.docs';

/**
 * Master OpenAPI 3.0.3 specification aggregating all Lucky Heritage Co. schemas,
 * security schemes, ordered tag groups, and route path modules.
 */
export const swaggerSpec: Record<string, unknown> = {
  openapi: '3.0.3',
  info: {
    title: 'Lucky Heritage Co. — REST API',
    version: '1.0.0',
    description:
      'Production-ready Node.js, Express, TypeScript, MongoDB Atlas, Cloudinary, Brevo & Stripe REST API powering the Lucky Heritage Co. Customer Storefront and Admin Management Panel (MVVM Architecture).',
    contact: {
      name: 'Lucky Heritage Co. Engineering',
      email: env.BREVO_SENDER_EMAIL,
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: '1. Customer Auth (Email + OTP)', description: 'Passwordless Email + 6-digit OTP login & signup' },
    { name: '2. Admin Auth', description: 'Isolated Admin login & profile endpoints' },
    { name: '3. User Profile & Addresses', description: 'Customer profile, Cloudinary avatar & address book' },
    { name: '4. Cart & Liked Products (Wishlist)', description: 'Persistent server-side cart & wishlist sync' },
    { name: '5. Products (Public Storefront)', description: 'Catalog filtering, featured & motif-related products' },
    { name: '6. Orders, Billing & Invoice Email', description: 'UK VAT bill calculation, Stripe Checkout & Webhooks, and Brevo Tax Invoices' },
    { name: '7. Blogs & Gallery (Public)', description: 'Jaipur Journal & Lookbook Gallery' },
    { name: '8. Admin — Dashboard & Analytics', description: 'Revenue, order, customer & low-stock insights' },
    { name: '9. Admin — Products & Media (Images/Videos)', description: 'Product CRUD & Cloudinary image/video uploads' },
    { name: '10. Admin — Users, Orders & Editorial', description: 'Customer status, order fulfillment & Blog/Gallery CRUD' },
  ],
  components: {
    securitySchemes: {
      UserBearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Customer JWT issued by `/api/v1/auth/user/verify-otp` (`JWT_USER_SECRET`).',
      },
      AdminBearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Admin JWT issued by `/api/v1/auth/admin/login` (`JWT_ADMIN_SECRET`).',
      },
    },
    schemas: openApiSchemas,
    responses: openApiResponses,
  },
  paths: {
    ...userAuthPaths,
    ...adminAuthPaths,
    ...userPaths,
    ...productPaths,
    ...reviewPaths,
    ...orderBillingPaths,
    ...editorialPaths,
    ...adminPaths,
  },
};

/**
 * Custom Swagger UI display & authorization persistence options.
 */
export const swaggerUiOptions: SwaggerUiOptions = {
  customSiteTitle: 'Lucky Heritage Co. — API Docs',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    tagsSorter: 'alpha',
  },
};
