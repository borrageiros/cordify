import type { RequestHandler } from './$types';
import { getAuth } from '#lib/server/auth/auth.ts';
import { setActivitySessionCookie } from '#lib/server/auth/cookies.ts';
import { AppError } from '#lib/server/errors.ts';
import { logger } from '#lib/server/logger.ts';
import { errorResponse } from '#lib/server/web/error-response.ts';
import { activityLoginRequestSchema, type ActivityLoginResponse } from '#lib/types/activity.ts';

/**
 * Login inside a Discord Activity, where the iframe cannot be redirected to the consent
 * screen: the SDK's `authorize()` gives the page a code, which it posts here with the guild the
 * Activity was opened in, the only one the session reaches. Sets the session cookie and answers the access token for the SDK's `authenticate()`, or `{ code, params }`.
 */
export const POST: RequestHandler = async ({ request, cookies, locals }) => {
	const body = activityLoginRequestSchema.safeParse(await request.json().catch(() => null));
	if (!body.success) {
		return errorResponse(new AppError('INVALID_REQUEST', 'invalid activity login'), logger, {});
	}
	try {
		const login = await getAuth().completeActivityLogin(
			body.data.code,
			body.data.guildId,
			locals.sessionToken
		);
		setActivitySessionCookie(cookies, login.sessionToken);
		const answer: ActivityLoginResponse = { accessToken: login.accessToken };
		return Response.json(answer);
	} catch (cause) {
		logger.error('activity login failed', { error: cause });
		return errorResponse(
			new AppError('LOGIN_FAILED', 'activity login failed', { cause }),
			logger,
			{}
		);
	}
};
