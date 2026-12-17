import { useCallback, useEffect, useRef, useState } from 'react'
import TraceUpload from './TraceUpload.jsx'
import MeasurementChart from './MeasurementChart.jsx'

function getConnectionStatus(packetLoss) {
  if (packetLoss == null) return { label: 'Unavailable', state: 'unknown' }
  if (packetLoss === 100) return { label: 'No replies', state: 'down' }
  if (packetLoss > 0) return { label: 'Some replies lost', state: 'degraded' }
  return { label: 'Reachable', state: 'up' }
}

export default function App() {
  const [measurements, setMeasurements] = useState([])
  const latest = measurements[0] ?? null
  const connectionStatus = getConnectionStatus(latest?.packet_loss)
  const [message, setMessage] = useState('')

  const requestInProgress = useRef(false)

  const loadMeasurements = useCallback(async () => {
    if (requestInProgress.current) return
    requestInProgress.current = true

    try {
      const response = await fetch('/api/measurements')
      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`)
      }

      const rows = await response.json()
      setMeasurements(rows)
      setMessage(rows.length === 0 ? 'No measurements saved yet.' : '')
    } catch (error) {
      setMessage(error.message)
    } finally {
      requestInProgress.current = false
    }
  }, [])

  useEffect(() => {
    const initialLoad = setTimeout(loadMeasurements, 0)
    const timer = setInterval(loadMeasurements, 5000)
    return () => {
      clearTimeout(initialLoad)
      clearInterval(timer)
    }
  }, [loadMeasurements])

  return (
    <main>
      <h1>Network Monitoring Dashboard</h1>
      <button onClick={loadMeasurements}>Load latest measurement</button>
      {message && <p>{message}</p>}

      {latest && (
        <dl>
          <dt>Connection status (last ping round)</dt>
          <dd data-connection-status={connectionStatus.state}>{connectionStatus.label}</dd>
          <dt>Average RTT (ms)</dt>
          <dd>{latest.average_rtt ?? 'Unavailable'}</dd>
          <dt>Packet loss (%)</dt>
          <dd>{latest.packet_loss ?? 'Unavailable'}</dd>
          <dt>Recorded at (UTC)</dt>
          <dd>{latest.recorded_at}</dd>
        </dl>
      )}
      {measurements.length > 0 && (
        <div className="chart-grid">
          <MeasurementChart
            measurements={measurements}
            field="average_rtt"
            label="Average RTT (ms)"
            color="#54eef1"
          />
          <MeasurementChart
            measurements={measurements}
            field="packet_loss"
            label="Packet loss (%)"
            color="#ff70b5"
            yMax={100}
          />
        </div>
      )}
      <TraceUpload />
    </main>
  )
}
