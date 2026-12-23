import { useCallback, useEffect, useRef, useState } from 'react'

const INACTIVITY_LIMIT = 60_000
const MAX_ACTIVITY_ITEMS = 30

const iconPaths = {
  activity: <><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></>,
  clicks: <><path d="m5 3 14 9-7 1-3 7L5 3Z" /><path d="m14 14 5 5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  display: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M8 22h8m-4-4v4" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
  location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  mouse: <><rect x="5" y="3" width="14" height="18" rx="7" /><path d="M12 3v6" /></>,
  scroll: <><path d="M8 5a4 4 0 0 1 8 0v14a4 4 0 0 1-8 0V5Z" /><path d="M12 7v3m-7 2H3m18 0h-2" /></>,
  form: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6m-6 4h6m-6 4h3" /></>,
  system: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.1h-2.6v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6v-2.6h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1L9 6.6l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.1h2.6v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1A1.7 1.7 0 0 0 19 10c.2.6.8 1 1.5 1h.1v2.6h-.1a1.7 1.7 0 0 0-1.1 1.4Z" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
}

function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {iconPaths[name]}
    </svg>
  )
}

function detectBrowser() {
  const userAgent = navigator.userAgent
  if (/Edg\//.test(userAgent)) return 'Microsoft Edge'
  if (/OPR\/|Opera/.test(userAgent)) return 'Opera'
  if (/Firefox\//.test(userAgent)) return 'Mozilla Firefox'
  if (/Chrome\//.test(userAgent)) return 'Google Chrome'
  if (/Safari\//.test(userAgent)) return 'Safari'
  return 'Unknown browser'
}

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60
  return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, '0')).join(':')
}

function formatTime(timestamp) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(timestamp)
}

function SectionTitle({ icon, title, caption, trailing }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="section-icon">
          <Icon name={icon} className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-slate-900">{title}</h2>
          {caption && <p className="mt-1 text-xs leading-5 text-slate-500">{caption}</p>}
        </div>
      </div>
      {trailing}
    </div>
  )
}

function MetricCard({ icon, label, value, detail, accent = 'blue' }) {
  return (
    <article className="metric-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.04em] text-slate-900">{value}</p>
        </div>
        <span className={`metric-icon metric-icon-${accent}`}>
          <Icon name={icon} className="h-[19px] w-[19px]" />
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{detail}</p>
    </article>
  )
}

function ActivityItem({ item }) {
  const icon = item.type === 'click'
    ? 'clicks'
    : item.type === 'scroll'
      ? 'scroll'
      : item.type === 'form'
        ? 'form'
        : item.type === 'location'
          ? 'location'
          : 'activity'

  return (
    <li className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
      <span className={`activity-icon activity-icon-${item.type}`}>
        <Icon name={icon} className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-slate-800">{item.label}</p>
        <p className="mt-1 text-[11px] text-slate-400">{item.detail}</p>
      </div>
      <time className="shrink-0 text-[11px] tabular-nums text-slate-400" dateTime={new Date(item.timestamp).toISOString()}>
        {formatTime(item.timestamp)}
      </time>
    </li>
  )
}

