import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { POINT, about, projectAt, NOTION_ASK, NOTION_CHOICES, AUTO_ASK, AUTO_CHOICES, CHOICES, HONEST, EA_ASK, EA_CHOICES, PAGES, explain, type Line } from '@/data/helper'
import { useIsPhone, useMediaQuery } from '@/hooks/useMediaQuery'
import { motionReduced, A11Y_EVENT } from '@/lib/a11y'
import { getPerfTier, PERF_TIER_EVENT } from '@/lib/perf'
import type { makeHelper } from '@/lib/helperScene'

/**
 * The helper (Francis's idea, 25 Dec 2026). A layer on top of the site: no page changed to make room for him.
 * - He waits, waves once and never interrupts. "Need help?" turns him on; the same switch turns him off; "Hide" puts him away.
 * - On, from 1340 px up, he gets his own strip on the right: the page moves over, so he covers nothing (Francis, 25 Dec).
 *   Narrower laptops have no room for a strip: there he stands on top and moves out of the way.
 * - After 15 seconds he offers help once per visit, on a laptop, without opening anything (Francis, 25 Dec).
 * - A question stays until it is answered. Pointing does not wipe it.
 * - He stays on case studies and beside the picture popups.
 * - On: he asks what the visitor is looking for, then explains whatever they point at (src/data/helper.ts, fixed lines).
 * - A touch screen has no pointer: the first tap on a card explains it, the second opens it.
 * - Phones and the Contact page start with the small button only, so he never covers a card, the form or the calendar.
 */
