import { DEFAULT_PORT } from './config.js'
import { LIGHT_NAMES, ON_STYLE } from './feedbacks.js'

// These options had no default in version 1
const MISSING_OPTIONS = { ttime: ['dir', 'up'], sutime: ['dir', 'up'], programs: ['pgm', 'P1'] }

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text, and the feedbacks for the lights had their colours as options
	(_context, { config, actions, feedbacks }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		for (const action of actions) {
			const [id, value] = MISSING_OPTIONS[action.actionId] ?? []
			if (!id || action.options[id]) continue
			action.options[id] = { isExpression: false, value }
			result.updatedActions.push(action)
		}
		for (const feedback of feedbacks) {
			const id = feedback.feedbackId
			if (!LIGHT_NAMES[id]) continue
			feedback.style = {
				...feedback.style,
				color: feedback.options[`${id}_on_fg`]?.value ?? ON_STYLE.color,
				bgcolor: feedback.options[`${id}_on_bg`]?.value ?? ON_STYLE.bgcolor,
			}
			feedback.options = {}
			result.updatedFeedbacks.push(feedback)
		}
		return result
	},
]
