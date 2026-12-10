import { FormEvent, ReactNode, useEffect, useState } from 'react'
import repositoryEvents from './data/eventos.json'

type Category = 'Música' | 'Teatro' | 'Feria' | 'Gastronomía' | 'Cultura' | 'Deportes'
type View = 'agenda' | 'calendar' | 'detail' | 'login' | 'admin'

type EventItem = {
  id: string
  name: string
  date: string
  time: string
  place: string
  address?: string
  category: Category
  description: string
  instagram?: string
  image?: string
  art: string
}

const categories: Category[] = ['Música', 'Teatro', 'Feria', 'Gastronomía', 'Cultura', 'Deportes']

const initialEvents = repositoryEvents as EventItem[]

function removeExpired(events: EventItem[]) {
  const cutoff = new Date()
  cutoff.setHours(0, 0, 0, 0)
  cutoff.setDate(cutoff.getDate() - 30)
  return events.filter((event) => new Date(`${event.date}T23:59:59`) >= cutoff)
}

const monthNames = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function Icon({
  name,
  size = 20,
}: {
  name: 'calendar' | 'clock' | 'pin' | 'arrow' | 'instagram' | 'upload' | 'check' | 'menu' | 'close'
  size?: number
}) {
  const paths: Record<typeof name, ReactNode> = {
    calendar: (
      <>
        <path d="M6 2v3M14 2v3M3 8h14M4 4h12a1 1 0 0 1 1 1v12H3V5a1 1 0 0 1 1-1Z" />
        <path d="M6 11h2M11 11h3M6 14h2M11 14h3" />
      </>
    ),
    clock: (
      <>
        <circle cx="10" cy="10" r="8" />
        <path d="M10 6v4l3 2" />
      </>
    ),
    pin: (
      <>
        <path d="M10 18s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
        <circle cx="10" cy="8" r="2" />
      </>
    ),
    arrow: <path d="m7 4 6 6-6 6" />,
    instagram: (
      <>
        <rect x="3" y="3" width="14" height="14" rx="4" />
        <circle cx="10" cy="10" r="3.2" />
        <circle cx="14.7" cy="5.5" r=".7" fill="currentColor" stroke="none" />
      </>
    ),
    upload: (
      <>
        <path d="M10 14V3M6 7l4-4 4 4M3 13v4h14v-4" />
      </>
    ),
    check: <path d="m4 10 4 4 8-9" />,
    menu: <path d="M3 5h14M3 10h14M3 15h14" />,
    close: <path d="m4 4 12 12M16 4 4 16" />,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function formatDate(date: string, full = false) {
  return new Intl.DateTimeFormat('es-AR', full ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' })
    .format(new Date(`${date}T12:00:00`))
    .replace('.', '')
}

function EventArt({ event, large = false }: { event: EventItem; large?: boolean }) {
  if (event.image) return <img className="event-photo" src={event.image} alt={`Flyer de ${event.name}`} />
  return (
    <div className={`event-art art-${event.art} ${large ? 'event-art-large' : ''}`} aria-label={`Ilustración de ${event.name}`}>
      <span className="art-sun" />
      <span className="art-river art-river-one" />
      <span className="art-river art-river-two" />
      <span className="art-reed art-reed-one" />
      <span className="art-reed art-reed-two" />
      <span className="art-label">{event.category}</span>
    </div>
  )
}

function EventCard({ event, onOpen }: { event: EventItem; onOpen: () => void }) {
  return (
    <article className="event-card">
      <div className="card-media">
        <EventArt event={event} />
        <span className="category-tag">{event.category}</span>
      </div>
      <div className="card-content">
        <h3>{event.name}</h3>
        <div className="event-meta">
          <p><Icon name="calendar" /> <span>{formatDate(event.date, true)}</span></p>
          <p><Icon name="clock" /> <span>{event.time} h</span></p>
          <p><Icon name="pin" /> <span>{event.place}</span></p>
        </div>
        <button className="text-button" onClick={onOpen}>
          Ver evento <Icon name="arrow" size={17} />
        </button>
      </div>
    </article>
  )
}

export default function App() {
  const [view, setView] = useState<View>('agenda')
  const [events, setEvents] = useState<EventItem[]>(() => {
    try {
      const saved = sessionStorage.getItem('qh-eventos')
      return removeExpired(saved ? JSON.parse(saved) : initialEvents)
    } catch {
      return removeExpired(initialEvents)
    }
  })
  const [isAdmin, setIsAdmin] = useState(() => sessionStorage.getItem('qh-admin-demo') === 'true')
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null)
  const [categoryFilter, setCategoryFilter] = useState('Todas')
  const [dateFilter, setDateFilter] = useState('')
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 3, 1))
  const [selectedDate, setSelectedDate] = useState('2026-04-11')
  const [menuOpen, setMenuOpen] = useState(false)

  const navigate = (next: View) => {
    setView(next)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openEvent = (event: EventItem) => {
    setSelectedEvent(event)
    navigate('detail')
  }

  useEffect(() => {
    sessionStorage.setItem('qh-eventos', JSON.stringify(removeExpired(events)))
  }, [events])

  return (
    <div className="site-shell">
      <header className="site-header">
        <button className="brand" onClick={() => navigate('agenda')} aria-label="Ir al inicio">
          <span className="brand-mark"><span /></span>
          <span className="brand-copy">Qué Hay <small>en Santa Fe</small></span>
        </button>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}>
          <Icon name={menuOpen ? 'close' : 'menu'} size={24} />
        </button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Navegación principal">
          <button className={view === 'agenda' || view === 'detail' ? 'active' : ''} onClick={() => navigate('agenda')}>Agenda</button>
          <button className={view === 'calendar' ? 'active' : ''} onClick={() => navigate('calendar')}>Calendario</button>
          {isAdmin ? (
            <button className="nav-cta" onClick={() => navigate('admin')}>Administrar</button>
          ) : (
            <button className="nav-cta" onClick={() => navigate('login')}>Iniciar sesión</button>
          )}
        </nav>
      </header>

      <main>
        {view === 'agenda' && (
          <AgendaView
            events={events}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            dateFilter={dateFilter}
            setDateFilter={setDateFilter}
            openEvent={openEvent}
            goCalendar={() => navigate('calendar')}
          />
        )}
        {view === 'calendar' && (
          <CalendarView
            events={events}
            calendarDate={calendarDate}
            setCalendarDate={setCalendarDate}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            openEvent={openEvent}
          />
        )}
        {view === 'detail' && selectedEvent && <DetailView event={selectedEvent} goBack={() => navigate('agenda')} />}
        {view === 'login' && (
          <LoginView onDemoLogin={() => {
            sessionStorage.setItem('qh-admin-demo', 'true')
            setIsAdmin(true)
            navigate('admin')
          }} />
        )}
        {view === 'admin' && isAdmin && (
          <AdminView
            events={events}
            setEvents={setEvents}
            onLogout={() => {
              sessionStorage.removeItem('qh-admin-demo')
              setIsAdmin(false)
              navigate('agenda')
            }}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <span className="brand-mark light"><span /></span>
          <p><strong>Qué Hay en Santa Fe</strong><br />La ciudad se encuentra acá.</p>
        </div>
        <p>Una agenda hecha para encontrarnos, compartir y vivir Santa Fe.</p>
        <p className="footer-small">Agenda cultural comunitaria · 2026</p>
      </footer>
    </div>
  )
}

function AgendaView({
  events,
  categoryFilter,
  setCategoryFilter,
  dateFilter,
  setDateFilter,
  openEvent,
  goCalendar,
}: {
  events: EventItem[]
  categoryFilter: string
  setCategoryFilter: (value: string) => void
  dateFilter: string
  setDateFilter: (value: string) => void
  openEvent: (event: EventItem) => void
  goCalendar: () => void
}) {
  const filtered = events.filter(
    (event) => (categoryFilter === 'Todas' || event.category === categoryFilter) && (!dateFilter || event.date === dateFilter),
  )
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Agenda cultural de la ciudad</p>
          <h1>Descubrí qué hacer<br />en <em>Santa Fe</em></h1>
          <p className="hero-intro">Recitales, ferias, teatro, sabores y encuentros. Todo lo que pasa, en un solo lugar.</p>
          <button className="primary-button" onClick={() => document.getElementById('agenda')?.scrollIntoView({ behavior: 'smooth' })}>
            Explorar agenda <span>↓</span>
          </button>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <span className="hero-sun" />
          <span className="hero-wave wave-one" />
          <span className="hero-wave wave-two" />
          <span className="hero-wave wave-three" />
          <span className="hero-bird bird-one">⌒</span>
          <span className="hero-bird bird-two">⌒</span>
          <p>Junto al río,<br /><strong>siempre hay algo.</strong></p>
        </div>
      </section>

      <section className="agenda-section" id="agenda">
        <div className="section-heading">
          <div><p className="eyebrow">Próximos encuentros</p><h2>La agenda</h2></div>
          <button className="calendar-link" onClick={goCalendar}><Icon name="calendar" /> Ver calendario completo</button>
        </div>
        <div className="filters">
          <label className="date-control">
            <span>Fecha</span>
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          </label>
          <div className="category-filters" aria-label="Filtrar por categoría">
            {['Todas', ...categories].map((category) => (
              <button key={category} className={categoryFilter === category ? 'selected' : ''} onClick={() => setCategoryFilter(category)}>
                {category}
              </button>
            ))}
          </div>
          {(dateFilter || categoryFilter !== 'Todas') && (
            <button className="clear-filter" onClick={() => { setDateFilter(''); setCategoryFilter('Todas') }}>Limpiar filtros</button>
          )}
        </div>
        {filtered.length ? (
          <div className="event-grid">{filtered.map((event) => <EventCard key={event.id} event={event} onOpen={() => openEvent(event)} />)}</div>
        ) : (
          <div className="empty-state"><span>≈</span><h3>No encontramos eventos</h3><p>Probá con otra fecha o categoría.</p></div>
        )}
      </section>
      <section className="community-strip">
        <p>¿Organizás algo en la ciudad?</p>
        <h2>Tu evento también<br />puede estar acá.</h2>
      </section>
    </>
  )
}

function CalendarView({
  events,
  calendarDate,
  setCalendarDate,
  selectedDate,
  setSelectedDate,
  openEvent,
}: {
  events: EventItem[]
  calendarDate: Date
  setCalendarDate: (date: Date) => void
  selectedDate: string
  setSelectedDate: (date: string) => void
  openEvent: (event: EventItem) => void
}) {
  const year = calendarDate.getFullYear()
  const month = calendarDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = (new Date(year, month, 1).getDay() + 6) % 7
  const cells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const eventsForDay = events.filter((event) => event.date === selectedDate)
  const toKey = (day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const changeMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1)
    setCalendarDate(next)
    setSelectedDate(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-01`)
  }
  return (
    <section className="page-section calendar-page">
      <div className="page-heading">
        <p className="eyebrow">Organizá tu mes</p>
        <h1>Calendario de <em>encuentros</em></h1>
        <p>Elegí un día y descubrí qué está pasando en la ciudad.</p>
      </div>
      <div className="calendar-layout">
        <div className="calendar-card">
          <div className="calendar-header">
            <button onClick={() => changeMonth(-1)} aria-label="Mes anterior">←</button>
            <h2>{monthNames[month]} <span>{year}</span></h2>
            <button onClick={() => changeMonth(1)} aria-label="Mes siguiente">→</button>
          </div>
          <div className="calendar-grid">
            {dayNames.map((day) => <span className="day-name" key={day}>{day}</span>)}
            {cells.map((day, index) =>
              day ? (
                <button
                  key={index}
                  className={`${toKey(day) === selectedDate ? 'selected-day' : ''} ${events.some((event) => event.date === toKey(day)) ? 'has-event' : ''}`}
                  onClick={() => setSelectedDate(toKey(day))}
                >
                  {day}<i />
                </button>
              ) : <span key={index} />,
            )}
          </div>
          <div className="calendar-key"><span><i /> Día con eventos</span><span><i className="selected-key" /> Día seleccionado</span></div>
        </div>
        <aside className="day-events">
          <p className="eyebrow">Agenda del día</p>
          <h2>{formatDate(selectedDate, true)}</h2>
          {eventsForDay.length ? eventsForDay.map((event) => (
            <button className="mini-event" key={event.id} onClick={() => openEvent(event)}>
              <span className={`mini-art art-${event.art}`} />
              <span><small>{event.time} h · {event.category}</small><strong>{event.name}</strong><em>{event.place}</em></span>
              <Icon name="arrow" />
            </button>
          )) : <div className="empty-day"><span>≈</span><p>No hay eventos cargados para este día.</p><small>Seleccioná una fecha marcada.</small></div>}
        </aside>
      </div>
    </section>
  )
}

function DetailView({ event, goBack }: { event: EventItem; goBack: () => void }) {
  return (
    <section className="detail-page">
      <button className="back-link" onClick={goBack}>← Volver a la agenda</button>
      <div className="detail-hero">
        <div className="detail-media"><EventArt event={event} large /></div>
        <div className="detail-title">
          <span className="category-tag">{event.category}</span>
          <h1>{event.name}</h1>
          <p>{event.description}</p>
        </div>
      </div>
      <div className="detail-body">
        <div className="detail-info">
          <div><Icon name="calendar" size={24} /><span><small>Fecha</small><strong>{formatDate(event.date, true)}</strong></span></div>
          <div><Icon name="clock" size={24} /><span><small>Horario</small><strong>{event.time} h</strong></span></div>
          <div><Icon name="pin" size={24} /><span><small>Lugar</small><strong>{event.place}</strong>{event.address && <em>{event.address}</em>}</span></div>
        </div>
        <aside className="detail-action">
          <p>Compartí el plan con quien quieras encontrarte.</p>
          {event.instagram ? (
            <a className="primary-button instagram-button" href={event.instagram} target="_blank" rel="noreferrer">
              <Icon name="instagram" /> Ver publicación en Instagram
            </a>
          ) : <span className="no-instagram">Este evento no tiene publicación asociada.</span>}
        </aside>
      </div>
    </section>
  )
}

function LoginView({ onDemoLogin }: { onDemoLogin: () => void }) {
  return (
    <section className="auth-page">
      <div className="auth-card">
        <span className="auth-kicker">Acceso restringido</span>
        <h1>Administración</h1>
        <p>El backend de autenticación todavía no está conectado. Podés recorrer el panel en modo demostración; ningún token ni credencial se procesa en el navegador.</p>
        <div className="demo-notice"><strong>Modo prototipo</strong><span>Para producción, el acceso debe validarse en <code>POST /api/admin/login</code> con una cookie segura.</span></div>
        <button className="primary-button" onClick={onDemoLogin}>Entrar al modo demostración <Icon name="arrow" /></button>
        <small>No ingreses contraseñas reales en este prototipo.</small>
      </div>
    </section>
  )
}

function AdminView({
  events,
  setEvents,
  onLogout,
}: {
  events: EventItem[]
  setEvents: (events: EventItem[]) => void
  onLogout: () => void
}) {
  const [editing, setEditing] = useState<EventItem | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')

  const persist = async (nextEvents: EventItem[], action: 'create' | 'update' | 'delete') => {
    const cleaned = removeExpired(nextEvents)
    const endpoint = import.meta.env.VITE_EVENTS_API_URL
    if (endpoint) {
      const response = await fetch(endpoint, {
        method: action === 'create' ? 'POST' : action === 'update' ? 'PUT' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ events: cleaned, eventId: editing?.id }),
      })
      if (!response.ok) throw new Error('No se pudo actualizar el repositorio')
      setMessage('Cambios guardados en GitHub.')
    } else {
      setMessage('Cambio simulado y guardado durante esta sesión.')
    }
    setEvents(cleaned)
  }

  const remove = async (event: EventItem) => {
    if (!window.confirm(`¿Eliminar “${event.name}”?`)) return
    setEditing(event)
    try {
      await persist(events.filter((item) => item.id !== event.id), 'delete')
    } catch {
      setMessage('No se pudo guardar el cambio. Revisá la conexión con el backend.')
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-top">
        <div><p className="eyebrow">Panel privado</p><h1>Administrar eventos</h1></div>
        <div className="admin-actions">
          <button className="secondary-button" onClick={onLogout}>Cerrar sesión</button>
          <button className="primary-button" onClick={() => { setEditing(null); setShowForm(true) }}>+ Nuevo evento</button>
        </div>
      </div>
      <div className="backend-banner">
        <strong>Modo demostración activo</strong>
        <span>Los cambios se conservan en esta sesión. Para activar GitHub configurá <code>VITE_EVENTS_API_URL=/api/admin/events</code> y las variables del servidor indicadas abajo.</span>
      </div>
      {message && <div className="save-message"><Icon name="check" /> {message}</div>}
      {showForm && (
        <EventForm
          event={editing}
          onCancel={() => { setShowForm(false); setEditing(null) }}
          onSave={async (event) => {
            const exists = events.some((item) => item.id === event.id)
            const next = exists ? events.map((item) => item.id === event.id ? event : item) : [...events, event]
            await persist(next, exists ? 'update' : 'create')
            setShowForm(false)
            setEditing(null)
          }}
        />
      )}
      <div className="admin-list">
        <div className="admin-list-head"><span>Evento</span><span>Fecha</span><span>Categoría</span><span>Acciones</span></div>
        {events.map((event) => (
          <div className="admin-row" key={event.id}>
            <span><strong>{event.name}</strong><small>{event.place}</small></span>
            <span>{formatDate(event.date)}</span>
            <span><i>{event.category}</i></span>
            <span className="row-actions">
              <button onClick={() => { setEditing(event); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Editar</button>
              <button className="danger" onClick={() => remove(event)}>Borrar</button>
            </span>
          </div>
        ))}
      </div>
      <div className="integration-card">
        <p className="eyebrow">Activación del guardado real</p>
        <h2>Contrato del backend</h2>
        <p>Implementar <code>POST /api/admin/login</code> y <code>POST · PUT · DELETE /api/admin/events</code>. Este último debe autenticar la cookie del administrador, leer y actualizar <code>src/data/eventos.json</code> mediante la API Contents de GitHub y eliminar eventos anteriores a 30 días.</p>
        <div className="env-list">
          <code>GITHUB_TOKEN</code><code>GITHUB_OWNER</code><code>GITHUB_REPO</code><code>GITHUB_BRANCH</code><code>GITHUB_EVENTS_PATH</code><code>ADMIN_SESSION_SECRET</code>
        </div>
        <small>Estas variables son exclusivas del servidor. Nunca deben usar el prefijo VITE_ ni enviarse al navegador.</small>
      </div>
    </section>
  )
}

function EventForm({
  event,
  onSave,
  onCancel,
}: {
  event: EventItem | null
  onSave: (event: EventItem) => Promise<void>
  onCancel: () => void
}) {
  const [errors, setErrors] = useState<Record<string, boolean>>({})
  const [image, setImage] = useState(event?.image || '')
  const [saving, setSaving] = useState(false)

  const submit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    const data = new FormData(formEvent.currentTarget)
    const required = ['name', 'date', 'time', 'place', 'category', 'description']
    const nextErrors = Object.fromEntries(required.map((field) => [field, !String(data.get(field) || '').trim()]))
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return
    const next: EventItem = {
      id: event?.id || `evento-${Date.now()}`,
      name: String(data.get('name')),
      date: String(data.get('date')),
      time: String(data.get('time')),
      place: String(data.get('place')),
      address: String(data.get('address') || ''),
      category: String(data.get('category')) as Category,
      description: String(data.get('description')),
      instagram: String(data.get('instagram') || ''),
      image,
      art: event?.art || 'custom',
    }
    setSaving(true)
    try { await onSave(next) } finally { setSaving(false) }
  }

  const readImage = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setImage(String(reader.result))
    reader.readAsDataURL(file)
  }

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <div className="form-title"><div><p className="eyebrow">{event ? 'Editar' : 'Nuevo evento'}</p><h2>{event ? event.name : 'Cargar evento'}</h2></div><button type="button" onClick={onCancel}>×</button></div>
      <div className="form-grid">
        <FormField label="Nombre" name="name" defaultValue={event?.name} error={errors.name} />
        <div className="split-fields">
          <FormField label="Fecha" name="date" type="date" defaultValue={event?.date} error={errors.date} />
          <FormField label="Horario" name="time" type="time" defaultValue={event?.time} error={errors.time} />
        </div>
        <FormField label="Lugar" name="place" defaultValue={event?.place} error={errors.place} />
        <FormField label="Dirección" name="address" defaultValue={event?.address} optional />
        <label className={`field ${errors.category ? 'has-error' : ''}`}><span>Categoría <b>*</b></span><select name="category" defaultValue={event?.category || ''}><option value="" disabled>Seleccionar</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>{errors.category && <small>Campo obligatorio.</small>}</label>
        <FormField label="Link de Instagram" name="instagram" type="url" defaultValue={event?.instagram} optional />
        <label className={`field full-field ${errors.description ? 'has-error' : ''}`}><span>Descripción <b>*</b></span><textarea name="description" rows={4} defaultValue={event?.description} />{errors.description && <small>Campo obligatorio.</small>}</label>
        <label className="field full-field"><span>Imagen o flyer <i>(opcional)</i></span><span className="upload-box">{image ? <img src={image} alt="Vista previa" /> : <><Icon name="upload" /><strong>Seleccionar imagen</strong></>}<input type="file" accept="image/png,image/jpeg" onChange={(e) => readImage(e.target.files?.[0])} /></span></label>
      </div>
      <div className="form-actions"><button type="button" className="secondary-button" onClick={onCancel}>Cancelar</button><button className="primary-button" disabled={saving}>{saving ? 'Guardando…' : 'Guardar evento'}</button></div>
    </form>
  )
}

function FormField({ label, name, type = 'text', defaultValue, optional, error }: { label: string; name: string; type?: string; defaultValue?: string; optional?: boolean; error?: boolean }) {
  return <label className={`field ${error ? 'has-error' : ''}`}><span>{label} {optional ? <i>(opcional)</i> : <b>*</b>}</span><input name={name} type={type} defaultValue={defaultValue} />{error && <small>Campo obligatorio.</small>}</label>
}
