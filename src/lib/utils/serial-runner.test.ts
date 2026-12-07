import { describe, expect, it } from 'vitest';
import { createSerialRunner } from './serial-runner.ts';

const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('createSerialRunner', () => {
	it('runs tasks one at a time, in call order', async () => {
		const runner = createSerialRunner();
		const log: string[] = [];
		const task = (name: string) => async () => {
			log.push(`${name} start`);
			await tick();
			log.push(`${name} end`);
		};

		await Promise.all([runner.run(task('a')), runner.run(task('b'))]);

		expect(log).toEqual(['a start', 'a end', 'b start', 'b end']);
	});

	it('returns each task result', async () => {
		const runner = createSerialRunner();
		await expect(runner.run(() => Promise.resolve(42))).resolves.toBe(42);
	});

	it('keeps running tasks after one fails', async () => {
		const runner = createSerialRunner();
		const failed = runner.run(() => Promise.reject(new Error('boom')));
		const next = runner.run(() => Promise.resolve('ok'));

		await expect(failed).rejects.toThrow('boom');
		await expect(next).resolves.toBe('ok');
	});
});