export default function App() {
  const sessionStartedAt = useRef(Date.now())
  const lastActivityAt = useRef(Date.now())
  const sequence = useRef(0)
  const lastScrollLogAt = useRef(0)
  const [clicks, setClicks] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isActive, setIsActive] = useState(true)
  const [screenSize, setScreenSize] = useState(`${window.screen.width} × ${window.screen.height}`)
  const [pageUrl, setPageUrl] = useState(window.location.href)
  const [logs, setLogs] = useState(() => [{
    id: 0,
    type: 'system',
    label: 'Tracking session started',
    detail: 'This tab · just now',
    timestamp: Date.now(),
  }])
  const [locationState, setLocationState] = useState({ status: 'idle', message: '' })

  const addActivity = useCallback((type, label, detail = 'This tab') => {
    const timestamp = Date.now()
    setLogs((current) => [{
      id: ++sequence.current,
      type,
      label,
      detail,
      timestamp,
    }, ...current].slice(0, MAX_ACTIVITY_ITEMS))
  }, [])

  useEffect(() => {
    const markActive = () => {
      lastActivityAt.current = Date.now()
    }

    const handleClick = () => {
      markActive()
      setClicks((current) => current + 1)
      addActivity('click', 'Click detected', 'Page interaction')
    }

    const handleScroll = () => {
      markActive()
      const now = Date.now()
      if (now - lastScrollLogAt.current >= 1000) {
        lastScrollLogAt.current = now
        addActivity('scroll', 'Page scrolled', 'Scroll interaction')
      }
    }

    const handleFormInteraction = (event) => {
      if (event.target instanceof Element && event.target.closest('input, select, textarea')) {
        markActive()
        addActivity(
          'form',
          event.type === 'change' ? 'Form field changed' : 'Form field focused',
          'Field values are not collected',
        )
      }
    }

    const handleSubmit = (event) => {
      if (event.target instanceof HTMLFormElement) {
        markActive()
        addActivity('form', 'Form submitted', 'Form contents are not collected')
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        markActive()
        addActivity('system', 'Dashboard active', 'Tab became visible')
      } else {
        addActivity('system', 'Dashboard paused', 'Tab is in the background')
      }
    }

    const handleResize = () => {
      setScreenSize(`${window.screen.width} × ${window.screen.height}`)
    }

    const updateStatusAndTime = () => {
      setElapsedSeconds(Math.floor((Date.now() - sessionStartedAt.current) / 1000))
      setPageUrl(window.location.href)
      setIsActive(
        document.visibilityState === 'visible'
        && Date.now() - lastActivityAt.current < INACTIVITY_LIMIT,
      )
    }

    const updateUrl = () => setPageUrl(window.location.href)

    document.addEventListener('click', handleClick)
    document.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('focusin', handleFormInteraction)
    document.addEventListener('change', handleFormInteraction)
    document.addEventListener('submit', handleSubmit)
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('resize', handleResize)
    window.addEventListener('popstate', updateUrl)
    window.addEventListener('hashchange', updateUrl)

    const intervalId = window.setInterval(updateStatusAndTime, 1000)
    updateStatusAndTime()

    return () => {
      document.removeEventListener('click', handleClick)
      document.removeEventListener('scroll', handleScroll)
      document.removeEventListener('focusin', handleFormInteraction)
      document.removeEventListener('change', handleFormInteraction)
      document.removeEventListener('submit', handleSubmit)
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('popstate', updateUrl)
      window.removeEventListener('hashchange', updateUrl)
      window.clearInterval(intervalId)
    }
  }, [addActivity])

  const requestLocation = () => {
    addActivity('location', 'Location request started', 'Permission requested by user')
    if (!window.isSecureContext) {
      setLocationState({
        status: 'error',
        message: 'Location is only available on a secure connection (HTTPS or localhost).',
      })
      addActivity('location', 'Location unavailable', 'A secure connection is required')
      return
    }

    if (!navigator.geolocation) {
      setLocationState({ status: 'error', message: 'Geolocation is not supported by this browser.' })
      addActivity('location', 'Location unavailable', 'Geolocation is not supported')
      return
    }

    setLocationState({ status: 'loading', message: 'Waiting for browser permission…' })
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const message = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)} · ±${Math.round(coords.accuracy)} m`
        setLocationState({ status: 'success', message })
        addActivity('location', 'Location received', `Accuracy ±${Math.round(coords.accuracy)} m`)
      },
      (error) => {
        let message = 'Could not retrieve your location. Please try again.'
        if (error.code === error.PERMISSION_DENIED) {
          message = 'Location permission was denied. Allow it in your browser settings to try again.'
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = 'Your location is currently unavailable. Please try again.'
        } else if (error.code === error.TIMEOUT) {
          message = 'The location request timed out. Please try again.'
        }
        setLocationState({ status: 'error', message })
        addActivity('location', 'Location request not completed', error.code === error.PERMISSION_DENIED ? 'Permission denied' : 'Location unavailable')
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    )
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-6 text-slate-800 sm:px-6 sm:py-9 lg:px-8">
      <div className="mx-auto max-w-[1120px]">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="brand-mark"><Icon name="activity" className="h-5 w-5" /></span>
            <div>
              <p className="text-[15px] font-bold tracking-[-0.03em] text-slate-900">Pulse</p>
              <p className="text-[11px] font-medium text-slate-500">Activity dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-2 shadow-sm shadow-slate-900/[0.02]">
            <span className={`status-dot ${isActive ? 'status-dot-active' : ''}`} />
            <span className="text-xs font-semibold text-slate-700">{isActive ? 'Active now' : 'Inactive'}</span>
            <span className="hidden text-[11px] text-slate-400 sm:inline">· this browser</span>
          </div>
        </header>

        <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue-600">Live overview</p>
            <h1 className="text-[27px] font-semibold leading-tight tracking-[-0.045em] text-slate-950 sm:text-[32px]">User activity</h1>
            <p className="mt-2 text-[13px] text-slate-500">A real-time view of activity in your current browser session.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="live-indicator" />
            Live tracking
          </div>
        </section>

        <section aria-label="Activity metrics" className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard icon="clicks" label="Total clicks" value={clicks.toLocaleString()} detail="Interactions in this session" accent="blue" />
          <MetricCard icon="clock" label="Time on page" value={formatDuration(elapsedSeconds)} detail="Since this dashboard was opened" accent="violet" />
          <MetricCard icon="activity" label="User status" value={isActive ? 'Active' : 'Inactive'} detail={isActive ? 'Activity within the last minute' : 'No activity in the last minute'} accent={isActive ? 'green' : 'amber'} />
          <MetricCard icon="form" label="Recent events" value={logs.length.toLocaleString()} detail={`Showing up to ${MAX_ACTIVITY_ITEMS} latest events`} accent="cyan" />
        </section>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="dashboard-card">
            <SectionTitle icon="activity" title="Recent activity" caption="Events from your current browsing session" trailing={<span className="event-count">{logs.length} events</span>} />
            <div className="mt-5 border-t border-slate-100 pt-4">
              <ol aria-live="polite" aria-relevant="additions" className="divide-y divide-slate-100">
                {logs.map((item) => <ActivityItem key={item.id} item={item} />)}
              </ol>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4">
            <section className="dashboard-card">
              <SectionTitle icon="display" title="Device & browser" caption="Environment details for this session" />
              <dl className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
                <div className="detail-row">
                  <dt><span className="detail-icon"><Icon name="display" className="h-4 w-4" /></span>Screen resolution</dt>
                  <dd>{screenSize} px</dd>
                </div>
                <div className="detail-row">
                  <dt><span className="detail-icon"><Icon name="globe" className="h-4 w-4" /></span>Browser</dt>
                  <dd>{detectBrowser()}</dd>
                </div>
                <div className="detail-row detail-row-url">
                  <dt><span className="detail-icon"><Icon name="globe" className="h-4 w-4" /></span>Current page</dt>
                  <dd title={pageUrl}>{pageUrl}</dd>
                </div>
              </dl>
            </section>

            <section className="dashboard-card">
              <SectionTitle icon="form" title="Form interaction demo" caption="Try a field or submit to see events appear" />
              <form className="mt-5 border-t border-slate-100 pt-4" onSubmit={(event) => event.preventDefault()}>
                <label htmlFor="activity-demo-field" className="block text-xs font-medium text-slate-600">
                  Sample field
                  <input
                    id="activity-demo-field"
                    autoComplete="off"
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    placeholder="Type anything…"
                    type="text"
                  />
                </label>
                <button type="submit" className="location-button mt-3">Submit demo</button>
              </form>
              <p className="mt-3 text-[11px] leading-5 text-slate-400">Only focus, change, and submit events are tracked. Field contents are never collected.</p>
            </section>

            <section className="dashboard-card">
              <SectionTitle icon="location" title="Location" caption="Only requested when you press the button" />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="location-mark"><Icon name="location" className="h-[18px] w-[18px]" /></span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-slate-800">
                      {locationState.status === 'success' ? 'Location detected' : 'Location not shared'}
                    </p>
                    <p className={`mt-1 max-w-[340px] text-xs leading-5 ${locationState.status === 'error' ? 'text-rose-600' : 'text-slate-500'}`}>
                      {locationState.message || 'Your browser will ask permission before sharing your location.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="location-button"
                  disabled={locationState.status === 'loading'}
                  onClick={requestLocation}
                >
                  {locationState.status === 'loading' ? 'Requesting…' : locationState.status === 'success' ? 'Refresh location' : 'Get location'}
                </button>
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[11px] text-slate-400">
                <Icon name="shield" className="h-3.5 w-3.5" />
                Location stays in this tab and is not sent to a server.
              </p>
            </section>
          </div>
        </div>

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
          <span>Session started {formatTime(sessionStartedAt.current)}</span>
          <span className="flex items-center gap-1.5"><Icon name="shield" className="h-3.5 w-3.5" /> Activity stays in this browser session</span>
        </footer>
      </div>
    </main>
  )
}
