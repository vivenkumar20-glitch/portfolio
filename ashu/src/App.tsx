import { useCallback, useEffect, useRef, useState } from 'react'
import { PixelStage } from './components/PixelStage.tsx'
import type { Inset, StageHandle } from './components/PixelStage.tsx'
import { useLeafWipe } from './components/LeafWipe.tsx'
import { Dialogue } from './components/Dialogue.tsx'
import type { Talk } from './components/Dialogue.tsx'
import { Hud, NAV } from './components/Hud.tsx'
import { AboutPanel, ContactPanel, HorizonPanel, LibraryPanel, ProjectsPanel, ReadView } from './components/panels.tsx'
import type { LabTab, LibTab, Route } from './components/panels.tsx'
import { dialogue, profile } from './content/portfolio.ts'
import type { Project } from './content/portfolio.ts'
import type { Surface } from './art/raster.ts'
import type { SceneName } from './scenes/index.ts'

const ROUTES: Route[] = ['title', 'map', 'about', 'projects', 'library', 'horizon', 'contact', 'read']
const SCENE_FOR: Record<Exclude<Route, 'read'>, SceneName> = { title: 'title', map: 'village', about: 'cottage', projects: 'lab', library: 'library', horizon: 'summit', contact: 'post' }
const PLACE_FOR: Partial<Record<Route, string>> = { about: 'cottage', projects: 'lab', library: 'library', horizon: 'summit', contact: 'contact' }
const ROUTE_FOR: Record<string, Route> = { cottage: 'about', lab: 'projects', library: 'library', summit: 'horizon', contact: 'contact' }
const TITLES: Record<Route, string> = { title: profile.tagline, map: 'The valley', about: 'About', projects: 'Projects and skills', library: 'Library', horizon: 'Horizon', contact: 'Contact', read: 'Plain view' }
const LABELS: Record<SceneName, string> = {
  title: 'Pixel art: a traveller stands on a path in an autumn maple forest, with a river, mountains and a setting sun behind.',
  village: 'Pixel art map of an autumn valley with a cottage, a laboratory, a library, a mailbox and a mountain trail.',
  cottage: 'Pixel art: inside a wooden cottage with a fireplace, a sleeping cat and a window onto the maples.',
  lab: 'Pixel art: a brick laboratory with two computer screens, a server rack, flasks and a small robot.',
  library: 'Pixel art: a candlelit magical library with tall shelves, floating books and a moonlit window.',
  summit: 'Pixel art: a campsite lookout at dusk facing layered mountains under the stars.',
  post: 'Pixel art: a mailbox among golden maples, with letters drifting away.',
}
const LEAVES = ['leaf-title', 'leaf-village', 'leaf-cottage', 'leaf-lab', 'leaf-library', 'leaf-summit']
const NAMES = { hero: 'Ashu', cat: 'Cat', bot: 'Helper bot', owl: 'Owl', raven: 'Raven' }

const store = {
  get(key: string) {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      /* private mode: the game simply forgets */
    }
  },
}

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}

const fromHash = (): Route => {
  const h = window.location.hash.slice(1) as Route
  return ROUTES.includes(h) ? h : 'title'
}

