import { defineParams } from '@sveltejs/kit/params';
import { SNOWFLAKE_PATTERN } from '#lib/types/snowflake.ts';

/** Route param matchers. `[guildId=snowflake]` only matches Discord ids. */
export const params = defineParams({
	snowflake: (param) => (SNOWFLAKE_PATTERN.test(param) ? param : undefined)
});
