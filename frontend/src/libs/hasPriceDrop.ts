import type { Item } from '../constants/constants'

export const drop = (item: Item) =>
	item.price != null && item.original != null && item.price < item.original

export const reached = (item: Item) =>
	item.price != null &&
	(item.rule?.condition === 'below'
		? item.price < item.target
		: item.price <= item.target)
