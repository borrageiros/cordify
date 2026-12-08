import { ADMIN_USER_IDS } from '$app/env/private';

/** Whether `userId` is one of the bot admins listed in `ADMIN_USER_IDS`. */
export function isAdmin(userId: string, adminIds: readonly string[] = ADMIN_USER_IDS): boolean {
	return adminIds.includes(userId);
}
