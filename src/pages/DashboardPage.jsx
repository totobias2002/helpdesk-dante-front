import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  AlertTriangle, CheckCircle2, Clock, Ticket,
  TrendingUp, Zap, ArrowRight, RefreshCw,
} from 'lucide-react'
import { getTickets } from '../services/ticketService'
import { getUsuarios } from '../services/usuarioService'
import { parseFechaUTC } from '../utils/fecha'
import { COLORS, prioridadConfig, estadoConfig } from '../theme'
import { useAuth } from '../context/AuthContext'
import { PrioridadBadge, EstadoBadge } from '../components/ui/Badge'

// ── Helpers ───────────────────────────────────────────────────────────────────

const CERRADOS_ESTADOS = ['CERRADO', 'FINALIZADO']
const PRIO_ORDER = ['URGENTE', 'ALTA', 'MEDIA', 'BAJA']

function dayKey(date) {
  return date.toISOString().slice(0, 10)
}
function lastNDays(n) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (n - 1 - i))
    return d
  })
}
function labelShort(date) {
  return date.toLocaleDateString('es-AR', { month: 'short', day: 'numeric' })
}

// ── KPI Card ──────────────────────────────────────────────────────────────────

function KpiCard({ icon, label, value, sub, accent }) {
  return (
    <div style={{
      flex: '1 1 0',
      minWidth: '130px',
      backgroundColor: COLORS.card,
      borderRadius: '12px',
      border: `1px solid ${COLORS.border}`,
      borderTop: `3px solid ${accent || COLORS.primary}`,
      padding: '1rem 1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.3rem',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        {icon}
        <span style={{ fontSize: '0.68rem', fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
      </div>
      <span style={{ fontSize: '2.1rem', fontWeight: '800', color: COLORS.textDark, lineHeight: 1 }}>{value}</span>
      {sub && <span style={{ fontSize: '0.7rem', color: COLORS.textMuted }}>{sub}</span>}
    </div>
  )
}

// ── Tooltip personalizado ─────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      backgroundColor: '#fff', border: `1px solid ${COLORS.border}`,
      borderRadius: '8px', padding: '0.5rem 0.75rem', fontSize: '0.78rem', color: COLORS.textDark,
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    }}>
      <p style={{ margin: '0 0 0.25rem', fontWeight: '700', color: COLORS.textMedium }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ margin: 0, color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const navigate = useNavigate()
  const { isTecnico, user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const cargar = (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true)
    else setLoading(true)
    return Promise.all([getTickets(), getUsuarios()])
      .then(([t, u]) => { setTickets(t); setUsuarios(u) })
      .catch(console.error)
      .finally(() => { setLoading(false); setRefreshing(false) })
  }

  useEffect(() => { cargar() }, [])

  // ── Datos computados ───────────────────────────────────────────────────────

  const data = useMemo(() => {
    // Para técnicos: solo sus tickets
    const base = isTecnico
      ? tickets.filter(t => t.tecnicos?.some(tec => tec.email === user?.email))
      : tickets

    const activos = base.filter(t => !CERRADOS_ESTADOS.includes(t.estado))
    const sinAsignar = base.filter(t => t.estado === 'PENDIENTE').length
    const enProgreso = base.filter(t => t.estado === 'EN_PROGRESO').length
    const hoyStr = dayKey(new Date())
    const cerradosHoy = base.filter(t =>
      t.fechaCierre && dayKey(parseFechaUTC(t.fechaCierre)) === hoyStr
    ).length

    // Urgentes activos
    const urgentesActivos = activos
      .filter(t => t.prioridad === 'URGENTE')
      .sort((a, b) => parseFechaUTC(a.fechaCreacion) - parseFechaUTC(b.fechaCreacion))

    // Tiempo promedio de resolución (horas)
    const cerradosConFecha = base.filter(t =>
      CERRADOS_ESTADOS.includes(t.estado) && t.fechaCreacion && t.fechaCierre
    )
    const tiempoPromedio = cerradosConFecha.length === 0 ? null :
      Math.round(
        cerradosConFecha.reduce((acc, t) => {
          const diff = parseFechaUTC(t.fechaCierre) - parseFechaUTC(t.fechaCreacion)
          return acc + diff / 3_600_000
        }, 0) / cerradosConFecha.length
      )

    // ── Line / Area chart: últimos 30 días ────────────────────────────────
    const days = lastNDays(30)
    const byDay = {}
    days.forEach(d => { byDay[dayKey(d)] = { creados: 0, cerrados: 0 } })
    base.forEach(t => {
      const ck = t.fechaCreacion ? dayKey(parseFechaUTC(t.fechaCreacion)) : null
      if (ck && byDay[ck]) byDay[ck].creados++
      const fk = t.fechaCierre ? dayKey(parseFechaUTC(t.fechaCierre)) : null
      if (fk && byDay[fk]) byDay[fk].cerrados++
    })
    const lineData = days.map(d => ({
      name: labelShort(d),
      Creados: byDay[dayKey(d)].creados,
      Resueltos: byDay[dayKey(d)].cerrados,
    }))

    // ── Donut: por estado ─────────────────────────────────────────────────
    const estadoCount = {}
    base.forEach(t => { estadoCount[t.estado] = (estadoCount[t.estado] || 0) + 1 })
    const donutData = Object.entries(estadoCount)
      .sort((a, b) => b[1] - a[1])
      .map(([estado, value]) => ({
        name: estadoConfig[estado]?.label || estado,
        value,
        color: estadoConfig[estado]?.color || '#888',
      }))

    // ── Carga por técnico (horizontal bars) ───────────────────────────────
    const personasConTickets = usuarios
      .map(u => {
        const asignados = base.filter(t => t.tecnicos?.some(tec => tec.id === u.id))
        return {
          name: u.nombre.split(' ')[0],
          fullName: u.nombre,
          Activos: asignados.filter(t => !CERRADOS_ESTADOS.includes(t.estado)).length,
          Resueltos: asignados.filter(t => CERRADOS_ESTADOS.includes(t.estado)).length,
        }
      })
      .filter(u => u.Activos + u.Resueltos > 0)
      .sort((a, b) => b.Activos - a.Activos)
      .slice(0, 8)

    // ── Tickets por prioridad ─────────────────────────────────────────────
    const prioCount = {}
    base.forEach(t => { if (t.prioridad) prioCount[t.prioridad] = (prioCount[t.prioridad] || 0) + 1 })
    const prioData = PRIO_ORDER
      .filter(p => prioCount[p])
      .map(p => ({
        name: prioridadConfig[p]?.label || p,
        value: prioCount[p] || 0,
        color: prioridadConfig[p]?.color || '#888',
      }))

    // ── Top empresas ──────────────────────────────────────────────────────
    const empCount = {}
    base.forEach(t => {
      const emp = t.empresa || 'Sin empresa'
      empCount[emp] = (empCount[emp] || 0) + 1
    })
    const maxEmp = Math.max(...Object.values(empCount), 1)
    const topEmpresas = Object.entries(empCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count, pct: Math.round((count / maxEmp) * 100) }))

    // ── Tickets recientes activos ─────────────────────────────────────────
    const recientes = [...activos]
      .sort((a, b) => parseFechaUTC(b.fechaCreacion) - parseFechaUTC(a.fechaCreacion))
      .slice(0, 6)

    return {
      total: base.length,
      activos: activos.length,
      sinAsignar,
      enProgreso,
      cerradosHoy,
      urgentesActivos,
      tiempoPromedio,
      lineData,
      donutData,
      personasConTickets,
      prioData,
      topEmpresas,
      recientes,
    }
  }, [tickets, usuarios, isTecnico, user])

  // ── Helpers de display ─────────────────────────────────────────────────────

  const tiempoLabel = data.tiempoPromedio == null ? '—' :
    data.tiempoPromedio >= 24
      ? `${Math.floor(data.tiempoPromedio / 24)}d ${data.tiempoPromedio % 24}h`
      : `${data.tiempoPromedio}h`

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '280px' }}>
      <div style={{ textAlign: 'center', color: COLORS.textMuted }}>
        <div style={{ width: '32px', height: '32px', border: `3px solid ${COLORS.border}`, borderTopColor: COLORS.primary, borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.75rem' }} />
        <p style={{ margin: 0, fontSize: '0.85rem' }}>Cargando métricas...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: COLORS.textDark }}>Dashboard</h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: COLORS.textMuted }}>
            {data.total} tickets en total · actualizado ahora
          </p>
        </div>
        <button
          onClick={() => cargar(true)}
          disabled={refreshing}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.5rem 0.9rem', border: `1px solid ${COLORS.border}`,
            borderRadius: '8px', backgroundColor: COLORS.card, cursor: 'pointer',
            fontSize: '0.8rem', color: COLORS.textMuted, fontWeight: '600',
            opacity: refreshing ? 0.6 : 1,
          }}
        >
          <RefreshCw size={13} style={{ animation: refreshing ? 'spin 0.8s linear infinite' : 'none' }} />
          Actualizar
        </button>
      </div>

      {/* ── KPIs ─────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}>
        <KpiCard
          icon={<Ticket size={14} color={COLORS.primary} />}
          label="Activos"
          value={data.activos}
          sub={`de ${data.total} totales`}
          accent={COLORS.primary}
        />
        <KpiCard
          icon={<AlertTriangle size={14} color="#f59e0b" />}
          label="Sin asignar"
          value={data.sinAsignar}
          sub="estado PENDIENTE"
          accent="#f59e0b"
        />
        <KpiCard
          icon={<Clock size={14} color="#8b5cf6" />}
          label="En progreso"
          value={data.enProgreso}
          sub="trabajando ahora"
          accent="#8b5cf6"
        />
        <KpiCard
          icon={<CheckCircle2 size={14} color="#16a34a" />}
          label="Cerrados hoy"
          value={data.cerradosHoy}
          sub="tickets resueltos hoy"
          accent="#16a34a"
        />
        <KpiCard
          icon={<Zap size={14} color="#dc2626" />}
          label="Urgentes activos"
          value={data.urgentesActivos.length}
          sub="requieren atención"
          accent="#dc2626"
        />
        <KpiCard
          icon={<TrendingUp size={14} color="#0891b2" />}
          label="Tiempo promedio"
          value={tiempoLabel}
          sub="para resolver"
          accent="#0891b2"
        />
      </div>

      {/* ── Row 2: Área + Donut ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.25rem' }}>

        {/* Area chart */}
        <div style={card}>
          <h3 style={cardTitle}>Actividad últimos 30 días</h3>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={data.lineData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="gradCreados" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.primary} stopOpacity={0.18} />
                  <stop offset="100%" stopColor={COLORS.primary} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradResueltos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a34a" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 9.5, fill: COLORS.textMuted }}
                tickLine={false} axisLine={false}
                interval={Math.floor(data.lineData.length / 6)}
              />
              <YAxis
                tick={{ fontSize: 9.5, fill: COLORS.textMuted }}
                tickLine={false} axisLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend
                iconType="circle" iconSize={7}
                wrapperStyle={{ fontSize: '0.75rem', paddingTop: '0.5rem' }}
              />
              <Area
                type="monotone" dataKey="Creados"
                stroke={COLORS.primary} strokeWidth={2}
                fill="url(#gradCreados)" dot={false} activeDot={{ r: 4 }}
              />
              <Area
                type="monotone" dataKey="Resueltos"
                stroke="#16a34a" strokeWidth={2}
                fill="url(#gradResueltos)" dot={false} activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donut */}
        <div style={card}>
          <h3 style={cardTitle}>Por estado</h3>
          <div style={{ position: 'relative', height: '160px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.donutData}
                  cx="50%" cy="50%"
                  innerRadius={52} outerRadius={72}
                  paddingAngle={2}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {data.donutData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: `1px solid ${COLORS.border}`, fontSize: '0.78rem' }}
                  formatter={(v, name) => [v + ' tickets', name]}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Centro del donut */}
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center', pointerEvents: 'none',
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: COLORS.textDark, lineHeight: 1 }}>{data.total}</div>
              <div style={{ fontSize: '0.62rem', color: COLORS.textMuted, fontWeight: '700', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>tickets</div>
            </div>
          </div>
          {/* Leyenda */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.75rem' }}>
            {data.donutData.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: d.color, flexShrink: 0 }} />
                  <span style={{ fontSize: '0.72rem', color: COLORS.textMedium }}>{d.name}</span>
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: '700', color: COLORS.textDark }}>{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 3: Técnicos + Prioridad ──────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>

        {/* Carga técnicos — horizontal bar */}
        <div style={card}>
          <h3 style={cardTitle}>Carga por usuario</h3>
          {data.personasConTickets.length === 0
            ? <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: 0 }}>Sin datos</p>
            : <ResponsiveContainer width="100%" height={Math.max(data.personasConTickets.length * 40 + 20, 130)}>
              <BarChart
                data={data.personasConTickets}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
                barSize={13}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={COLORS.border} />
                <XAxis type="number" tick={{ fontSize: 9.5, fill: COLORS.textMuted }} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: COLORS.textMedium }} tickLine={false} axisLine={false} width={68} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Legend iconType="square" iconSize={8} wrapperStyle={{ fontSize: '0.75rem' }} />
                <Bar dataKey="Activos" stackId="a" fill={COLORS.primary} />
                <Bar dataKey="Resueltos" stackId="a" fill="#bbf7d0" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          }
        </div>

        {/* Prioridad — vertical bar */}
        <div style={card}>
          <h3 style={cardTitle}>Tickets por prioridad</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={data.prioData} margin={{ top: 5, right: 5, left: -22, bottom: 0 }} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.textMedium }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9.5, fill: COLORS.textMuted }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Tickets">
                {data.prioData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Row 4: Top empresas + Urgentes ───────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>

        {/* Top empresas */}
        <div style={card}>
          <h3 style={cardTitle}>Top empresas</h3>
          {data.topEmpresas.length === 0
            ? <p style={{ color: COLORS.textMuted, fontSize: '0.85rem', margin: 0 }}>Sin datos</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {data.topEmpresas.map((e, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{
                        fontSize: '0.62rem', fontWeight: '700', color: '#fff',
                        backgroundColor: i === 0 ? COLORS.primary : COLORS.textSubtle,
                        borderRadius: '99px', padding: '1px 6px', lineHeight: '16px',
                      }}>#{i + 1}</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: '600', color: COLORS.textDark }}>{e.name}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: COLORS.textMuted }}>{e.count} tickets</span>
                  </div>
                  <div style={{ height: '5px', borderRadius: '99px', backgroundColor: COLORS.border }}>
                    <div style={{
                      height: '100%', borderRadius: '99px',
                      width: `${e.pct}%`,
                      backgroundColor: i === 0 ? COLORS.primary : COLORS.primaryLight,
                      transition: 'width 0.6s ease',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          }
        </div>

        {/* Urgentes activos */}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ ...cardTitle, margin: 0 }}>Urgentes activos</h3>
            {data.urgentesActivos.length > 0 && (
              <span style={{
                backgroundColor: '#fee2e2', color: '#dc2626',
                fontSize: '0.68rem', fontWeight: '700',
                padding: '2px 8px', borderRadius: '99px',
              }}>
                {data.urgentesActivos.length} sin resolver
              </span>
            )}
          </div>
          {data.urgentesActivos.length === 0
            ? <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <CheckCircle2 size={28} color="#16a34a" />
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.82rem', color: COLORS.textMuted }}>Sin urgentes activos 🎉</p>
            </div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {data.urgentesActivos.slice(0, 5).map(t => (
                <div
                  key={t.id}
                  onClick={() => navigate(`/tickets/${t.id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.6rem',
                    padding: '0.6rem 0.75rem',
                    backgroundColor: '#fff5f5',
                    border: '1px solid #fecaca',
                    borderRadius: '8px', cursor: 'pointer',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#fee2e2'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#fff5f5'}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: '700', color: COLORS.textDark, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <span style={{ color: COLORS.textMuted, fontWeight: '400' }}>#{t.id} </span>{t.titulo}
                    </p>
                    <p style={{ margin: 0, fontSize: '0.7rem', color: COLORS.textMuted, marginTop: '1px' }}>
                      {t.empresa || '—'} · {estadoConfig[t.estado]?.label || t.estado}
                    </p>
                  </div>
                  <ArrowRight size={13} color={COLORS.textSubtle} style={{ flexShrink: 0 }} />
                </div>
              ))}
              {data.urgentesActivos.length > 5 && (
                <button
                  onClick={() => navigate('/tickets')}
                  style={{ background: 'none', border: 'none', color: COLORS.primary, fontSize: '0.78rem', fontWeight: '600', cursor: 'pointer', textAlign: 'left', padding: '0.2rem 0' }}
                >
                  + {data.urgentesActivos.length - 5} más →
                </button>
              )}
            </div>
          }
        </div>
      </div>

      {/* ── Row 5: Tickets recientes ──────────────────────────────────────── */}
      <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.25rem', borderBottom: `1px solid ${COLORS.border}` }}>
          <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', color: COLORS.textDark }}>Tickets activos recientes</h3>
          <button onClick={() => navigate('/tickets')} style={{ background: 'none', border: 'none', color: COLORS.primary, fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer' }}>
            Ver todos →
          </button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['ID', 'Título', 'Empresa', 'Prioridad', 'Estado', 'Fecha'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.recientes.length === 0
              ? <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: COLORS.textMuted, fontSize: '0.85rem' }}>Sin tickets activos</td></tr>
              : data.recientes.map(t => (
                <tr
                  key={t.id}
                  onClick={() => navigate(`/tickets/${t.id}`)}
                  style={{ borderTop: `1px solid ${COLORS.border}`, cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
                >
                  <td style={td}><span style={{ color: COLORS.textMuted, fontSize: '0.78rem' }}>#{t.id}</span></td>
                  <td style={td}>
                    <p style={{ margin: 0, fontWeight: '600', fontSize: '0.84rem', color: COLORS.textDark }}>{t.titulo}</p>
                    {t.tecnicos?.length > 0 && (
                      <p style={{ margin: 0, fontSize: '0.7rem', color: COLORS.textMuted }}>
                        → {t.tecnicos.map(tec => tec.nombre).join(', ')}
                      </p>
                    )}
                  </td>
                  <td style={{ ...td, color: COLORS.textMuted, fontSize: '0.8rem' }}>{t.empresa || '—'}</td>
                  <td style={td}><PrioridadBadge prioridad={t.prioridad} /></td>
                  <td style={td}><EstadoBadge estado={t.estado} /></td>
                  <td style={{ ...td, color: COLORS.textMuted, fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                    {t.fechaCreacion ? parseFechaUTC(t.fechaCreacion).toLocaleDateString('es-AR') : '—'}
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

const card = {
  backgroundColor: COLORS.card,
  borderRadius: '12px',
  border: `1px solid ${COLORS.border}`,
  padding: '1.25rem',
}
const cardTitle = { margin: '0 0 1rem', fontSize: '0.9rem', fontWeight: '700', color: COLORS.textDark }
const th = {
  textAlign: 'left', padding: '0.6rem 1.25rem',
  fontSize: '0.68rem', color: COLORS.textMuted, fontWeight: '700',
  textTransform: 'uppercase', letterSpacing: '0.05em',
}
const td = { padding: '0.85rem 1.25rem' }
