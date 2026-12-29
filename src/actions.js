const direction = (label) => ({
	type: 'dropdown',
	id: 'dir',
	label: 'Direction',
	default: 'up',
	choices: [
		{ id: 'up', label: `${label} Up` },
		{ id: 'down', label: `${label} Down` },
	],
})

export function getActions(instance) {
	const send = (command) => instance.device?.send(command)
	const action = (name, command) => ({ name, options: [], callback: () => send(command) })
	return {
		startStop: action('Start/Stop timer', 'startStop'),
		repeat: action('Repeat timer', 'repeat'),
		ttime: {
			name: 'Total Time Up/Down',
			options: [direction('Total Time')],
			callback: ({ options }) => send(options.dir === 'down' ? 'totalTimeDown' : 'totalTimeUp'),
		},
		sutime: {
			name: 'Sum-up Time Up/Down',
			options: [direction('Sum-up Time')],
			callback: ({ options }) => send(options.dir === 'down' ? 'sumUpTimeDown' : 'sumUpTimeUp'),
		},
		seconds: action('Seconds on/off', 'seconds'),
		beep: action('Beep on/off', 'beep'),
		blink: action('Blink on/off', 'blink'),
		clear: action('Clear timer', 'clear'),
		programs: {
			name: 'Select Program',
			options: [
				{
					type: 'dropdown',
					id: 'pgm',
					label: 'Program',
					default: 'P1',
					choices: [
						{ id: 'P1', label: 'Program 1' },
						{ id: 'P2', label: 'Program 2' },
						{ id: 'P3', label: 'Program 3' },
						{ id: 'P4', label: 'Session' },
					],
				},
			],
			callback: ({ options }) => send(options.pgm),
		},
	}
}
