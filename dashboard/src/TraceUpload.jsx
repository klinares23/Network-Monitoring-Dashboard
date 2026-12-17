import { useState } from 'react'

export default function TraceUpload() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  async function handleUpload(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setStats(null)
    setError('')

    try {
      const response = await fetch('/api/trace', {
        method: 'POST',
        body: formData,
      })
      const result = await response.json().catch(() => null)

      if (!response.ok || !result) {
        throw new Error(result?.error ?? `Upload failed (${response.status}).`)
      }

      setStats(result)
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <section>
      <h2>Wireshark Trace Analysis</h2>
      <form onSubmit={handleUpload}>
        <label htmlFor="trace">Capture file </label>
        <input id="trace" name="trace" type="file" accept=".pcap,.pcapng" required />
        <button type="submit">Analyze trace</button>
      </form>

      {error && <p role="alert">{error}</p>}

      {stats && (
        <dl>
          <dt>Total packets</dt>
          <dd>{stats.total_packets}</dd>
          <dt>ICMP packets</dt>
          <dd>{stats.icmp_packets}</dd>
          <dt>Trace duration (seconds)</dt>
          <dd>{stats.duration_seconds}</dd>
        </dl>
      )}
    </section>
  )
}