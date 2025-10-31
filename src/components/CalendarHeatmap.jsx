import React, { useEffect, useMemo, useRef } from 'react'
import * as d3 from 'd3'

export default function CalendarHeatmap({ rows }) {
	const ref = useRef(null)

	const data = useMemo(() => rows.map(r => ({ date: r.date, value: r.precipitation_sum })), [rows])

	useEffect(() => {
		const container = ref.current
		if (!container) return
		container.innerHTML = ''

		const width = container.clientWidth || 900
		const cellSize = 15
		const years = Array.from(new Set(data.map(d => d.date.getFullYear()))).sort((a, b) => a - b)

		const svg = d3.select(container)
			.append('svg')
			.attr('width', width)
			.attr('height', years.length * (cellSize * 9))
			.style('display', 'block')
			.style('background', 'transparent')
			.style('border-radius', '12px')
			.style('overflow', 'visible')

		const maxVal = d3.max(data, d => d.value) || 0
		const color = d3.scaleSequential(d3.interpolateTurbo).domain([0, Math.max(1, maxVal)])

		years.forEach((year, yi) => {
			const yearData = data.filter(d => d.date.getFullYear() === year)
			const g = svg.append('g').attr('transform', `translate(40, ${yi * (cellSize * 9) + 20})`)
			g.append('text').text(year).attr('fill', '#a9b7c6').attr('font-size', 12).attr('y', -6)

			const formatDay = d => (d.getDay() + 6) % 7 // Monday=0
			const week = d => d3.timeWeek.count(d3.timeYear(new Date(year, 0, 1)), d)

			g.selectAll('rect')
				.data(d3.timeDays(new Date(year, 0, 1), new Date(year + 1, 0, 1)))
				.join('rect')
				.attr('width', cellSize)
				.attr('height', cellSize)
				.attr('x', d => week(d) * (cellSize + 2))
				.attr('y', d => formatDay(d) * (cellSize + 2))
				.attr('rx', 3)
				.attr('ry', 3)
				.attr('fill', d => {
					const found = yearData.find(r => r.date.toDateString() === d.toDateString())
					return found ? color(found.value) : 'rgba(255,255,255,0.06)'
				})
				.append('title')
				.text(d => {
					const found = yearData.find(r => r.date.toDateString() === d.toDateString())
					return `${d.toLocaleDateString()}\nRain: ${found ? found.value : 0} mm`
				})
		})

		return () => { container.innerHTML = '' }
	}, [data])

	return (
		<div className="panel glass wide">
			<h3>Calendar Heatmap: Lượng mưa (mm)</h3>
			<div ref={ref} className="chart"></div>
		</div>
	)
}


