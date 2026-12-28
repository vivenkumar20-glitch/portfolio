import { useEffect, useState } from 'react'
import { PixelIcon } from './PixelIcon.tsx'
import type { Route } from './panels.tsx'

export const NAV: { route: Route; label: string; icon: string }[] = [
  { route: 'map', label: 'Map', icon: 'map' },
  { route: 'about', label: 'About', icon: 'home' },
  { route: 'projects', label: 'Projects', icon: 'flask' },
  { route: 'library', label: 'Library', icon: 'book' },
  { route: 'horizon', label: 'Horizon', icon: 'mountain' },
  { route: 'contact', label: 'Contact', icon: 'mail' },
]

export function NavLinks({ route, go, className }: { route: Route; go: (r: Route) => void; className: string }) {
  return (
    <nav className={className} aria-label="Main">
      {NAV.map((n) => (
        <a
          key={n.route}
          href={`#${n.route}`}
          aria-current={route === n.route ? 'page' : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return
            e.preventDefault()
            go(n.route)
          }}
        >
          <PixelIcon name={n.icon} size={22} />
          <span>{n.label}</span>
        </a>
      ))}
    </nav>
  )
}

export function Hud({ route, go, wide, found, total, reduced, onLeaves, onMotion }: { route: Route; go: (r: Route) => void; wide: boolean; found: number; total: number; reduced: boolean; onLeaves: () => void; onMotion: () => void }) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [route])

  return (
    <>
      <header className={`hud${!wide && scrolled ? ' solid' : ''}`}>
        <button type="button" className="brand" onClick={() => go('title')} aria-label="Ashu, back to the title screen">
          <PixelIcon name="hero" size={28} />
          <span>Ashu</span>
        </button>
        {wide && <NavLinks route={route} go={go} className="top-nav" />}
        <div className="hud-tools">
          <button type="button" className="tool leaves" onClick={onLeaves} aria-label={`Golden leaves found: ${found} of ${total}`}>
            <PixelIcon name="leaf" size={20} />
            <span>
              {found}/{total}
            </span>
          </button>
          <button type="button" className="tool" onClick={onMotion} aria-pressed={reduced} aria-label="Reduce motion" title={reduced ? 'Motion is reduced' : 'Reduce motion'}>
            <PixelIcon name={reduced ? 'still' : 'wind'} size={20} />
          </button>
          <button type="button" className="tool" onClick={() => go('read')} aria-current={route === 'read' ? 'page' : undefined} aria-label="Plain view: everything on one page" title="Plain view">
            <PixelIcon name="page" size={20} />
            {wide && <span>Plain view</span>}
          </button>
        </div>
      </header>
      {!wide && <NavLinks route={route} go={go} className="tab-bar" />}
    </>
  )
}
