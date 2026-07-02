# API Documentation

## Swagger UI

The API documentation is available via Swagger UI at:

```
http://localhost:3000/docs
```

### How to Access

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3000/docs
   ```

### API Endpoints

#### Authentication
- **POST** `/api/v1/auth/register` - Register a new user account
- **POST** `/api/v1/auth/login` - Login with email and password
- **GET** `/api/v1/auth/me` - Get current authenticated user
- **POST** `/api/v1/auth/logout` - Logout current user

#### Products
- **GET** `/api/v1/products` - Get paginated list of products
- **POST** `/api/v1/products` - Create a new product
- **GET** `/api/v1/products/{id}` - Get product by ID
- **PUT** `/api/v1/products/{id}` - Update a product (owner or admin only)
- **DELETE** `/api/v1/products/{id}` - Delete a product (admin only)

### Authentication

The API supports two authentication methods:

1. **Bearer Token (JWT)**: Include the token in the Authorization header
   ```
   Authorization: Bearer <token>
   ```

2. **Cookie**: The JWT token is automatically set in the `auth_token` cookie on login/register

### Testing with Swagger UI

1. **Register a new user**:
   - Navigate to the "Authentication" section
   - Click on the "POST /api/v1/auth/register" endpoint
   - Click "Try it out"
   - Enter your credentials:
     ```json
     {
       "name": "John Doe",
       "email": "john@example.com",
       "password": "Password123"
     }
     ```
   - Click "Execute"
   - The response will include your user data and auth token

2. **Login**:
   - Click on the "POST /api/v1/auth/login" endpoint
   - Enter your credentials:
     ```json
     {
       "email": "john@example.com",
       "password": "Password123"
     }
     ```
   - Click "Execute"

3. **Authorize for protected endpoints**:
   - Click the "Authorize" button at the top of the page
   - Paste your JWT token (from login/register response)
   - Click "Authorize" and then "Close"
   - Now you can test protected endpoints

4. **Test protected endpoints**:
   - Try out the "/api/v1/products" GET endpoint to fetch products
   - Try creating a product with POST "/api/v1/products"

### Response Format

All API responses follow a consistent format:

**Success Response (2xx)**:
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

**Error Response (4xx, 5xx)**:
```json
{
  "success": false,
  "message": "Error description",
  "errors": {
    "fieldName": ["error message 1", "error message 2"]
  }
}
```

### Role-Based Access Control

- **First User**: Automatically becomes an `admin`
- **Subsequent Users**: Created with `user` role
- **Admin Operations**:
  - Delete any product (DELETE `/api/v1/products/{id}`)
  - Manage all products
- **User Operations**:
  - Edit only their own products
  - Create products
  - View all products

### Error Codes

- **400**: Bad Request - Invalid input or malformed request
- **401**: Unauthorized - Missing or invalid authentication
- **403**: Forbidden - Insufficient permissions for the operation
- **404**: Not Found - Resource does not exist
- **409**: Conflict - Resource already exists (e.g., email already registered)
- **500**: Internal Server Error

## JSON Spec

The raw OpenAPI specification is available at:

```
http://localhost:3000/api/swagger.json
```

You can import this into tools like:
- Postman
- Insomnia
- VS Code REST Client
- API testing frameworks
