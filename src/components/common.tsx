import { useRef } from 'react'
import type { ReactNode } from 'react'
import { PixelIcon } from './PixelIcon.tsx'

export function Sample({ show }: { show?: boolean }) {
  return show ? (
    <span className="sample" title="Placeholder content, to be replaced">
      Sample
    </span>
  ) : null
}

export function Section({ title, icon, children, sample }: { title: string; icon?: string; children: ReactNode; sample?: boolean }) {
  return (
    <section className="section">
      <h2>
        {icon && <PixelIcon name={icon} size={22} />}
        <span>{title}</span>
        <Sample show={sample} />
      </h2>
      {children}
    </section>
  )
}

export interface TabDef<T extends string> {
  id: T
  label: string
  icon: string
}

export function Tabs<T extends string>({ tabs, value, onChange, label, children }: { tabs: TabDef<T>[]; value: T; onChange: (id: T) => void; label: string; children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null)
  const key = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === value)
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null
    if (next === null) return
    e.preventDefault()
    const j = (next + tabs.length) % tabs.length
    onChange(tabs[j].id)
    list.current?.querySelectorAll<HTMLButtonElement>('[role=tab]')[j]?.focus()
  }
  return (
    <>
      <div className="tabs" role="tablist" aria-label={label} ref={list} onKeyDown={key}>
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={t.id === value} aria-controls={`panel-${t.id}`} tabIndex={t.id === value ? 0 : -1} onClick={() => onChange(t.id)}>
            <PixelIcon name={t.icon} size={20} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${value}`} aria-labelledby={`tab-${value}`} className="tabpanel">
        {children}
      </div>
    </>
  )
}
