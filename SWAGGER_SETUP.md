# Swagger Documentation Setup Guide

## Installation Complete ✅

Swagger documentation has been successfully added to your Next.js Auth RBAC API.

## Quick Start

### 1. Start the Development Server

```bash
npm run dev
```

### 2. Access Swagger UI

Open your browser and navigate to:
```
http://localhost:3000/docs
```

## What's Included

### New Files Created

1. **[src/lib/swagger.ts](src/lib/swagger.ts)** - Swagger configuration and OpenAPI spec generator
2. **[src/app/docs/page.tsx](src/app/docs/page.tsx)** - Swagger UI frontend component
3. **[src/app/api/swagger.json/route.ts](src/app/api/swagger.json/route.ts)** - API endpoint to serve the OpenAPI spec
4. **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Detailed API documentation

### Updated Files

- **[src/app/api/v1/auth/login/route.ts](src/app/api/v1/auth/login/route.ts)** - Added JSDoc with OpenAPI spec
- **[src/app/api/v1/auth/register/route.ts](src/app/api/v1/auth/register/route.ts)** - Added JSDoc with OpenAPI spec
- **[src/app/api/v1/auth/me/route.ts](src/app/api/v1/auth/me/route.ts)** - Added JSDoc with OpenAPI spec
- **[src/app/api/v1/auth/logout/route.ts](src/app/api/v1/auth/logout/route.ts)** - Added JSDoc with OpenAPI spec
- **[src/app/api/v1/products/route.ts](src/app/api/v1/products/route.ts)** - Added JSDoc with OpenAPI spec
- **[src/app/api/v1/products/[id]/route.ts](src/app/api/v1/products/[id]/route.ts)** - Added JSDoc with OpenAPI spec

### New Dependencies

```json
{
  "swagger-jsdoc": "^6.x",
  "swagger-ui-express": "^5.x",
  "next-swagger-doc": "^0.x"
}
```

## Features

✅ **Full OpenAPI 3.0 Specification** - Industry-standard API documentation
✅ **Interactive Swagger UI** - Test endpoints directly from the browser
✅ **JWT Authentication** - Bearer token and cookie-based auth documentation
✅ **Role-Based Access Control** - Clear documentation of admin vs user endpoints
✅ **Complete Endpoint Documentation** - All 6 API endpoints documented with:
  - Request/response schemas
  - Query parameters
  - Path parameters
  - Authentication requirements
  - HTTP status codes
  - Error messages

## Available Endpoints

### Authentication (Public)
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout (authenticated)
- `GET /api/v1/auth/me` - Get current user (authenticated)

### Products (Authenticated)
- `GET /api/v1/products` - List products with pagination
- `POST /api/v1/products` - Create product
- `GET /api/v1/products/{id}` - Get product by ID
- `PUT /api/v1/products/{id}` - Update product (owner/admin)
- `DELETE /api/v1/products/{id}` - Delete product (admin only)

## How to Use Swagger UI

### 1. Register/Login
1. Expand the "Authentication" section
2. Click on "POST /api/v1/auth/register"
3. Click "Try it out"
4. Enter sample data:
   ```json
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "Password123"
   }
   ```
5. Click "Execute"

### 2. Authenticate for Protected Endpoints
1. Copy the JWT token from the response
2. Click the "Authorize" button at the top
3. Paste the token
4. Click "Authorize" then "Close"

### 3. Test Protected Endpoints
Now you can test any protected endpoint like:
- `GET /api/v1/products` - Get all products
- `POST /api/v1/products` - Create a new product
- `GET /api/v1/auth/me` - Get your user info

## Endpoints

### View Raw OpenAPI Spec
```
http://localhost:3000/api/swagger.json
```

This can be imported into:
- Postman
- Insomnia
- VS Code REST Client
- Other API testing tools

## Example: Using with Postman

1. Go to `http://localhost:3000/api/swagger.json`
2. Copy the entire JSON response
3. In Postman: `File > Import > Raw text`
4. Paste the JSON
5. All endpoints are now available in your Postman collection

## Example: Using with cURL

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123"
  }'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'

# Get current user (use token from login response)
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── auth/
│   │       │   ├── login/route.ts
│   │       │   ├── register/route.ts
│   │       │   ├── me/route.ts
│   │       │   └── logout/route.ts
│   │       └── products/
│   │           ├── route.ts
│   │           └── [id]/route.ts
│   ├── docs/
│   │   └── page.tsx              ← Swagger UI
│   └── swagger.json/
│       └── route.ts              ← OpenAPI spec endpoint
├── lib/
│   └── swagger.ts                ← Swagger configuration
└── ...
```

## Customization

### Update API Title/Description

Edit [src/lib/swagger.ts](src/lib/swagger.ts):
```typescript
info: {
  title: 'Your API Title',
  version: '1.0.0',
  description: 'Your API description',
}
```

### Add More Endpoints

Add JSDoc comments to your route files following the pattern:
```typescript
/**
 * @swagger
 * /api/v1/your-endpoint:
 *   get:
 *     summary: Your endpoint summary
 *     description: Your endpoint description
 *     tags:
 *       - Your Tag
 *     responses:
 *       200:
 *         description: Success response
 */
export async function GET(req: NextRequest) {
  // Your implementation
}
```

### Production Deployment

Make sure to update the server URLs in [src/lib/swagger.ts](src/lib/swagger.ts):
```typescript
servers: [
  {
    url: 'http://localhost:3000',
    description: 'Development Server',
  },
  {
    url: 'https://your-production-domain.com',
    description: 'Production Server',
  },
]
```

## Troubleshooting

### Swagger UI shows "Loading..." indefinitely
- Check that `npm run dev` is running
- Verify `/api/swagger.json` returns valid JSON
- Check browser console for CORS errors

### Missing endpoints in Swagger
- Ensure JSDoc comments follow the exact format
- Check that files are in the correct location
- Restart the dev server

### Authentication not working in Swagger UI
- Make sure to get a token from login/register first
- Click the "Authorize" button and paste the token
- Token must be the JWT string without "Bearer" prefix

## Next Steps

1. ✅ Start the dev server: `npm run dev`
2. ✅ Visit http://localhost:3000/docs
3. ✅ Test your API endpoints
4. ✅ Share the Swagger UI link with your team
5. ✅ Import the OpenAPI spec into your API testing tools

## Support

For more information on:
- **Swagger/OpenAPI**: https://swagger.io/specification/
- **Next.js API Routes**: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
- **Swagger UI**: https://github.com/swagger-api/swagger-ui
- **swagger-jsdoc**: https://github.com/Surnet/swagger-jsdoc

---

Happy documenting! 🚀
