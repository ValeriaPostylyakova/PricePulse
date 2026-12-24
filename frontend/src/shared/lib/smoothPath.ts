export function smooth(points: number[][]): string {
	return points
		.map(([x, y], i) => {
			if (i === 0) return `M${x},${y}`
			const [px, py] = points[i - 1]
			const mid = (px + x) / 2
			return `C${mid},${py} ${mid},${y} ${x},${y}`
		})
		.join(' ')
}
