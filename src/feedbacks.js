import { combineRgb } from '@companion-module/base'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)

export const ON_STYLE = { color: WHITE, bgcolor: combineRgb(255, 0, 0) }

// Option ids are the ones buttons were saved with in version 1
const STATES = {
	Running: { id: 'run', color: WHITE, bgcolor: combineRgb(0, 255, 0) },
	'Sum-up': { id: 'Sumup', color: BLACK, bgcolor: combineRgb(255, 255, 0) },
	Overtime: { id: 'Overtime', color: WHITE, bgcolor: combineRgb(255, 0, 0) },
	Stopped: { id: 'Stopped', color: WHITE, bgcolor: BLACK },
}

export const STATE_COLORS = Object.fromEntries(
	Object.values(STATES).flatMap(({ id, color, bgcolor }) => [
		[`${id}_fg`, color],
		[`${id}_bg`, bgcolor],
	]),
)

export const LIGHT_NAMES = {
	P1: 'Program 1 is active',
	P2: 'Program 2 is active',
	P3: 'Program 3 is active',
	Session: 'Session is active',
	Seconds: 'Seconds is on',
	Beep: 'Beep is on',
	Blink: 'Blink is on',
}

export function getFeedbacks(instance) {
	const feedbacks = {
		// One feedback with a colour per state, so buttons from version 1 keep all their colours
		state_color: {
			type: 'advanced',
			name: 'Change color from state',
			description: 'Give the button a different color for each state of the timer',
			affectedProperties: ['color', 'bgcolor'],
			options: Object.entries(STATES).flatMap(([name, { id, color, bgcolor }]) => [
				{ type: 'colorpicker', id: `${id}_fg`, label: `${name}: text color`, default: color },
				{ type: 'colorpicker', id: `${id}_bg`, label: `${name}: background color`, default: bgcolor },
			]),
			callback: ({ options }) => {
				const state = STATES[instance.device?.state]
				return state ? { color: options[`${state.id}_fg`], bgcolor: options[`${state.id}_bg`] } : {}
			},
		},
	}
	for (const [light, name] of Object.entries(LIGHT_NAMES))
		feedbacks[light] = {
			type: 'boolean',
			name,
			defaultStyle: ON_STYLE,
			options: [],
			callback: () => instance.device?.lights[light] === true,
		}
	return feedbacks
}
