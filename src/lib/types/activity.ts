/** The Activity's login request and answer, validated on both sides (`POST /auth/activity`). */
import { z } from 'zod';

/** The code the SDK's `authorize()` gave the page. */
export const activityLoginRequestSchema = z.object({ code: z.string().min(1) });
export type ActivityLoginRequest = z.infer<typeof activityLoginRequestSchema>;

/** The access token the page passes to the SDK's `authenticate()`. */
export const activityLoginResponseSchema = z.object({ accessToken: z.string().min(1) });
export type ActivityLoginResponse = z.infer<typeof activityLoginResponseSchema>;
