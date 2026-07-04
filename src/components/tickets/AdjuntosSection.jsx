import { useEffect, useRef, useState } from 'react'
import { Paperclip, Download, Trash2, ImageIcon, FileText, Upload } from 'lucide-react'
import { getAdjuntos, subirAdjunto, eliminarAdjunto, descargarAdjunto } from '../../services/adjuntoService'
import api from '../../services/api'
import { useConfirm } from '../../context/ConfirmContext'
import { COLORS } from '../../theme'

const AVATAR_COLORS = ['#2563eb', '#7c3aed', '#16a34a', '#ea580c', '#dc2626']
const avatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]

const formatTamanio = (bytes) => {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const esImagen = (tipo) => tipo?.startsWith('image/')

function ImagenPreview({ adjuntoId, alt }) {
  const [src, setSrc] = useState(null)

  useEffect(() => {
    api.get(`/adjuntos/${adjuntoId}`, { responseType: 'blob' })
      .then(r => setSrc(URL.createObjectURL(r.data)))
      .catch(() => {})
    return () => { if (src) URL.revokeObjectURL(src) }
  }, [adjuntoId])

  if (!src) return (
    <div style={{ width: '100%', height: '80px', backgroundColor: '#f1f5f9', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ImageIcon size={20} color={COLORS.textMuted} />
    </div>
  )
  return (
    <img
      src={src} alt={alt}
      style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '6px', cursor: 'pointer' }}
      onClick={() => window.open(src, '_blank')}
    />
  )
}

export default function AdjuntosSection({ ticketId, bloqueado }) {
  const [adjuntos, setAdjuntos] = useState([])
  const [subiendo, setSubiendo] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef()
  const confirm = useConfirm()

  const cargar = () => getAdjuntos(ticketId).then(setAdjuntos).catch(console.error)

  useEffect(() => { cargar() }, [ticketId])

  const handleArchivo = async (e) => {
    const archivos = Array.from(e.target.files || [])
    if (!archivos.length) return
    const grandes = archivos.filter(f => f.size > 10 * 1024 * 1024)
    if (grandes.length > 0) { setError(`${grandes.map(f => f.name).join(', ')} supera el límite de 10 MB`); e.target.value = ''; return }
    setSubiendo(true)
    setError('')
    try {
      await Promise.all(archivos.map(f => subirAdjunto(ticketId, f)))
      cargar()
    } catch {
      setError('Error al subir los archivos')
    } finally {
      setSubiendo(false)
      e.target.value = ''
    }
  }

  const handleEliminar = async (id, nombre) => {
    const nombreCorto = nombre.length > 25 ? nombre.slice(0, 22) + '...' : nombre
    if (!await confirm(`¿Eliminar "${nombreCorto}"?`)) return
    try {
      await eliminarAdjunto(id)
      cargar()
    } catch {
      setError('Error al eliminar')
    }
  }

  return (
    <div style={{ backgroundColor: COLORS.card, borderRadius: '12px', border: `1px solid ${COLORS.border}`, padding: '1.25rem', marginTop: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Paperclip size={15} color={COLORS.textMuted} />
          <h4 style={{ margin: 0, fontSize: '0.875rem', fontWeight: '700', color: COLORS.textDark }}>
            Adjuntos {adjuntos.length > 0 && <span style={{ fontSize: '0.75rem', fontWeight: '400', color: COLORS.textMuted }}>({adjuntos.length})</span>}
          </h4>
        </div>
        {!bloqueado && (
          <>
            <input ref={fileInputRef} type="file" multiple style={{ display: 'none' }} onChange={handleArchivo} />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={subiendo}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                backgroundColor: subiendo ? '#e2e8f0' : COLORS.primary,
                color: '#fff', border: 'none', borderRadius: '8px',
                padding: '0.4rem 0.75rem', fontSize: '0.78rem', fontWeight: '600',
                cursor: subiendo ? 'not-allowed' : 'pointer',
              }}
            >
              <Upload size={13} />
              {subiendo ? 'Subiendo...' : 'Adjuntar'}
            </button>
          </>
        )}
      </div>

      {error && (
        <p style={{ margin: '0 0 0.75rem', fontSize: '0.8rem', color: '#dc2626' }}>{error}</p>
      )}

      {adjuntos.length === 0 ? (
        <p style={{ margin: 0, fontSize: '0.82rem', color: COLORS.textMuted }}>
          No hay adjuntos.
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem' }}>
          {adjuntos.map(adj => (
            <div key={adj.id} style={{ border: `1px solid ${COLORS.border}`, borderRadius: '8px', overflow: 'hidden', backgroundColor: '#f8fafc' }}>
              {esImagen(adj.tipoContenido) ? (
                <ImagenPreview adjuntoId={adj.id} alt={adj.nombreArchivo} />
              ) : (
                <div style={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' }}>
                  <FileText size={28} color={COLORS.textMuted} />
                </div>
              )}
              <div style={{ padding: '0.4rem 0.5rem' }}>
                <p style={{ margin: '0 0 2px', fontSize: '0.72rem', fontWeight: '600', color: COLORS.textDark, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={adj.nombreArchivo}>
                  {adj.nombreArchivo}
                </p>
                <p style={{ margin: '0 0 0.4rem', fontSize: '0.65rem', color: COLORS.textMuted }}>{formatTamanio(adj.tamanio)}</p>
                {adj.subidoPor && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.35rem' }}>
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: avatarColor(adj.subidoPor), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: '0.5rem', color: '#fff', fontWeight: '700' }}>{adj.subidoPor.charAt(0).toUpperCase()}</span>
                    </div>
                    <span style={{ fontSize: '0.65rem', color: COLORS.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={adj.subidoPor}>{adj.subidoPor}</span>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.3rem' }}>
                  <button
                    onClick={() => descargarAdjunto(adj.id, adj.nombreArchivo)}
                    title="Descargar"
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '5px', padding: '0.3rem', cursor: 'pointer', fontSize: '0.7rem', color: COLORS.textDark }}
                  >
                    <Download size={11} /> Bajar
                  </button>
                  {!bloqueado && (
                    <button
                      onClick={() => handleEliminar(adj.id, adj.nombreArchivo)}
                      title="Eliminar"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fee2e2', border: 'none', borderRadius: '5px', padding: '0.3rem 0.4rem', cursor: 'pointer' }}
                    >
                      <Trash2 size={11} color="#dc2626" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
