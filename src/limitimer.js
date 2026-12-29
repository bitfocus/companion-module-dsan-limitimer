import { InstanceStatus, TCPHelper } from '@companion-module/base'

const COMMANDS = {
	startStop: '>STOP 66',
	repeat: '>REPT 5B',
	clear: '>CLR 01',
	totalTimeUp: '>TTUP 6D',
	totalTimeDown: '>TTDN 5A',
	sumUpTimeUp: '>STUP 6C',
	sumUpTimeDown: '>STDN 59',
	beep: '>BEEP 3C',
	blink: '>BLNK 47',
	seconds: '>SSEC 4E',
	P1: '>PRG1 3A',
	P2: '>PRG2 3B',
	P3: '>PRG3 3C',
	P4: '>SESS 5E',
}

const LIGHTS = {
	P1LED: 'P1',
	P2LED: 'P2',
	P3LED: 'P3',
	SESLED: 'Session',
	BPLED: 'Beep',
	BKLED: 'Blink',
	SM: 'Seconds',
	GRNLED: 'green',
	YELLED: 'yellow',
	REDLED: 'red',
}

// The adapter closes idle connections, so a command can arrive just before the connection is back
const RECONNECT_INTERVAL = 1000
const MAX_WAIT = 3000

export class Limitimer {
	time = '00:00'
	/** @type {Record<string, boolean>} */
	lights = {}

	#tcp
	#events
	#received = ''
	#waiting = []

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onChange: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the adapter')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port, { reconnect_interval: RECONNECT_INTERVAL })
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#tcp.on('connect', () => this.#connected())
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	/** @returns {'Overtime' | 'Sum-up' | 'Running' | 'Stopped' | undefined} */
	get state() {
		const { green, yellow, red } = this.lights
		if (red) return 'Overtime'
		if (yellow) return 'Sum-up'
		if (green) return 'Running'
		if ([green, yellow, red].includes(false)) return 'Stopped'
		return undefined
	}

	destroy() {
		this.#tcp?.destroy()
	}

	send(command) {
		const text = COMMANDS[command]
		if (!this.#tcp || !text) return
		if (this.#tcp.isConnected) this.#write(text)
		else this.#waiting.push({ text, time: Date.now() })
	}

	#connected() {
		this.#received = ''
		const waiting = this.#waiting
		this.#waiting = []
		for (const { text, time } of waiting) {
			if (Date.now() - time <= MAX_WAIT) this.#write(text)
			else this.#events.onLog('warn', `Not connected in time, so this was not sent: ${text}`)
		}
	}

	#write(text) {
		this.#tcp.sendAsync(`${text}\r`).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#receive(text) {
		const lines = (this.#received + text).split(/[\r\n]+/)
		this.#received = lines.pop()
		for (const line of lines) {
			const time = /^>?RTSTR[= ]+([^= ]+)/.exec(line)
			const light = /^>?([A-Z\d]+?)(ON|OF)\b/.exec(line)
			if (time) this.time = time[1]
			else if (LIGHTS[light?.[1]]) this.lights[LIGHTS[light[1]]] = light[2] === 'ON'
		}
		// Reported once per packet, so moving from one light to the next doesn't show up as Stopped
		if (lines.length) this.#events.onChange()
	}
}
