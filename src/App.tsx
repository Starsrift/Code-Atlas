import { useEffect, useState } from 'react'
import { CosmicHome } from './components/CosmicHome'
import { AtlasWorkspace } from './components/AtlasWorkspace'
import { CommandPalette } from './components/CommandPalette'
import { getCapsulesByLanguage } from './content'

export function App() {
  const [view, setView] = useState<'home' | 'atlas'>('home')
  const [activeLangId, setActiveLangId] = useState('java')
  const [activeCapsuleId, setActiveCapsuleId] = useState('java-record')
  const [cmdOpen, setCmdOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((v) => !v)
      } else if (e.key === 'Escape') {
        if (cmdOpen) setCmdOpen(false)
        else if (view === 'atlas') setView('home')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cmdOpen, view])

  const enterLanguage = (langId: string) => {
    const first = getCapsulesByLanguage(langId)[0]
    setActiveLangId(langId)
    if (first) setActiveCapsuleId(first.id)
    setView('atlas')
  }

  const jumpToCapsule = (langId: string, capsuleId: string) => {
    setActiveLangId(langId)
    setActiveCapsuleId(capsuleId)
    setView('atlas')
  }

  return (
    <>
      {view === 'home' ? (
        <CosmicHome
          onEnterLanguage={enterLanguage}
          onOpenSearch={() => setCmdOpen(true)}
        />
      ) : (
        <AtlasWorkspace
          langId={activeLangId}
          capsuleId={activeCapsuleId}
          onSelectLanguage={enterLanguage}
          onSelectCapsule={jumpToCapsule}
          onBackHome={() => setView('home')}
          onOpenSearch={() => setCmdOpen(true)}
        />
      )}

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onJump={jumpToCapsule}
      />
    </>
  )
}