type Bot = ReturnType<typeof makeHelper>
type Btn = { label: string; run: () => void }
const KEY = 'helper'
/** He has offered once, or the visitor has already used him: no second offer this visit. */
const ASKED = 'helper-asked'
const ASK_AFTER = 15000
const ASK_FOR = 9000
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
  const project = projectAt(pathname)
  const here = !!PAGES[pathname] || !!project
  /** Each lane has its own clothes. No lane in the address = Executive support. */
  const lane = pathname === '/projects' ? (new URLSearchParams(search).get('lane') ?? 'ea') : (project?.lane ?? '')
  const outfit = lane === 'ea' || lane === 'auto' || lane === 'notion' ? lane : 'base'
  const small = phone || pathname === '/contact' || !!project
  const wide = useMediaQuery('(min-width: 1340px)')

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
  /** A question is up: nothing but an answer replaces it. */
  const asking = useRef(false)
  /** After a guided jump, crossing other cards on the way to his buttons must not change the subject. */
  const guided = useRef(false)
  /** Where the mouse rested when he moved the page. Until it really moves, what slides under it is not a question. */
  const rest = useRef<[number, number] | null>(null)
  const mouse = useRef<[number, number]>([0, 0])

  /** The robot itself is on screen (not only his button). */
  const standing = here && !hid && (on || !small)
  /** His own strip beside the page. */
  const room = on && here && !hid && wide && pathname !== '/contact'
  useEffect(() => {
    document.documentElement.classList.toggle('helper-room', room)
    return () => document.documentElement.classList.remove('helper-room')
  }, [room])

  // A picture popup covers the whole page. The top layer puts him back beside it; his buttons wait until it closes.
  const [popup, setPopup] = useState(false)
  useEffect(() => {
    if (!room) return setPopup(false)
    const see = () => setPopup(!!document.querySelector('dialog[open]'))
    const mo = new MutationObserver(see)
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    see()
    return () => mo.disconnect()
  }, [room])
  useEffect(() => {
    const el = root.current
    if (!popup || !el?.showPopover) return
    el.setAttribute('popover', 'manual')
    el.showPopover()
    return () => {
      if (el.matches(':popover-open')) el.hidePopover()
      el.removeAttribute('popover')
    }
  }, [popup])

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
    el?.setAttribute('data-helped', el.getBoundingClientRect().height < innerHeight * 0.62 && !el.matches('.cs__sec') ? '' : 'big')
    if (!el) {
      setAbove(false)
      setAcross(null)
    }
  }, [])

  // The text types itself out; his mouth moves until it is done.
  const total = say.lines.reduce((n, l) => n + l.text.length, 0)
  const speak = useCallback((lines: Line[], btns: Btn[], tag?: string, light?: [number, number]) => {
    asking.current = false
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
      const hides = !phone && !wide && guide && r.right > W - 230 && r.bottom > H - 320
      const left = (document.querySelector('.shell__panel')?.getBoundingClientRect().left ?? 0) + 14
      setAcross(hides ? { left, width: Math.max(250, Math.min(390, r.left - left - 214)) } : null)
      setAbove(!wide && !hides && cover(W - 406, H - 492) < cover(W - 606, H - 312))
      mode(hides ? 'rest' : 'point')
      // Once he stands on the other side, he looks back at the card.
      if (hides) window.setTimeout(() => look(r.left + r.width / 2, r.top + Math.min(r.height / 2, 220)), 80)
      speak(lines, [...more, { label: 'Ask me again', run: () => askRef.current() }], tag, light)
    },
    [look, mark, mode, speak, phone, wide],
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
    rest.current = [...mouse.current]
    skipPage.current = true
    navigate(page)
    clearInterval(seek.current)
    let tries = 0
    seek.current = window.setInterval(() => {
      const el = document.getElementById(part)
      if (!el && ++tries < 40) return
      clearInterval(seek.current)
      // After the page has finished arriving (it resets its own scroll).
      window.setTimeout(() => {
        el?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
        const hit = el && explain(el)
        if (hit) tell(hit.el, hit.lines)
      }, 450)
    }, 100)
  }

  const askRef = useRef(() => {})
  const ask = (text: string, btns: Btn[]) => {
    mark(null)
    mode('wave')
    speak([{ text }], btns, HONEST)
    clearTimeout(wait.current)
    asking.current = true
  }
  const point: Btn = {
    label: POINT,
    run: () => {
      rest.current = [...mouse.current]
      mode('rest')
      speak([{ text: `Sure! ${phone ? 'Tap any card' : 'Point at anything'}, and I’ll tell you what it is and what Francis did.` }], [
        { label: 'Ask me again', run: () => askRef.current() },
      ])
    },
  }
  const other: Btn = { label: 'Something else', run: () => general() }

  /** A case study or its runbook: what this project is, then the part that shows how it breaks. */
  const introduce = () => {
    if (!project) return
    const t = about(project.title)
    if (!t) return
    mark(null)
    mode('wave')
    const back: Btn = { label: 'Back to all projects', run: () => navigate(`/projects${project.lane === 'ea' ? '' : `?lane=${project.lane}`}`) }
    if (project.guide)
      return speak([{ text: 'This is the guide to run it, step by step.' }], [{ label: 'Back to the case study', run: () => navigate(project.url) }, back, book], t.tag)
    const breaks: Btn = {
      label: 'See how it breaks',
      run: () => {
        const el = document.querySelector('#cs-breaks, #cs-broke, #cs-found') ?? document.getElementById('cs-why')
        if (!el) return
        rest.current = [...mouse.current]
        el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
        const hit = explain(el)
        if (hit) tell(hit.el, hit.lines)
      },
    }
    speak(t.lines, [breaks, back, book], t.tag, t.light)
  }

  askRef.current = () => {
    if (project) return introduce()
    if (lane === 'ea')
      return ask(EA_ASK, [
        ...EA_CHOICES.map((c) => ({
          label: c.label,
          run: () => toCard(c.card, [...(c.then ? [{ label: 'See the matching sample', run: () => toCard(c.then, [book]) }] : []), book]),
        })),
        other,
        point,
      ])
    if (lane === 'notion')
      return ask(NOTION_ASK, [
        ...NOTION_CHOICES.map((c) => ({
          label: c.label,
          run: () =>
            toCard(c.card, [
              { label: 'Open the live system', run: () => document.querySelector<HTMLElement>('.syscard[data-helped]')?.click() },
              book,
            ]),
        })),
        other,
        point,
      ])
    if (lane === 'auto')
      return ask(AUTO_ASK, [
        ...AUTO_CHOICES.map((c) => ({
          label: c.label,
          run: () => toCard(c.card, [{ label: 'See how it breaks', run: () => toPart(c.page, c.part) }, book]),
        })),
        other,
        point,
      ])
    general()
  }

  const general = () =>
    ask(
      'Hi! I’m Francis’s helper. What are you looking for?',
      CHOICES.map((c) => ({
        label: c.label,
        run: () => {
          if (!c.to) return point.run()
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
    )

  // The one offer. It counts only time the visitor is looking, and waits while a popup or a text box is in use.
  const [asks, setAsks] = useState(false)
  const met = useRef(false)
  const done = useCallback(() => {
    met.current = true
    setAsks(false)
    try {
      sessionStorage.setItem(ASKED, '1')
    } catch {
      /* private mode: it holds for this page */
    }
  }, [])
  const seen = useRef(0)
  useEffect(() => {
    if (on || hid) return done()
    try {
      if (sessionStorage.getItem(ASKED)) met.current = true
    } catch {
      /* private mode */
    }
    if (met.current || !here || small) return setAsks(false)
    const t = window.setInterval(() => {
      if (document.hidden || document.querySelector('dialog[open]') || document.activeElement?.matches('input, textarea') || document.documentElement.classList.contains('is-intro')) return
      seen.current += 500
      if (seen.current === ASK_AFTER) {
        setAsks(true)
        mode('wave')
      }
      if (seen.current >= ASK_AFTER + ASK_FOR) {
        clearInterval(t)
        done()
      }
    }, 500)
    return () => clearInterval(t)
  }, [on, hid, here, small, done, mode])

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
    if (!on) return
    if (project) return introduce()
    if (PAGES[pathname]) speak([{ text: PAGES[pathname] }], [{ label: 'Ask me again', run: () => askRef.current() }])
    // Only a change of page counts here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  // Another lane while his question is up: ask that lane's question.
  useEffect(() => {
    if (on && asking.current) askRef.current()
    // Only a change of lane counts here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane])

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
    if (!on || !here) return
    const inside = (n: EventTarget | null) => n instanceof Node && root.current?.contains(n)
    const over = (e: Event) => {
      if (!(e.target instanceof Element) || inside(e.target)) {
        guided.current = false
        return clearTimeout(wait.current)
      }
      if (asking.current || e.target.closest('dialog')) return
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
      if (!(e.target instanceof Element) || inside(e.target) || e.target.closest('dialog')) return
      if (!finger) {
        // A mouse click opens the card, so he talks about that card, also beside its picture.
        const card = e.target.closest('.syscard')
        const hit = card && explain(card)
        clearTimeout(wait.current)
        if (hit) tell(hit.el, hit.lines, hit.tag, [], hit.light)
        return
      }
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
  }, [on, here, tell])

  useEffect(() => () => clearInterval(seek.current), [])

  if (!here) return null
  let left = shown
  return (
    <div className={`helper${on ? ' is-on' : ''}${hid ? ' is-hid' : ''}${small ? ' is-small' : ''}${above ? ' is-above' : ''}${across ? ' is-across' : ''}${room ? ' is-room' : ''}${popup ? ' is-beside' : ''}${asks && !on ? ' is-asking' : ''}`} style={across ? { left: across.left } : undefined} ref={root} data-lenis-prevent>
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
                {on ? 'Help is on' : asks ? (pathname === '/projects' ? 'Want me to explain these projects?' : 'Not sure where to look? I can show you.') : 'Need help?'}
              </button>
              {(on || !small) && (
                <button type="button" className="helper__hide" aria-label="Hide the helper" onClick={() => hide(true)}>
                  {on ? 'Hide' : '×'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
