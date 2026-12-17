import { useEffect, useRef } from 'react'
import Chart from 'chart.js/auto'
Chart.defaults.color = '#c8b9db'
Chart.defaults.borderColor = 'rgba(200, 185, 219, 0.18)'

export default function MeasurementChart({ measurements, field, label, color, yMax }) {
  const canvasRef = useRef(null)
  const chartRef = useRef(null)

  useEffect(() => {
    const chart = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label,
          data: [],
          borderColor: color,
          backgroundColor: color,
        }],
      },
      options: {
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 5,
              maxRotation: 0,
              callback(value) {
                return this.getLabelForValue(value).slice(11)
              },
            },
          },
          y: { min: 0, max: yMax },
        },
      },
    })
    chartRef.current = chart

    return () => chart.destroy()
  }, [label, color, yMax])

  useEffect(() => {
    const chart = chartRef.current
    const oldestFirst = [...measurements].reverse()

    chart.data.labels = oldestFirst.map(row => row.recorded_at)
    chart.data.datasets[0].data = oldestFirst.map(row => row[field])
    chart.update('none')
  }, [measurements, field, label, color, yMax])

  return (
    <div className="chart-panel">
      <canvas ref={canvasRef} role="img" aria-label={`${label} by recording time in UTC`} />
    </div>
  )
}