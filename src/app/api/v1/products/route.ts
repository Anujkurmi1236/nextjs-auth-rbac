import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { requireAuth } from "@/lib/auth";
import { productCreateSchema, paginationSchema } from "@/lib/validation";
import { apiSuccess, handleApiError } from "@/lib/apiResponse";

/**
 * @swagger
 * /api/v1/products:
 *   get:
 *     summary: Get paginated list of products
 *     description: Retrieve products with optional filtering by category and search query. Any authenticated user can view products.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - name: category
 *         in: query
 *         schema:
 *           type: string
 *         description: Filter by product category
 *       - name: search
 *         in: query
 *         schema:
 *           type: string
 *         description: Search in product name (case-insensitive)
 *     responses:
 *       200:
 *         description: List of products with pagination metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     items:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Product'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *       401:
 *         description: Unauthorized - authentication required
 *   post:
 *     summary: Create a new product
 *     description: Create a new product. Any authenticated user can create products. Product ownership is tracked via createdBy field.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - quantity
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 120
 *                 example: Laptop
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *                 example: High performance laptop
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 example: 999.99
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *                 example: 5
 *               category:
 *                 type: string
 *                 example: Electronics
 *     responses:
 *       201:
 *         description: Product created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized - authentication required
 */
// Any authenticated user (user or admin) can browse products.
export async function GET(req: NextRequest) {
  try {
    requireAuth(req);
    await connectDB();

    const searchParams = req.nextUrl.searchParams;
    const { page, limit, category, search } = paginationSchema.parse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      search: searchParams.get("search") ?? undefined,
    });

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: "i" };

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return apiSuccess({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

// Any authenticated user can create a product; ownership is tracked via
// createdBy so we can later restrict edits to the owner or an admin.
export async function POST(req: NextRequest) {
  try {
    const user = requireAuth(req);
    await connectDB();

    const body = await req.json();
    const parsed = productCreateSchema.parse(body);

    const product = await Product.create({ ...parsed, createdBy: user.sub });

    return apiSuccess(product, "Product created", 201);
  } catch (err) {
    return handleApiError(err);
  }
}
