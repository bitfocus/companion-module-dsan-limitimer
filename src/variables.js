const LIGHTS = ['P1', 'P2', 'P3', 'Session', 'Beep', 'Blink', 'Seconds']

export const VARIABLES = {
	state: { name: 'State of timer (Running, Sum-up, Overtime, Stopped)' },
	P1: { name: 'Program 1 (On, Off)' },
	P2: { name: 'Program 2 (On, Off)' },
	P3: { name: 'Program 3 (On, Off)' },
	Session: { name: 'Session (On, Off)' },
	Beep: { name: 'Beep (On, Off)' },
	Blink: { name: 'Blink (On, Off)' },
	Seconds: { name: 'Seconds (On, Off)' },
	time: { name: 'Current time of timer (mm:ss)' },
	time_m: { name: 'Current time of timer (minutes)' },
	time_s: { name: 'Current time of timer (seconds)' },
}

/** @param {import('./limitimer.js').Limitimer} device */
export function getVariableValues(device) {
	const [minutes, seconds] = device.time.split(':')
	const values = { state: device.state, time: device.time, time_m: minutes, time_s: seconds }
	for (const id of LIGHTS) if (id in device.lights) values[id] = device.lights[id] ? 'On' : 'Off'
	return values
}
