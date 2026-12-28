import { useState } from 'react'
import { about, horizon, library, profile, projects, skills } from '../content/portfolio.ts'
import type { Project, Skill } from '../content/portfolio.ts'
import { PixelIcon } from './PixelIcon.tsx'
import { Sample, Section, Tabs } from './common.tsx'
import { PendulumDemo, PerceptronDemo, UlamDemo } from './demos.tsx'
import shotSite from '../assets/shots/site.png'
import shotPendulum from '../assets/shots/pendulum.png'
import shotPerceptron from '../assets/shots/perceptron.png'
import shotUlam from '../assets/shots/ulam.png'

const SHOTS = { site: shotSite, pendulum: shotPendulum, perceptron: shotPerceptron, ulam: shotUlam }

export type Route = 'title' | 'map' | 'about' | 'projects' | 'library' | 'horizon' | 'contact' | 'read'
export type LabTab = 'quests' | 'inventory'
export type LibTab = 'math' | 'physics' | 'ai' | 'journal'

export function PageHead({ title, lead, sample }: { title: string; lead: string; sample?: boolean }) {
  return (
    <header className="page-head">
      <h1 tabIndex={-1}>{title}</h1>
      <p className="lead">
        {lead} <Sample show={sample} />
      </p>
    </header>
  )
}

/* ---------------------------------- About --------------------------------- */

