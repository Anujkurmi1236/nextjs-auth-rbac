import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { requireAuth, requireRole } from "@/lib/auth";
import { productUpdateSchema } from "@/lib/validation";
import { apiSuccess, handleApiError, HttpError } from "@/lib/apiResponse";

function assertValidId(id: string) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError("Invalid product id", 400);
  }
}

/**
 * @swagger
 * /api/v1/products/{id}:
 *   get:
 *     summary: Get product by ID
 *     description: Retrieve a single product by its ID. Any authenticated user can view products.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Product details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       400:
 *         description: Invalid product ID format
 *       401:
 *         description: Unauthorized - authentication required
 *       404:
 *         description: Product not found
 *   put:
 *     summary: Update product
 *     description: Update a product. Only the product owner or admin can update a product.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 120
 *               description:
 *                 type: string
 *                 maxLength: 2000
 *               price:
 *                 type: number
 *                 minimum: 0
 *               quantity:
 *                 type: integer
 *                 minimum: 0
 *               category:
 *                 type: string
 *     responses:
 *       200:
 *         description: Product updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Product'
 *       400:
 *         description: Invalid product ID or request body
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - only owner or admin can edit
 *       404:
 *         description: Product not found
 *   delete:
 *     summary: Delete product
 *     description: Delete a product. Only admin users can delete products.
 *     tags:
 *       - Products
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Product MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Product deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Invalid product ID
 *       401:
 *         description: Unauthorized - authentication required
 *       403:
 *         description: Forbidden - admin access required
 *       404:
 *         description: Product not found
 */
// Any authenticated user can view a single product.
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    requireAuth(req);
    assertValidId(params.id);
    await connectDB();

    const product = await Product.findById(params.id);
    if (!product) throw new HttpError("Product not found", 404);

    return apiSuccess(product);
  } catch (err) {
    return handleApiError(err);
  }
}

// Owner or admin can update a product.
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = requireAuth(req);
    assertValidId(params.id);
    await connectDB();

    const product = await Product.findById(params.id);
    if (!product) throw new HttpError("Product not found", 404);

    const isOwner = product.createdBy.toString() === user.sub;
    if (!isOwner && user.role !== "admin") {
      throw new HttpError("You can only edit your own products", 403);
    }

    const body = await req.json();
    const updates = productUpdateSchema.parse(body);

    Object.assign(product, updates);
    await product.save();

    return apiSuccess(product, "Product updated");
  } catch (err) {
    return handleApiError(err);
  }
}

// Admin-only delete - demonstrates role-based restriction beyond ownership.
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    requireRole(req, ["admin"]);
    assertValidId(params.id);
    await connectDB();

    const product = await Product.findByIdAndDelete(params.id);
    if (!product) throw new HttpError("Product not found", 404);

    return apiSuccess(null, "Product deleted");
  } catch (err) {
    return handleApiError(err);
  }
}
