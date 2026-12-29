import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { Limitimer } from './limitimer.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { VARIABLES, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class LimitimerInstance extends InstanceBase {
	/** @type {Limitimer | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions(VARIABLES)
		const { structure, presets } = getPresets(this.label)
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Limitimer(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onChange: () => this.#showState(),
			},
		)
		this.#showState()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#showState() {
		this.setVariableValues(getVariableValues(this.device))
		this.checkAllFeedbacks()
	}
}
