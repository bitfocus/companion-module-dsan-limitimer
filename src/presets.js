import { combineRgb } from '@companion-module/base'
import { ON_STYLE, STATE_COLORS } from './feedbacks.js'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)
const BLUE = combineRgb(0, 0, 255)
const RED = combineRgb(255, 0, 0)

export function getPresets(label) {
	const preset = (text, size, bgcolor, actionId, options = {}, feedbacks = []) => ({
		type: 'simple',
		name: text.replace('\n', ' '),
		style: { text, size, color: WHITE, bgcolor },
		steps: [{ down: [{ actionId, options }], up: [] }],
		feedbacks,
	})
	const withLight = (light, ...rest) => preset(...rest, [{ feedbackId: light, options: {}, style: ON_STYLE }])

	const presets = {
		startStop: {
			...preset(`$(${label}:state)\n$(${label}:time)`, 14, BLACK, 'startStop', {}, [
				{ feedbackId: 'state_color', options: STATE_COLORS },
			]),
			name: 'Start / Stop',
		},
		repeat: preset('Repeat', 18, BLUE, 'repeat'),
		totalTimeUp: preset('Total\nTime Up', 14, BLUE, 'ttime', { dir: 'up' }),
		totalTimeDown: preset('Total\nTime Down', 14, BLUE, 'ttime', { dir: 'down' }),
		sumUpTimeUp: preset('Sum-up\nTime Up', 14, BLUE, 'sutime', { dir: 'up' }),
		sumUpTimeDown: preset('Sum-up\nTime Down', 14, BLUE, 'sutime', { dir: 'down' }),
		blink: withLight('Blink', 'Blink', 18, BLACK, 'blink', {}),
		beep: withLight('Beep', 'Beep', 18, BLACK, 'beep', {}),
		clear: preset('Clear', 18, RED, 'clear'),
		seconds: withLight('Seconds', 'Seconds', 14, BLACK, 'seconds', {}),
		program1: withLight('P1', 'PGM 1', 18, BLACK, 'programs', { pgm: 'P1' }),
		program2: withLight('P2', 'PGM 2', 18, BLACK, 'programs', { pgm: 'P2' }),
		program3: withLight('P3', 'PGM 3', 18, BLACK, 'programs', { pgm: 'P3' }),
		session: withLight('Session', 'Session', 18, BLACK, 'programs', { pgm: 'P4' }),
	}
	return { presets, structure: [{ id: 'timer', name: 'Timer control', definitions: Object.keys(presets) }] }
}
