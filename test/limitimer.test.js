import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Limitimer } from '../src/limitimer.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('follows the timer, and sends a command pressed while the connection was closed', async (t) => {
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	const closed = Promise.withResolvers()
	let changed
	const device = new Limitimer(
		{ host: '127.0.0.1', port: server.address().port },
		{
			onStatus: (status) => status === 'disconnected' && closed.resolve(),
			onLog: () => {},
			onChange: () => changed.resolve(),
		},
	)
	t.after(() => {
		device.destroy()
		server.close()
	})
	const [first] = await once(server, 'connection')
	const receive = async (text) => {
		changed = Promise.withResolvers()
		first.write(text)
		await changed.promise
	}

	await receive('>RTSTR=12:34 5B\r\n>GRNLEDON 12\r\n>P1LEDON 34\r\n')
	assert.deepEqual([device.time, device.state, device.lights.P1], ['12:34', 'Running', true])
	await receive('>GRNLEDOF 12\r\n>YELLEDON 34\r\n')
	assert.equal(device.state, 'Sum-up')
	await receive('>REDLEDOF 12\r\n')
	assert.equal(device.state, 'Sum-up')
	await receive('>YELLEDOF 12\r\n')
	assert.equal(device.state, 'Stopped')

	first.end()
	await closed.promise
	device.send('startStop')
	const [second] = await once(server, 'connection')
	assert.equal(String(await once(second, 'data')), '>STOP 66\r')
})

test('saved settings, colours and missing options are converted', () => {
	const value = (v) => ({ isExpression: false, value: v })
	const result = UpgradeScripts[0](
		{ currentConfig: {} },
		{
			config: { host: '10.0.0.1', port: '5000' },
			actions: [{ actionId: 'ttime', options: {} }],
			feedbacks: [
				{ feedbackId: 'Blink', options: { Blink_on_fg: value(1), Blink_on_bg: value(2), Blink_off_bg: value(3) } },
				{ feedbackId: 'state_color', options: { run_fg: value(1) } },
			],
		},
	)
	assert.equal(result.updatedConfig.port, 5000)
	assert.deepEqual(result.updatedActions[0].options, { dir: value('up') })
	assert.equal(result.updatedFeedbacks.length, 1)
	assert.deepEqual(result.updatedFeedbacks[0].style, { color: 1, bgcolor: 2 })
	assert.deepEqual(result.updatedFeedbacks[0].options, {})
})
