import React, { useEffect, useMemo, useRef, useState } from 'react'
import Papa from 'papaparse'
import Plotly from 'plotly.js-dist-min'
import CalendarHeatmap from './components/CalendarHeatmap.jsx'

function parseMDY(s) {
	const [m, d, y] = s.split('/').map(Number)
	return new Date(y, m - 1, d)
}

function fmtISO(d) {
	const y = d.getFullYear()
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	return `${y}-${m}-${day}`
}

function coerce(row) {
	return {
		dateStr: row.date,
		date: parseMDY(row.date),
		temp_max: Number(row.temp_max),
		temp_min: Number(row.temp_min),
		precipitation_sum: Number(row.precipitation_sum),
		sunrise: row.sunrise,
		sunset: row.sunset,
		windspeed_max: Number(row.windspeed_max),
		winddirection_dominant: Number(row.winddirection_dominant)
	}
}

function average(arr) {
	const v = arr.filter(Number.isFinite)
	return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

function Header({ onFile, from, to, setFrom, setTo, onApply }) {
	return (
		<header className="app-header">
			<div className="brand">
				<div className="logo">⛅</div>
				<div className="title">Weather Analytics</div>
			</div>
			<div className="controls">
				<label className="file-input">
					<input type="file" accept=".csv" onChange={e => e.target.files?.[0] && onFile(e.target.files[0])} />
					<span>Chọn CSV</span>
				</label>
				<div className="divider"></div>
				<label className="date-range"><span>Từ</span><input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
				<label className="date-range"><span>Đến</span><input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
				<button className="btn primary" onClick={onApply}>Lọc</button>
			</div>
		</header>
	)
}

function Stats({ rows }) {
	const tmax = average(rows.map(r => r.temp_max))
	const tmin = average(rows.map(r => r.temp_min))
	const rainAvg = average(rows.map(r => r.precipitation_sum))
	const windAvg = average(rows.map(r => r.windspeed_max))
	const rainMax = Math.max(...rows.map(r => r.precipitation_sum))
	return (
		<section className="stats glass">
			<h2>Tổng quan</h2>
			<div className="stats-grid">
				<div className="stat-card"><div className="label">Số ngày</div><div className="value">{rows.length}</div></div>
				<div className="stat-card"><div className="label">Tmax TB</div><div className="value">{tmax?.toFixed(1) ?? '-'}</div></div>
				<div className="stat-card"><div className="label">Tmin TB</div><div className="value">{tmin?.toFixed(1) ?? '-'}</div></div>
				<div className="stat-card"><div className="label">Mưa TB (mm)</div><div className="value">{rainAvg?.toFixed(1) ?? '-'}</div></div>
				<div className="stat-card"><div className="label">Gió max TB</div><div className="value">{windAvg?.toFixed(1) ?? '-'}</div></div>
				<div className="stat-card"><div className="label">Mưa lớn nhất (mm)</div><div className="value">{Number.isFinite(rainMax) ? rainMax.toFixed(1) : '-'}</div></div>
			</div>
		</section>
	)
}

function usePlotly(data, layout) {
    const ref = useRef(null)
    useEffect(() => {
        if (!ref.current) return
        Plotly.newPlot(ref.current, data, layout, { displayModeBar: true, responsive: true })
        return () => {
            if (ref.current) Plotly.purge(ref.current)
        }
    }, [data, layout])
    return ref
}

function Charts({ rows }) {
	const x = useMemo(() => rows.map(r => r.dateStr), [rows])
	const tempLayout = useMemo(() => ({
		paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', margin: { t: 20, r: 10, b: 40, l: 40 }, legend: { orientation: 'h', y: -0.2 }, xaxis: { tickfont: { color: '#a9b7c6' } }, yaxis: { title: '°C', gridcolor: 'rgba(255,255,255,0.08)', zeroline: false, tickfont: { color: '#a9b7c6' } }
	}), [])
    const tempRef = usePlotly([
		{ x, y: rows.map(r => r.temp_max), type: 'scatter', mode: 'lines', name: 'Tmax', line: { color: '#7cc0ff', width: 2 } },
		{ x, y: rows.map(r => r.temp_min), type: 'scatter', mode: 'lines', name: 'Tmin', line: { color: '#7dffb3', width: 2 } }
    ], tempLayout)

    const rainRef = usePlotly([
		{ x, y: rows.map(r => r.precipitation_sum), type: 'bar', marker: { color: '#7cc0ff' }, name: 'Rain (mm)' }
    ], { paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', margin: { t: 20, r: 10, b: 40, l: 40 }, xaxis: { tickfont: { color: '#a9b7c6' } }, yaxis: { title: 'mm', gridcolor: 'rgba(255,255,255,0.08)', tickfont: { color: '#a9b7c6' } } })

    const windRef = usePlotly([
		{ x, y: rows.map(r => r.windspeed_max), type: 'scatter', mode: 'lines', line: { color: '#ffb86b' }, name: 'Wind max' }
    ], { paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', margin: { t: 20, r: 10, b: 40, l: 40 }, xaxis: { tickfont: { color: '#a9b7c6' } }, yaxis: { gridcolor: 'rgba(255,255,255,0.08)', tickfont: { color: '#a9b7c6' } } })

	// Wind rose
	const bins = useMemo(() => {
		const arr = new Array(16).fill(0)
		rows.forEach(r => {
			const deg = r.winddirection_dominant
			if (!Number.isFinite(deg)) return
			const idx = Math.floor((((deg % 360) + 360) % 360) / 22.5)
			arr[idx] += 1
		})
		return arr
	}, [rows])
    const roseRef = usePlotly([{ r: bins, theta: ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'], type: 'barpolar', marker: { color: '#7dffb3' } }], { paper_bgcolor: 'rgba(0,0,0,0)', polar: { bgcolor: 'rgba(0,0,0,0)', radialaxis: { gridcolor: 'rgba(255,255,255,0.08)', tickfont: { color: '#a9b7c6' } }, angularaxis: { tickfont: { color: '#a9b7c6' } } }, margin: { t: 20, b: 20 } })

    // 3D Surface for Tmax by month/day (requires numeric axes)
    const months = Array.from({ length: 12 }, (_, i) => i + 1)
    const yIdx = rows.map((_, i) => i) // numeric index for each day
    const z = rows.map(r => {
		const row = new Array(12).fill(null)
		row[r.date.getMonth()] = r.temp_max
		return row
	})
    // Build sparse tick labels to avoid overcrowding
    const step = Math.max(1, Math.floor(rows.length / 8))
    const yTickVals = yIdx.filter((_, i) => i % step === 0)
    const yTickText = yTickVals.map(i => x[i])
    // 3D scatter for clearer view with sparse grid
    const scatterX = rows.map(r => r.date.getMonth() + 1)
    const scatterY = yIdx
    const scatterZ = rows.map(r => r.temp_max)
    const surfaceRef = usePlotly([
        { x: scatterX, y: scatterY, z: scatterZ, type: 'scatter3d', mode: 'markers', marker: { size: 3, color: scatterZ, colorscale: 'Turbo' }, name: 'Tmax' }
    ], { scene: { xaxis: { title: 'Tháng', backgroundcolor: 'rgba(255,255,255,0.02)', gridcolor: 'rgba(255,255,255,0.08)', color: '#a9b7c6' }, yaxis: { title: 'Ngày', tickmode: 'array', tickvals: yTickVals, ticktext: yTickText, backgroundcolor: 'rgba(255,255,255,0.02)', gridcolor: 'rgba(255,255,255,0.08)', color: '#a9b7c6' }, zaxis: { title: 'Tmax (°C)', backgroundcolor: 'rgba(255,255,255,0.02)', gridcolor: 'rgba(255,255,255,0.08)', color: '#a9b7c6' } }, paper_bgcolor: 'rgba(0,0,0,0)', margin: { t: 10, b: 10, l: 10, r: 10 } })

	return (
        <section className="charts">
            <div className="panel glass"><h3>Chuỗi thời gian nhiệt độ</h3><div ref={tempRef} className="chart"></div></div>
            <div className="panel glass"><h3>Lượng mưa theo ngày</h3><div ref={rainRef} className="chart"></div></div>
            <div className="panel glass wide"><h3>Bề mặt 3D: Tmax theo tháng/ngày</h3><div ref={surfaceRef} className="chart tall"></div></div>
            <div className="panel glass"><h3>Phong hoa gió</h3><div ref={roseRef} className="chart"></div></div>
            <div className="panel glass"><h3>Gió cực đại theo thời gian</h3><div ref={windRef} className="chart"></div></div>
        </section>
	)
}

export default function App() {
	const [rows, setRows] = useState([])
	const [viewRows, setViewRows] = useState([])
	const [from, setFrom] = useState('')
	const [to, setTo] = useState('')

	useEffect(() => {
		fetch('data.csv')
			.then(r => (r.ok ? r.text() : Promise.reject()))
			.then(text => new Promise(res => Papa.parse(text, { header: true, complete: r => res(r.data) })))
			.then(data => {
				const items = data.filter(r => r.date && r.temp_max && r.temp_min).map(coerce).sort((a, b) => a.date - b.date)
				setRows(items)
				if (items.length) {
					setFrom(fmtISO(items[0].date))
					setTo(fmtISO(items[items.length - 1].date))
					setViewRows(items)
				}
			})
			.catch(() => {})
	}, [])

	const applyFilter = () => {
		const f = from ? new Date(from) : null
		const t = to ? new Date(to) : null
		setViewRows(rows.filter(r => (!f || r.date >= f) && (!t || r.date <= t)))
	}

	return (
		<>
			<Header onFile={file => {
				Papa.parse(file, { header: true, complete: res => {
					const items = res.data.filter(r => r.date && r.temp_max && r.temp_min).map(coerce).sort((a, b) => a.date - b.date)
					setRows(items)
					if (items.length) {
						setFrom(fmtISO(items[0].date))
						setTo(fmtISO(items[items.length - 1].date))
					}
					setViewRows(items)
				}})
			}} from={from} to={to} setFrom={setFrom} setTo={setTo} onApply={applyFilter} />
			<main className="container">
				<Stats rows={viewRows} />
				<Charts rows={viewRows} />
				<CalendarHeatmap rows={viewRows} />
			</main>
			<footer className="app-footer"><div>© 2025 Weather Analytics · React + Plotly</div></footer>
		</>
	)
}


