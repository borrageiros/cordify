import type { CommandHandler } from '../command-context.ts';
import { clear } from './clear.ts';
import type { CommandName } from '#lib/types/commands.ts';
import { effect } from './effect.ts';
import { eq } from './eq.ts';
import { leave } from './leave.ts';
import { loop } from './loop.ts';
import { lyrics } from './lyrics.ts';
import { move } from './move.ts';
import { pause } from './pause.ts';
import { play } from './play.ts';
import { previous } from './previous.ts';
import { queue } from './queue.ts';
import { radio } from './radio.ts';
import { remove } from './remove.ts';
import { resume } from './resume.ts';
import { seek } from './seek.ts';
import { shuffle } from './shuffle.ts';
import { skip } from './skip.ts';
import { sleep } from './sleep.ts';
import { stop } from './stop.ts';
import { volume } from './volume.ts';

/** The handler of every command. Typed by `CommandName`, so a command cannot lack one. */
export const COMMAND_HANDLERS: Readonly<Record<CommandName, CommandHandler>> = {
	play,
	radio,
	skip,
	stop,
	leave,
	queue,
	lyrics,
	pause,
	resume,
	previous,
	seek,
	volume,
	eq,
	effect,
	sleep,
	loop,
	shuffle,
	move,
	remove,
	clear
};
