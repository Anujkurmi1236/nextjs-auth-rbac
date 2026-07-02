import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validation";
import { hashPassword, signToken, authCookieOptions, AUTH_COOKIE_NAME } from "@/lib/auth";
import { apiSuccess, handleApiError, HttpError } from "@/lib/apiResponse";

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user account
 *     description: Create a new user account. First user automatically becomes admin, subsequent users are created with 'user' role. Returns JWT token for immediate authentication.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 80
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 description: Must contain uppercase, lowercase, and number
 *                 example: Password123
 *     responses:
 *       201:
 *         description: Account created successfully, returns user data and sets auth token in cookie
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *                       enum: [user, admin]
 *                       description: First user is 'admin', others are 'user'
 *                 message:
 *                   type: string
 *                   example: Account created successfully
 *       409:
 *         description: Email already exists
 *       400:
 *         description: Invalid request body or password requirements not met
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, email, password } = registerSchema.parse(body);

    const existing = await User.findOne({ email });
    if (existing) {
      throw new HttpError("An account with this email already exists", 409);
    }

    const hashed = await hashPassword(password);

    // First registered user becomes admin automatically so there's always
    // at least one admin account to manage the system; every user after
    // that defaults to the "user" role. Promote further admins via the
    // seed script or directly in the database.
    const userCount = await User.countDocuments();
    const role = userCount === 0 ? "admin" : "user";

    const user = await User.create({ name, email, password: hashed, role });

    const token = signToken({ sub: user._id.toString(), email: user.email, role: user.role });

    const response = apiSuccess(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      "Account created successfully",
      201
    );
    response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions());
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
