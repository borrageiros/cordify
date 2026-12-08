import type { LavalinkNode } from 'lavalink-client';
import type { AdminNode } from '#lib/types/admin.ts';

/** What a node reports about itself, for the admin page. Its id is `host:port`; never its password. */
export function summarizeNode(node: LavalinkNode): AdminNode {
	const { stats } = node;
	return {
		id: node.id,
		players: stats.players,
		playingPlayers: stats.playingPlayers,
		cpuPercent: Math.round(stats.cpu.lavalinkLoad * 100),
		uptimeMs: stats.uptime
	};
}
