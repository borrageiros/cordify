import { describe, expect, it, vi } from 'vitest';
import { createNodeProbe } from './probe.ts';
import { candidate } from './test-helpers.ts';

const info = {
	version: { semver: '4.2.2' },
	sourceManagers: ['youtube', 'spotify'],
	plugins: [{ name: 'lavasrc-plugin' }]
};
const stats = { playingPlayers: 3, cpu: { lavalinkLoad: 0.2 } };

function fakeFetch(responses: Record<string, Response>): typeof fetch {
	return vi.fn((input: string | URL | Request) => {
		const path = new URL(input instanceof Request ? input.url : input).pathname;
		return Promise.resolve(responses[path] ?? new Response(null, { status: 404 }));
	});
}

describe('createNodeProbe', () => {
	it('reports a node as healthy with its capabilities and load', async () => {
		const probe = createNodeProbe(
			fakeFetch({ '/v4/info': Response.json(info), '/v4/stats': Response.json(stats) })
		);

		await expect(probe(candidate('a.example.com'))).resolves.toMatchObject({
			kind: 'healthy',
			capabilities: {
				version: '4.2.2',
				sourceManagers: ['youtube', 'spotify'],
				plugins: ['lavasrc-plugin']
			},
			load: { playingPlayers: 3, cpuLoad: 0.2 }
		});
	});

	it('sends the node password and uses https for secure nodes', async () => {
		const fetcher = fakeFetch({
			'/v4/info': Response.json(info),
			'/v4/stats': Response.json(stats)
		});
		await createNodeProbe(fetcher)(candidate('a.example.com', { password: 'pw' }));

		expect(fetcher).toHaveBeenCalledWith(
			'https://a.example.com:443/v4/info',
			expect.objectContaining({ headers: { Authorization: 'pw' } })
		);
	});

	it('reports a node as unhealthy when an endpoint fails', async () => {
		const probe = createNodeProbe(fakeFetch({ '/v4/info': Response.json(info) }));
		await expect(probe(candidate('a.example.com'))).resolves.toMatchObject({ kind: 'unhealthy' });
	});

	it('reports a node as unhealthy when it does not speak the v4 API', async () => {
		const probe = createNodeProbe(
			fakeFetch({
				'/v4/info': Response.json({ hello: 'world' }),
				'/v4/stats': Response.json(stats)
			})
		);
		await expect(probe(candidate('a.example.com'))).resolves.toMatchObject({ kind: 'unhealthy' });
	});

	it('reports a node as unhealthy when the request throws', async () => {
		const probe = createNodeProbe(vi.fn(() => Promise.reject(new Error('ECONNREFUSED'))));
		await expect(probe(candidate('a.example.com'))).resolves.toEqual({
			kind: 'unhealthy',
			reason: 'ECONNREFUSED'
		});
	});
});
