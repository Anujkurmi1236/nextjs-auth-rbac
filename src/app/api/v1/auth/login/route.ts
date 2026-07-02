import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/validation";
import { verifyPassword, signToken, authCookieOptions, AUTH_COOKIE_NAME } from "@/lib/auth";
import { apiSuccess, handleApiError, HttpError } from "@/lib/apiResponse";

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login user with email and password
 *     description: Authenticate user and receive JWT token for future authenticated requests
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Password123
 *     responses:
 *       200:
 *         description: Login successful, returns user data and sets auth token in cookie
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
 *                 message:
 *                   type: string
 *                   example: Logged in successfully
 *         headers:
 *           Set-Cookie:
 *             schema:
 *               type: string
 *               example: auth_token=eyJhbGc...; HttpOnly; Secure; SameSite=Lax
 *       401:
 *         description: Invalid email or password
 *       400:
 *         description: Invalid request body
 */
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    // .select("+password") because the schema excludes it by default
    const user = await User.findOne({ email }).select("+password");

    // Same error message whether the email doesn't exist or the password
    // is wrong, so a caller can't use this endpoint to enumerate accounts.
    if (!user || !(await verifyPassword(password, user.password))) {
      throw new HttpError("Invalid email or password", 401);
    }

    const token = signToken({ sub: user._id.toString(), email: user.email, role: user.role });

    const response = apiSuccess(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      "Logged in successfully"
    );
    response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions());
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
