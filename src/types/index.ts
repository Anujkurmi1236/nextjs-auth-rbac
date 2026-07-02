export type Role = "user" | "admin";

export interface JwtPayload {
  sub: string; // user id
  email: string;
  role: Role;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorShape {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export type ApiResult<T> = ApiSuccess<T> | ApiErrorShape;
