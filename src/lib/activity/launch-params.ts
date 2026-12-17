/** Discord adds it to the URL when it opens the app as an Activity, along with the SDK's other parameters. */
export const ACTIVITY_FRAME_PARAM = 'frame_id';

/** Whether a request is Discord opening the app as an Activity. */
export function isActivityLaunch(url: URL): boolean {
	return url.searchParams.has(ACTIVITY_FRAME_PARAM);
}