export function AboutBody() {
  return (
    <>
      <p>{about.more}</p>
      <Section title="Character sheet" icon="hero" sample={about.sample}>
        <dl className="sheet">
          {about.sheet.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Education" icon="scroll">
        <ol className="trail">
          {about.education.map((e) => (
            <li key={e.title}>
              <p className="when">{e.period}</p>
              <h3>
                {e.title} <Sample show={e.sample} />
              </h3>
              <p>{e.detail}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="How I like to learn" icon="leaf">
        <ul className="values">
          {about.values.map((v) => (
            <li key={v.title}>
              <h3>
                {v.title} <Sample show={v.sample} />
              </h3>
              <p>{v.text}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

export function AboutPanel({ go }: { go: (r: Route) => void }) {
  return (
    <>
      <PageHead title="About Ashu" lead={about.intro} sample={about.sample} />
      <AboutBody />
      <div className="next">
        <button type="button" className="px-btn" onClick={() => go('projects')}>
          Visit the laboratory
        </button>
        <button type="button" className="px-btn wood" onClick={() => go('contact')}>
          Write to me
        </button>
      </div>
    </>
  )
}

/* -------------------------------- Projects -------------------------------- */

export function ProjectDetail({ p, onTry, heading = 'h2' }: { p: Project; onTry?: (p: Project) => void; heading?: 'h2' | 'h3' }) {
  const H = heading
  return (
    <article className="quest-detail" aria-label={p.name}>
      {p.shot ? (
        <img className="shot" src={SHOTS[p.shot]} alt={`Screenshot of ${p.name}`} />
      ) : (
        <div className="shot empty" role="img" aria-label="No screenshot yet">
          <PixelIcon name="map" size={56} />
          <span>Screenshot goes here</span>
        </div>
      )}
      <H>
        {p.name} <Sample show={p.sample} />
      </H>
      <p className="meta">
        <span className={`status ${p.status === 'Complete' ? 'done' : 'open'}`}>{p.status}</span>
        <span>{p.kind}</span>
      </p>
      <p>{p.description}</p>
      <ul className="tech" aria-label="Technologies">
        {p.tech.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="quest-actions">
        {p.tryIt && onTry && (
          <button type="button" className="px-btn" onClick={() => onTry(p)}>
            {p.tryIt.label}
          </button>
        )}
        {p.repo ? (
          <a className="px-btn wood" href={p.repo} target="_blank" rel="noopener noreferrer">
            Open repository
          </a>
        ) : (
          <span className="unlinked">Repository not linked yet</span>
        )}
        {p.demo && (
          <a className="px-btn wood" href={p.demo} target="_blank" rel="noopener noreferrer">
            Open live demo
          </a>
        )}
      </div>
    </article>
  )
}

function SkillDetail({ s }: { s: Skill }) {
  return (
    <div className="item-detail" aria-live="polite">
      <PixelIcon name={s.icon} size={52} />
      <div>
        <h3>
          {s.name} <Sample show={s.sample} />
        </h3>
        <p className="rank">{s.rank}</p>
        <p>{s.note}</p>
      </div>
    </div>
  )
}

export function ProjectsPanel({ tab, setTab, quest, setQuest, onTry }: { tab: LabTab; setTab: (t: LabTab) => void; quest: string; setQuest: (id: string) => void; onTry: (p: Project) => void }) {
  const [item, setItem] = useState(skills[0].id)
  const current = projects.find((p) => p.id === quest) ?? projects[0]
  return (
    <>
      <PageHead title="The laboratory" lead="Projects in the quest log, programming skills in the inventory." />
      <Tabs
        label="Laboratory sections"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'quests', label: 'Quest log', icon: 'scroll' },
          { id: 'inventory', label: 'Inventory', icon: 'gem' },
        ]}
      >
        {tab === 'quests' ? (
          <>
            <ul className="quests">
              {projects.map((p) => (
                <li key={p.id}>
                  <button type="button" aria-pressed={p.id === current.id} onClick={() => setQuest(p.id)}>
                    <PixelIcon name={p.status === 'Complete' ? 'leaf' : 'map'} size={22} />
                    <span className="q-name">{p.name}</span>
                    <span className={`status ${p.status === 'Complete' ? 'done' : 'open'}`}>{p.status}</span>
                  </button>
                </li>
              ))}
            </ul>
            <ProjectDetail key={current.id} p={current} onTry={onTry} />
          </>
        ) : (
          <>
            <ul className="inventory">
              {skills.map((s) => (
                <li key={s.id}>
                  <button type="button" aria-pressed={s.id === item} onClick={() => setItem(s.id)}>
                    <PixelIcon name={s.icon} size={36} />
                    <span>{s.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <SkillDetail s={skills.find((s) => s.id === item)!} />
          </>
        )}
      </Tabs>
    </>
  )
}

/* --------------------------------- Library -------------------------------- */

export function Tomes({ list }: { list: { title: string; text: string; sample?: boolean }[] }) {
  return (
    <ul className="tomes">
      {list.map((t) => (
        <li key={t.title}>
          <PixelIcon name="book" size={24} />
          <div>
            <h3>
              {t.title} <Sample show={t.sample} />
            </h3>
            <p>{t.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function JournalList() {
  const [open, setOpen] = useState(library.journal[0].id)
  return (
    <ul className="journal">
      {library.journal.map((j) => (
        <li key={j.id}>
          <button type="button" aria-expanded={open === j.id} onClick={() => setOpen(open === j.id ? '' : j.id)}>
            <span className="when">{j.date}</span>
            <span className="j-title">
              {j.title} <Sample show={j.sample} />
            </span>
          </button>
          {open === j.id && <p>{j.body}</p>}
        </li>
      ))}
    </ul>
  )
}

export function LibraryPanel({ tab, setTab, reduced }: { tab: LibTab; setTab: (t: LibTab) => void; reduced: boolean }) {
  return (
    <>
      <PageHead title="The library" lead="Mathematics, physics, AI and a journal. Three of the shelves have something to play with." />
      <Tabs
        label="Library shelves"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'math', label: 'Maths', icon: 'gem' },
          { id: 'physics', label: 'Physics', icon: 'gear' },
          { id: 'ai', label: 'AI', icon: 'orb' },
          { id: 'journal', label: 'Journal', icon: 'book' },
        ]}
      >
        {tab === 'math' && (
          <>
            <p>{library.math.intro}</p>
            <h2>Prime spiral</h2>
            <p>Write the whole numbers in a square spiral and light up the primes. Diagonal streaks appear.</p>
            <UlamDemo />
            <h2>On the shelf</h2>
            <Tomes list={library.math.tomes} />
          </>
        )}
        {tab === 'physics' && (
          <>
            <p>{library.physics.intro}</p>
            <h2>Chaos pendulum</h2>
            <p>Gold and teal begin almost exactly alike. Watch how long that lasts.</p>
            <PendulumDemo reduced={reduced} />
            <h2>On the shelf</h2>
            <Tomes list={library.physics.tomes} />
          </>
        )}
        {tab === 'ai' && (
          <>
            <p>{library.ai.intro}</p>
            <h2>Leaf perceptron</h2>
            <p>One artificial neuron draws one straight line. Ringed leaves are the ones it still gets wrong.</p>
            <PerceptronDemo reduced={reduced} />
            <h2>On the shelf</h2>
            <Tomes list={library.ai.tomes} />
          </>
        )}
        {tab === 'journal' && <JournalList />}
      </Tabs>
    </>
  )
}

/* --------------------------------- Horizon -------------------------------- */

export function HorizonBody() {
  return (
    <>
      <Section title="The route up" icon="mountain">
        <ol className="trail climb">
          {horizon.route.map((r) => (
            <li key={r.place}>
              <p className="when">{r.when}</p>
              <h3>
                {r.place} <Sample show={r.sample} />
              </h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Research questions" icon="orb">
        <ul className="values">
          {horizon.research.map((r) => (
            <li key={r.title}>
              <h3>
                {r.title} <Sample show={r.sample} />
              </h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

export function HorizonPanel({ go }: { go: (r: Route) => void }) {
  return (
    <>
      <PageHead title="The horizon" lead={horizon.intro} />
      <HorizonBody />
      <div className="next">
        <button type="button" className="px-btn" onClick={() => go('contact')}>
          Climb together? Write to me
        </button>
      </div>
    </>
  )
}

/* --------------------------------- Contact -------------------------------- */

export function ContactBody() {
  const [copied, setCopied] = useState('')
  const { email, github, linkedin } = profile.contact
  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(
      () => setCopied('Address copied.'),
      () => setCopied('Copying is blocked here. Select the address and copy it.'),
    )
  }
  const link = (url: string) =>
    url ? (
      <a href={url} target="_blank" rel="noopener noreferrer">
        {url.replace(/^https?:\/\/(www\.)?/, '')}
      </a>
    ) : (
      <span className="unlinked">Not linked yet</span>
    )
  return (
    <>
      <ul className="contacts">
        <li>
          <PixelIcon name="mail" size={28} />
          <div>
            <h3>Email</h3>
            {email ? (
              <p className="row">
                <a href={`mailto:${email}`}>{email}</a>
                <button type="button" className="chip" onClick={() => copy(email)}>
                  Copy
                </button>
              </p>
            ) : (
              <p className="unlinked">Not linked yet</p>
            )}
          </div>
        </li>
        <li>
          <PixelIcon name="branch" size={28} />
          <div>
            <h3>GitHub</h3>
            <p>{link(github)}</p>
          </div>
        </li>
        <li>
          <PixelIcon name="page" size={28} />
          <div>
            <h3>LinkedIn</h3>
            <p>{link(linkedin)}</p>
          </div>
        </li>
      </ul>
      <p aria-live="polite">{copied}</p>
    </>
  )
}

export function ContactPanel() {
  return (
    <>
      <PageHead title="Send word" lead="Questions, ideas and collaborations are all welcome." />
      <ContactBody />
    </>
  )
}

/* -------------------------------- Plain view ------------------------------ */

export function ReadView({ onTry }: { onTry: (p: Project) => void }) {
  const jump = (id: string) => {
    const el = document.getElementById(id)
    el?.scrollIntoView({ block: 'start' })
    el?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  const parts = [
    ['r-about', 'About'],
    ['r-projects', 'Projects'],
    ['r-skills', 'Skills'],
    ['r-interests', 'Interests'],
    ['r-horizon', 'Horizon'],
    ['r-contact', 'Contact'],
  ]
  return (
    <div className="read window">
      <header className="page-head">
        <h1 tabIndex={-1}>{profile.name}</h1>
        <p className="lead">{profile.tagline}</p>
        <p>
          {about.intro} <Sample show={about.sample} />
        </p>
        <nav className="jump" aria-label="Sections on this page">
          {parts.map(([id, label]) => (
            <button key={id} type="button" className="chip" onClick={() => jump(id)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <div id="r-about" className="block">
        <h2 tabIndex={-1}>About</h2>
        <AboutBody />
      </div>
      <div id="r-projects" className="block">
        <h2 tabIndex={-1}>Projects</h2>
        {projects.map((p) => (
          <ProjectDetail key={p.id} p={p} onTry={onTry} heading="h3" />
        ))}
      </div>
      <div id="r-skills" className="block">
        <h2 tabIndex={-1}>Programming skills</h2>
        <ul className="skill-list">
          {skills.map((s) => (
            <li key={s.id}>
              <PixelIcon name={s.icon} size={24} />
              <div>
                <h3>
                  {s.name} <Sample show={s.sample} />
                </h3>
                <p>
                  {s.rank}. {s.note}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div id="r-interests" className="block">
        <h2 tabIndex={-1}>Learning interests</h2>
        <h3 className="group">Mathematics</h3>
        <p>{library.math.intro}</p>
        <Tomes list={library.math.tomes} />
        <h3 className="group">Physics</h3>
        <p>{library.physics.intro}</p>
        <Tomes list={library.physics.tomes} />
        <h3 className="group">Artificial intelligence</h3>
        <p>{library.ai.intro}</p>
        <Tomes list={library.ai.tomes} />
        <h3 className="group">Journal</h3>
        <JournalList />
      </div>
      <div id="r-horizon" className="block">
        <h2 tabIndex={-1}>Ambitions and research goals</h2>
        <HorizonBody />
      </div>
      <div id="r-contact" className="block">
        <h2 tabIndex={-1}>Contact</h2>
        <ContactBody />
      </div>
    </div>
  )
}
