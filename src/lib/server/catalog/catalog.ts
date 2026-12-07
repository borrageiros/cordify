import { singleton } from '../singleton.ts';
import { TrackCatalog } from './track-catalog.ts';

/** The app-wide catalog of tracks shown to the web. */
export function getTrackCatalog(): TrackCatalog {
	return singleton('trackCatalog', () => new TrackCatalog());
}
