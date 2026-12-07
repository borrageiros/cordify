import { z } from 'zod';
import type { LavalinkManager } from 'lavalink-client';

const voicePayloadSchema = z.looseObject({ guild_id: z.string() });

export type VoicePacketType = 'VOICE_STATE_UPDATE' | 'VOICE_SERVER_UPDATE';

/**
 * Forwards a raw Discord voice gateway payload to Lavalink, which needs the session and server
 * data to connect to the voice channel itself.
 */
export async function forwardVoicePacket(
	manager: LavalinkManager,
	type: VoicePacketType,
	data: unknown
): Promise<void> {
	const payload = voicePayloadSchema.safeParse(data);
	if (!payload.success) return;
	// `lavalink-client` types this parameter with its own shapes, but at runtime it expects the
	// raw Discord payload, which is what is passed here. The cast is limited to this call.
	await manager.sendRawData({ t: type, d: payload.data } as unknown as Parameters<
		LavalinkManager['sendRawData']
	>[0]);
}
