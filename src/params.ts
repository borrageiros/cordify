import { defineParams } from '@sveltejs/kit/params';

const SNOWFLAKE = /^\d{17,20}$/;

/** Route param matchers. `[guildId=snowflake]` only matches Discord ids. */
export const params = defineParams({
	snowflake: (param) => (SNOWFLAKE.test(param) ? param : undefined)
});
