import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { NOTION_ASK, NOTION_CHOICES, AUTO_ASK, AUTO_CHOICES, CHOICES, HONEST, EA_ASK, EA_CHOICES, PAGES, explain, type Line } from '@/data/helper'
import { useIsPhone } from '@/hooks/useMediaQuery'
import { motionReduced, A11Y_EVENT } from '@/lib/a11y'
import { getPerfTier, PERF_TIER_EVENT } from '@/lib/perf'
import type { makeHelper } from '@/lib/helperScene'

/**
 * The helper (Francis's idea, 25 Dec 2026). A layer on top of the site: no page changed to make room for him.
 * - He waits, waves once and never interrupts. "Need help?" turns him on; the same switch turns him off; "Hide" puts him away.
 * - On: he asks what the visitor is looking for, then explains whatever they point at (src/data/helper.ts, fixed lines).
 * - A touch screen has no pointer: the first tap on a card explains it, the second opens it.
 * - Phones and the Contact page start with the small button only, so he never covers a card, the form or the calendar.
 */
type Bot = ReturnType<typeof makeHelper>
type Btn = { label: string; run: () => void }
const KEY = 'helper'
const saved = () => {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

export default function HelperBot() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const phone = useIsPhone()
  const page = PAGES[pathname]
  /** Each lane has its own clothes. No lane in the address = Executive support. */
  const lane = pathname === '/projects' ? (new URLSearchParams(search).get('lane') ?? 'ea') : ''
  const outfit = lane === 'ea' || lane === 'auto' || lane === 'notion' ? lane : 'base'
  const small = phone || pathname === '/contact'

  const [on, setOn] = useState(false)
  const [hid, setHid] = useState(() => saved() === 'hid')
  const [calm, setCalm] = useState(true)
  const [live, setLive] = useState(false)
  const [say, setSay] = useState<{ tag?: string; light?: [number, number]; lines: Line[]; btns: Btn[] }>({ lines: [], btns: [] })
  const [shown, setShown] = useState(0)
  /** The speech box sits beside him, or above his head when it would cover the thing he is explaining. */
  const [above, setAbove] = useState(false)
  /** When he sends someone to a card on the right, he crosses to the left so he never stands on it. The switch stays where it is. */
  const [across, setAcross] = useState<{ left: number; width: number } | null>(null)

  const canvas = useRef<HTMLCanvasElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const bot = useRef<Bot | null>(null)
  const target = useRef<Element | null>(null)
  const wait = useRef(0)
  const wave = useRef(0)
  const seek = useRef(0)
  const skipPage = useRef(false)
  /** Where the mouse rested when he moved the page. Until it really moves, what slides under it is not a question. */
  /** After a guided jump, crossing other cards on the way to his buttons must not change the subject. */
  const guided = useRef(false)
  const rest = useRef<[number, number] | null>(null)
  const mouse = useRef<[number, number]>([0, 0])

  /** The robot itself is on screen (not only his button). */
  const standing = !!page && !hid && (on || !small)

  useEffect(() => {
    const check = () => setCalm(matchMedia('(prefers-reduced-motion: reduce)').matches || motionReduced() || getPerfTier() === 'low')
    check()
    window.addEventListener(A11Y_EVENT, check)
    window.addEventListener(PERF_TIER_EVENT, check)
    return () => {
      window.removeEventListener(A11Y_EVENT, check)
      window.removeEventListener(PERF_TIER_EVENT, check)
    }
  }, [])

  const mode = useCallback((m: 'rest' | 'wave' | 'point') => {
    if (bot.current) bot.current.st.mode = m
    clearTimeout(wave.current)
    if (m === 'wave') wave.current = window.setTimeout(() => bot.current && (bot.current.st.mode = 'rest'), 2600)
  }, [])

  // The 3D version replaces the still picture once the page has settled, or at once when help is asked for.
  useEffect(() => {
    if (!standing || calm) return
    let dead = false
    let raf = 0
    const start = async () => {
      const { makeHelper } = await import('@/lib/helperScene')
      const c = canvas.current
      if (dead || !c) return
      let b: Bot
      try {
        b = makeHelper(c)
      } catch {
        return // no WebGL: the still picture stays
      }
      bot.current = b
      b.outfit(worn.current, true)
      b.size()
      const ro = new ResizeObserver(() => b.size())
      ro.observe(c)
      const loop = (t: number) => {
        if (dead) {
          ro.disconnect()
          b.dispose()
          return
        }
        if (!document.hidden) b.frame(t)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
      setLive(true)
      mode('wave')
    }
    const t = window.setTimeout(start, on ? 0 : 3500)
    return () => {
      dead = true
      clearTimeout(t)
      cancelAnimationFrame(raf)
      bot.current?.dispose()
      bot.current = null
      setLive(false)
    }
    // `on` only shortens the wait: it must not rebuild him.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standing, calm, mode])

  // Red while he tells what broke, green from the fix on.
  useEffect(() => {
    if (bot.current) bot.current.st.light = !on || !say.light || shown < say.light[0] ? 0 : shown < say.light[1] ? 1 : 2
  }, [say, shown, on])

  const worn = useRef(outfit)
  worn.current = outfit
  useEffect(() => {
    bot.current?.outfit(outfit)
  }, [outfit])

  const look = useCallback((x: number, y: number) => {
    const b = bot.current
    const r = canvas.current?.getBoundingClientRect()
    if (!b || !r) return
    const dx = x - (r.left + r.width / 2)
    const dy = r.top + r.height * 0.3 - y
    const cap = (n: number) => Math.max(-1, Math.min(1, n))
    b.st.look = [cap(dx / 520), cap(dy / 420)]
    b.st.aim = [dx, dy]
  }, [])

  const mark = useCallback((el: Element | null) => {
    target.current?.removeAttribute('data-helped')
    target.current = el
    // A ring around a card helps; a ring around half the page does not.
    el?.setAttribute('data-helped', el.getBoundingClientRect().height < innerHeight * 0.62 ? '' : 'big')
    if (!el) {
      setAbove(false)
      setAcross(null)
    }
  }, [])

  // The text types itself out; his mouth moves until it is done.
  const total = say.lines.reduce((n, l) => n + l.text.length, 0)
  const speak = useCallback((lines: Line[], btns: Btn[], tag?: string, light?: [number, number]) => {
    setShown(0)
    setSay({ lines, btns, tag, light })
  }, [])
  useEffect(() => {
    if (!on || !total) return
    if (calm) return setShown(total)
    if (bot.current) bot.current.st.talking = true
    let n = 0
    const t = window.setInterval(() => {
      n += 2
      setShown(n)
      if (n >= total) {
        clearInterval(t)
        if (bot.current) bot.current.st.talking = false
      }
    }, 24)
    return () => clearInterval(t)
  }, [say, on, total, calm])

  const tell = useCallback(
    (el: Element, lines: Line[], tag?: string, more: Btn[] = [], light?: [number, number]) => {
      if (el === target.current) return
      mark(el)
      const r = el.getBoundingClientRect()
      look(r.left + r.width / 2, r.top + Math.min(r.height / 2, 220))
      const W = innerWidth
      const H = innerHeight
      const cover = (x: number, y: number) => Math.max(0, Math.min(r.right, x + 390) - Math.max(r.left, x)) * Math.max(0, Math.min(r.bottom, y + 180) - Math.max(r.top, y))
      const guide = more.length > 0
      guided.current = guide
      const hides = !phone && guide && r.right > W - 230 && r.bottom > H - 320
      const left = (document.querySelector('.shell__panel')?.getBoundingClientRect().left ?? 0) + 14
      setAcross(hides ? { left, width: Math.max(250, Math.min(390, r.left - left - 214)) } : null)
      setAbove(!hides && cover(W - 406, H - 492) < cover(W - 606, H - 312))
      mode(hides ? 'rest' : 'point')
      // Once he stands on the other side, he looks back at the card.
      if (hides) window.setTimeout(() => look(r.left + r.width / 2, r.top + Math.min(r.height / 2, 220)), 80)
      speak(lines, [...more, { label: 'Ask me again', run: () => askRef.current() }], tag, light)
    },
    [look, mark, mode, speak, phone],
  )

  const book: Btn = { label: 'Book a 30-min call', run: () => navigate('/contact?book=1') }
  /** Executive support: one real job, then the matching sample, then the call. */
  const toCard = (title: string, more: Btn[]) => {
    rest.current = [...mouse.current]
    clearTimeout(wait.current)
    clearInterval(seek.current)
    let tries = 0
    seek.current = window.setInterval(() => {
      const el = [...document.querySelectorAll('.syscard')].find((c) => c.querySelector('.syscard__title')?.textContent === title)
      if (!el) {
        // Phones open a long list with four cards: open the rest.
        document.querySelectorAll<HTMLElement>('.showall').forEach((b) => b.click())
        if (++tries > 30) clearInterval(seek.current)
        return
      }
      clearInterval(seek.current)
      const hit = explain(el)
      if (!hit) return
      el.scrollIntoView({ block: phone ? 'start' : 'center', behavior: calm ? 'auto' : 'smooth' })
      window.setTimeout(() => tell(hit.el, hit.lines, hit.tag, more, hit.light), calm ? 60 : 650)
    }, 100)
  }

  /** AI automation: straight to the part of the case study that shows the break and its guard. */
  const toPart = (page: string, part: string) => {
    navigate(page)
    clearInterval(seek.current)
    let tries = 0
    seek.current = window.setInterval(() => {
      const el = document.getElementById(part)
      if (!el && ++tries < 40) return
      clearInterval(seek.current)
      // After the page has finished arriving (it resets its own scroll).
      window.setTimeout(() => el?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }), 450)
    }, 100)
  }

  const askRef = useRef(() => {})
  askRef.current = () => {
    if (lane === 'ea') {
      mark(null)
      mode('wave')
      return speak(
        [{ text: EA_ASK }],
        [
          ...EA_CHOICES.map((c) => ({
            label: c.label,
            run: () =>
              toCard(c.card, [...(c.then ? [{ label: 'See the matching sample', run: () => toCard(c.then, [book]) }] : []), book]),
          })),
          { label: 'Something else', run: () => general() },
        ],
        HONEST,
      )
    }
    if (lane === 'notion') {
      mark(null)
      mode('wave')
      return speak(
        [{ text: NOTION_ASK }],
        [
          ...NOTION_CHOICES.map((c) => ({
            label: c.label,
            run: () =>
              toCard(c.card, [
                { label: 'Open the live system', run: () => document.querySelector<HTMLElement>('.syscard[data-helped]')?.click() },
                book,
              ]),
          })),
          { label: 'Something else', run: () => general() },
        ],
        HONEST,
      )
    }
    if (lane === 'auto') {
      mark(null)
      mode('wave')
      return speak(
        [{ text: AUTO_ASK }],
        [
          ...AUTO_CHOICES.map((c) => ({
            label: c.label,
            run: () => toCard(c.card, [{ label: 'See how it breaks', run: () => toPart(c.page, c.part) }, book]),
          })),
          { label: 'Something else', run: () => general() },
        ],
        HONEST,
      )
    }
    general()
  }
  const general = () => {
    mark(null)
    mode('wave')
    speak(
      [{ text: 'Hi! I’m Francis’s helper. What are you looking for?' }],
      CHOICES.map((c) => ({
        label: c.label,
        run: () => {
          if (!c.to) {
            mode('rest')
            const how = phone ? 'Tap any card' : 'Point at anything'
            return speak([{ text: `Sure! ${how}, and I’ll tell you what it is and what Francis did.` }], [{ label: 'Ask me again', run: () => askRef.current() }])
          }
          rest.current = [...mouse.current]
          skipPage.current = !!c.find && pathname !== c.to.split('?')[0]
          navigate(c.to)
          if (!c.find) return
          // The page may still be loading: look for the part for up to four seconds.
          clearInterval(seek.current)
          let tries = 0
          seek.current = window.setInterval(() => {
            const el = document.querySelector(c.find!)
            if (!el && ++tries < 40) return
            clearInterval(seek.current)
            const hit = el && explain(el)
            if (!hit) return
            // Laptop: a lane opens at its top, where the test is. Phone: bring it under the lane tabs.
            if (phone) hit.el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
            else hit.el.closest('.pgrid__glass--scroll')?.scrollTo({ top: 0 })
            window.setTimeout(() => tell(hit.el, hit.lines, hit.tag), 350)
          }, 100)
        },
      })),
      HONEST,
    )
  }

  const turn = (v: boolean) => {
    setOn(v)
    clearInterval(seek.current)
    if (v) askRef.current()
    else {
      mark(null)
      if (bot.current) {
        bot.current.st.talking = false
        bot.current.st.look = [0, 0]
      }
      mode('wave')
    }
  }
  const hide = (v: boolean) => {
    if (v) turn(false)
    setHid(v)
    try {
      if (v) sessionStorage.setItem(KEY, 'hid')
      else sessionStorage.removeItem(KEY)
    } catch {
      /* private mode: it holds for this page */
    }
  }

  // A new page while he is on: one line about it. The old target is gone.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    mark(null)
    // On Contact he steps aside: the form and the calendar matter more than he does.
    if (pathname === '/contact') {
      if (on) turn(false)
      return
    }
    if (skipPage.current) {
      skipPage.current = false
      return
    }
    if (on && page) speak([{ text: page }], [{ label: 'Ask me again', run: () => askRef.current() }])
    // Only a change of page counts here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // His eyes follow the pointer.
  useEffect(() => {
    if (!standing) return
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      mouse.current = [e.clientX, e.clientY]
      if (rest.current) {
        if (Math.hypot(e.clientX - rest.current[0], e.clientY - rest.current[1]) < 10) return
        rest.current = null
      }
      look(e.clientX, e.clientY)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [standing, look])

  // Help mode: what is under the pointer, the keyboard or the finger?
  useEffect(() => {
    if (!on || !page) return
    const inside = (n: EventTarget | null) => n instanceof Node && root.current?.contains(n)
    const over = (e: Event) => {
      if (!(e.target instanceof Element) || inside(e.target)) {
        guided.current = false
        return clearTimeout(wait.current)
      }
      if (e instanceof PointerEvent && (e.pointerType !== 'mouse' || rest.current)) return
      const from = e.target
      clearTimeout(wait.current)
      // A short pause, so crossing the page does not make him gabble.
      wait.current = window.setTimeout(() => {
        const hit = from.isConnected && explain(from)
        if (hit) tell(hit.el, hit.lines, hit.tag, [], hit.light)
      }, guided.current ? 900 : 170)
    }
    let finger = false
    const down = (e: PointerEvent) => (finger = e.pointerType !== 'mouse')
    const click = (e: MouseEvent) => {
      if (!finger || !(e.target instanceof Element) || inside(e.target)) return
      const hit = explain(e.target)
      if (!hit || hit.el === target.current) return
      if (hit.el.matches('.syscard')) {
        e.preventDefault()
        e.stopPropagation()
      }
      tell(hit.el, hit.lines, hit.tag, [], hit.light)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('dialog[open]') && turn(false)
    document.addEventListener('pointerover', over)
    document.addEventListener('focusin', over)
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('click', click, true)
    document.addEventListener('keydown', esc)
    document.documentElement.classList.add('helping')
    return () => {
      clearTimeout(wait.current)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('focusin', over)
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('click', click, true)
      document.removeEventListener('keydown', esc)
      document.documentElement.classList.remove('helping')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, page, tell])

  useEffect(() => () => clearInterval(seek.current), [])

  if (!page) return null
  let left = shown
  return (
    <div className={`helper${on ? ' is-on' : ''}${hid ? ' is-hid' : ''}${small ? ' is-small' : ''}${above ? ' is-above' : ''}${across ? ' is-across' : ''}`} style={across ? { left: across.left } : undefined} ref={root} data-lenis-prevent>
      {on && !hid && (
        <div className="helper__say" style={across ? { width: across.width } : undefined}>
          <div aria-hidden="true">
            {say.tag && <p className="helper__tag">{say.tag}</p>}
            {say.lines.map((l) => {
              const n = Math.max(0, Math.min(l.text.length, left))
              left -= l.text.length
              return (
                <p key={l.text}>
                  {l.label && <b>{l.label}: </b>}
                  {l.text.slice(0, n)}
                  <span className="helper__ghost">{l.text.slice(n)}</span>
                </p>
              )
            })}
          </div>
          <p className="helper__sr" aria-live="polite">
            {say.tag && `${say.tag.replace(/\.$/, '')}. `}
            {say.lines.map((l) => (l.label ? `${l.label}: ${l.text}` : l.text)).join(' ')}
          </p>
          <div className="helper__btns">
            {say.btns.map((b) => (
              <button key={b.label} type="button" onClick={b.run}>
                {b.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="helper__me">
        {standing && (
          <button type="button" className="helper__bot" tabIndex={-1} aria-hidden="true" onClick={() => (on ? askRef.current() : turn(true))}>
            <img src={outfit === 'base' ? '/helper.webp' : `/helper-${outfit}.webp`} alt="" width={270} height={330} style={live ? { visibility: 'hidden' } : undefined} />
            {!calm && <canvas ref={canvas} />}
          </button>
        )}
        <div className="helper__ctl">
          {hid ? (
            <button type="button" onClick={() => hide(false)}>
              Show helper
            </button>
          ) : (
            <>
              <button type="button" role="switch" aria-checked={on} onClick={() => turn(!on)}>
                <i aria-hidden="true" />
                {on ? 'Help is on' : 'Need help?'}
              </button>
              {(on || !small) && (
                <button type="button" className="helper__hide" onClick={() => hide(true)}>
                  Hide
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
