import { apiSuccess, handleApiError } from "@/lib/apiResponse";
import { AUTH_COOKIE_NAME } from "@/lib/auth";

/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout current user
 *     description: Invalidates the user's authentication token by clearing the auth cookie
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   nullable: true
 *                 message:
 *                   type: string
 *                   example: Logged out successfully
 *         headers:
 *           Set-Cookie:
 *             schema:
 *               type: string
 *               example: auth_token=; HttpOnly; Secure; SameSite=Lax; Max-Age=0
 */
export async function POST() {
  try {
    const response = apiSuccess(null, "Logged out successfully");
    // Overwrite the cookie with an immediately-expired one to clear it.
    response.cookies.set(AUTH_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
