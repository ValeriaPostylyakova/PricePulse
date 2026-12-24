export function parseProductUrl(value: string) {
	try {
		const raw = value.trim()
		const url = new URL(
			/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`,
		)
		return ['http:', 'https:'].includes(url.protocol) &&
			url.hostname.includes('.')
			? url
			: null
	} catch {
		return null
	}
}