export function App({ sheet }: { sheet: Surface }) {
  const [route, setRoute] = useState<Route>(fromHash)
  const wide = useMedia('(min-width: 900px) and (min-height: 520px)')
  const systemReduced = useMedia('(prefers-reduced-motion: reduce)')
  const [motion, setMotion] = useState<string | null>(() => store.get('ashu.motion'))
  const reduced = motion ? motion === 'reduced' : systemReduced
  const [collected, setCollected] = useState<Set<string>>(() => new Set((store.get('ashu.leaves') ?? '').split(',').filter((id) => LEAVES.includes(id))))
  const [talk, setTalk] = useState<Talk | null>(null)
  const [labTab, setLabTab] = useState<LabTab>('quests')
  const [quest, setQuest] = useState('valley')
  const [libTab, setLibTab] = useState<LibTab>('math')
  const [starting, setStarting] = useState(false)
  const [walking, setWalking] = useState<string | null>(null)
  const [width, setWidth] = useState(window.innerWidth)

  const stage = useRef<StageHandle>(null)
  const wipe = useLeafWipe(reduced)
  const timer = useRef(0)
  const at = useRef<string | undefined>(PLACE_FOR[route])
  const opener = useRef<HTMLElement | null>(null)
  const talkKey = useRef(0)
  const focusHeading = useRef(false)
  const routeRef = useRef(route)
  routeRef.current = route

  const say = useCallback((who: keyof typeof NAMES, lines: string[], from?: HTMLElement) => {
    opener.current = from ?? null
    setTalk({ key: ++talkKey.current, who, name: NAMES[who], lines })
  }, [])

  const show = useCallback((next: Route) => {
    if (PLACE_FOR[next]) at.current = PLACE_FOR[next]
    setRoute(next)
    setTalk(null)
    setStarting(false)
    setWalking(null)
  }, [])

  const go = useCallback(
    (next: Route) => {
      clearTimeout(timer.current)
      if (next === routeRef.current) {
        setTalk(null)
        window.scrollTo(0, 0)
        return
      }
      focusHeading.current = true
      wipe.run(() => {
        show(next)
        if (window.location.hash !== `#${next}`) window.location.hash = next
      })
    },
    [wipe.run, show],
  )

  useEffect(() => {
    const on = () => {
      const next = fromHash()
      if (next !== routeRef.current) {
        clearTimeout(timer.current)
        show(next)
      }
    }
    window.addEventListener('hashchange', on)
    const size = () => setWidth(window.innerWidth)
    window.addEventListener('resize', size)
    return () => {
      window.removeEventListener('hashchange', on)
      window.removeEventListener('resize', size)
    }
  }, [show])

  useEffect(() => {
    document.title = route === 'title' ? `Ashu — ${profile.tagline}` : `${TITLES[route]} · Ashu`
    window.scrollTo(0, 0)
    document.querySelector('.panel')?.scrollTo(0, 0)
    if (focusHeading.current) {
      focusHeading.current = false
      document.querySelector<HTMLElement>(route === 'map' ? '#map-heading' : 'h1')?.focus({ preventScroll: true })
    }
  }, [route])

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full'
  }, [reduced])

  // a greeting the first time someone reaches the map
  useEffect(() => {
    if (route !== 'map' || store.get('ashu.greeted')) return
    const id = window.setTimeout(() => {
      store.set('ashu.greeted', '1')
      const d = dialogue['village.hello']
      say(d.who, d.lines)
    }, reduced ? 0 : 500)
    return () => clearTimeout(id)
  }, [route, say, reduced])

  const closeTalk = () => {
    setTalk(null)
    opener.current?.focus({ preventScroll: true })
  }

  const collect = (id: string) => {
    if (collected.has(id)) return
    const next = new Set(collected).add(id)
    setCollected(next)
    store.set('ashu.leaves', [...next].join(','))
    say(
      'hero',
      next.size === LEAVES.length
        ? ['That was the last golden leaf. The whole valley has turned to golden hour. Thank you for exploring.']
        : [`A golden leaf! That makes ${next.size} of ${LEAVES.length}. One hides on every screen with a path, a room or a view.`],
    )
  }

  const leafReport = () =>
    say('hero', [
      collected.size === LEAVES.length
        ? 'All six golden leaves are yours. Enjoy the golden hour.'
        : `${collected.size} of ${LEAVES.length} golden leaves found. Look on the title screen, the map, and in the cottage, lab, library and summit. It is just for fun.`,
    ])

  const press = () => {
    if (wipe.busy) return
    if (starting || reduced) {
      clearTimeout(timer.current)
      go('map')
      return
    }
    setStarting(true)
    stage.current?.start()
    timer.current = window.setTimeout(() => go('map'), 1100)
  }

  useEffect(() => {
    if (route !== 'title') return
    const key = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && (e.target === document.body || e.target === document.documentElement)) {
        e.preventDefault()
        press()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const hotspot = (id: string, el: HTMLElement) => {
    if (id.startsWith('leaf-')) return collect(id)
    if (route === 'map') {
      const next = ROUTE_FOR[id]
      if (!next) return
      if (walking === id) return go(next) // a second tap skips the walk
      setTalk(null)
      at.current = id
      const seconds = stage.current?.walk(id) ?? 0
      clearTimeout(timer.current)
      if (!seconds) return go(next)
      setWalking(id)
      timer.current = window.setTimeout(() => go(next), seconds * 1000 + 120)
      return
    }
    const scene = SCENE_FOR[route as Exclude<Route, 'read'>]
    const d = dialogue[`${scene}.${id}`]
    if (d) say(d.who, d.lines, el)
    if (scene === 'library' && (id === 'math' || id === 'physics' || id === 'ai' || id === 'journal')) setLibTab(id)
    if (scene === 'lab' && id === 'monitor') setLabTab('quests')
    if (scene === 'lab' && id === 'board') setLabTab('inventory')
    if (scene === 'lab' && id === 'robot') setLabTab('quests')
  }

  const tryProject = (p: Project) => {
    if (!p.tryIt) return
    if (p.tryIt.tab) setLibTab(p.tryIt.tab)
    go(p.tryIt.route)
  }

  const toggleMotion = () => {
    const next = reduced ? 'full' : 'reduced'
    setMotion(next)
    store.set('ashu.motion', next)
  }

  /* ---- layout: where panels sit, so scenes can compose around them ---- */
  const page = route !== 'title' && route !== 'map' && route !== 'read'
  const panelW = Math.round(Math.min(640, Math.max(420, width * 0.44)))
  let inset: Inset = { top: 0, right: 0, bottom: 0, left: 0 }
  if (route === 'map') inset = { top: wide ? 62 : 52, right: 0, bottom: wide ? 0 : 66, left: 0 }
  else if (page) inset = wide ? { top: 62, right: panelW + 24, bottom: 0, left: 0 } : { top: 48, right: 0, bottom: 0, left: 0 }

  return (
    <div className={`app route-${route} ${wide ? 'is-wide' : 'is-narrow'}`}>
      <a
        className="skip-link"
        href="#read"
        onClick={(e) => {
          e.preventDefault()
          go('read')
        }}
      >
        Skip to the plain portfolio
      </a>

      {route !== 'title' && <Hud route={route} go={go} wide={wide} found={collected.size} total={LEAVES.length} reduced={reduced} onLeaves={leafReport} onMotion={toggleMotion} />}

      {route !== 'read' && (
        <div className={`stage-wrap ${page && !wide ? 'banner' : 'full'}`}>
          <PixelStage
            ref={stage}
            name={SCENE_FOR[route]}
            sheet={sheet}
            inset={inset}
            reduced={reduced}
            collected={collected}
            golden={collected.size === LEAVES.length}
            at={at.current}
            label={LABELS[SCENE_FOR[route]]}
            onHotspot={hotspot}
            overlay={
              route === 'title'
                ? (anchors, k, height) => (
                    <>
                      <h1 className="sr-only">Ashu — {profile.tagline}</h1>
                      <p className="subtitle" aria-hidden="true" style={{ top: (anchors.subtitle?.y ?? 0) * k }}>
                        {profile.tagline.split(/(?<=,) /).map((part) => (
                          <span key={part}>{part} </span>
                        ))}
                      </p>
                      <button type="button" className={`press-start px-btn${starting ? ' pressed' : ''}`} style={{ top: Math.min((anchors.start?.y ?? 0) * k, height - 124) }} onClick={press}>
                        PRESS START
                      </button>
                    </>
                  )
                : undefined
            }
          />
        </div>
      )}

      {route === 'title' && (
        <>
          <button type="button" className="title-plain chip" onClick={() => go('read')}>
            Plain view
          </button>
          <button type="button" className="title-motion chip" onClick={toggleMotion} aria-pressed={reduced}>
            {reduced ? 'Motion off' : 'Motion on'}
          </button>
          <nav className="title-nav" aria-label="Skip the intro">
            {NAV.filter((n) => n.route !== 'map').map((n) => (
              <button key={n.route} type="button" onClick={() => go(n.route)}>
                {n.label}
              </button>
            ))}
          </nav>
        </>
      )}

      {route === 'map' && (
        <h1 id="map-heading" className="map-hint" tabIndex={-1}>
          {walking ? 'Tap again to skip the walk' : 'Choose a place'}
        </h1>
      )}

      {page && (
        <main className="panel window" style={wide ? { width: panelW } : undefined}>
          <div className="panel-inner" key={route}>
            {route === 'about' && <AboutPanel go={go} />}
            {route === 'projects' && <ProjectsPanel tab={labTab} setTab={setLabTab} quest={quest} setQuest={setQuest} onTry={tryProject} />}
            {route === 'library' && <LibraryPanel tab={libTab} setTab={setLibTab} reduced={reduced} />}
            {route === 'horizon' && <HorizonPanel go={go} />}
            {route === 'contact' && <ContactPanel />}
          </div>
        </main>
      )}

      {route === 'read' && (
        <main className="read-wrap">
          <ReadView onTry={tryProject} />
        </main>
      )}

      {talk && <Dialogue key={talk.key} talk={talk} reduced={reduced} onClose={closeTalk} />}
      {wipe.element}
    </div>
  )
}
