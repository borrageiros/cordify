/** Discord ids (snowflakes), as they reach the app in URLs and request bodies. */
import { z } from 'zod';

/** A Discord id: 17 to 20 digits. */
export const SNOWFLAKE_PATTERN = /^\d{17,20}$/;

/** A Discord id sent by the browser. */
export const snowflakeSchema = z.string().regex(SNOWFLAKE_PATTERN);
