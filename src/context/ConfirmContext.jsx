import { createContext, useCallback, useContext, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Button from '../components/ui/Button'
import { COLORS } from '../theme'

const ConfirmContext = createContext(null)

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null) // { message, resolve }

  const confirm = useCallback((message) => {
    return new Promise((resolve) => {
      setState({ message, resolve })
    })
  }, [])

  const responder = (resultado) => {
    state?.resolve(resultado)
    setState(null)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {state && (
        <div
          onClick={() => responder(false)}
          style={{
            position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              backgroundColor: COLORS.card, borderRadius: '14px', padding: '1.5rem',
              width: '100%', maxWidth: '380px', boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
            }}
          >
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                backgroundColor: '#FFF0E6', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <AlertTriangle size={18} color={COLORS.tertiary} />
              </div>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', color: COLORS.textDark, lineHeight: 1.5 }}>
                {state.message}
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <Button variant="secondary" onClick={() => responder(false)}>Cancelar</Button>
              <Button variant="danger" onClick={() => responder(true)}>Confirmar</Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  return useContext(ConfirmContext)
}
