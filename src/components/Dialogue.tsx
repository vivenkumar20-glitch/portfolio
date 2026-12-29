import { useEffect, useRef, useState } from 'react'
import { PixelIcon } from './PixelIcon.tsx'

export interface Talk {
  key: number
  who: string
  name: string
  lines: string[]
}

export function Dialogue({ talk, reduced, onClose }: { talk: Talk; reduced: boolean; onClose: () => void }) {
  const [line, setLine] = useState(0)
  const [shown, setShown] = useState(0)
  const button = useRef<HTMLButtonElement>(null)
  const text = talk.lines[line]
  const done = reduced || shown >= text.length
  const last = line === talk.lines.length - 1

  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setShown((n) => (n >= text.length ? n : n + 1)), 22)
    return () => clearInterval(id)
  }, [text, reduced])

  useEffect(() => {
    button.current?.focus({ preventScroll: true })
  }, [])

  const advance = () => {
    if (!done) setShown(text.length)
    else if (last) onClose()
    else {
      setLine(line + 1)
      setShown(0)
    }
  }

  return (
    <div
      className="dialogue window"
      role="dialog"
      aria-label={`${talk.name} says`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div className="portrait">
        <PixelIcon name={talk.who} size={52} />
      </div>
      <div className="speech">
        <p className="speaker">{talk.name}</p>
        <p className="sr-only" aria-live="polite">
          {text}
        </p>
        <p className="line" aria-hidden="true" onClick={advance}>
          {done ? text : text.slice(0, shown)}
          {!done && <span className="ghost">{text.slice(shown)}</span>}
        </p>
        <div className="dialogue-actions">
          {!last && (
            <button type="button" className="text-btn" onClick={onClose}>
              Skip
            </button>
          )}
          <button type="button" ref={button} className="px-btn small" onClick={advance} data-advance>
            {!done ? 'Finish line' : last ? 'Close' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}
