import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from '@/components/slab'
import { BOOKING_PATH } from '@/data/profile'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/**
 * BreakIt - the Automation lane's opener (25 Dec 2026, his "yes"). The buyer picks a failure
 * and sees which steps ran and what reached the owner's phone. A replay of v5's own test runs
 * of 10 and 11 December 2026: every time, name, count and alert comes from the v5 case study
 * (FollowUpKeeperV5Case.tsx). Change it there first. Alert texts are shortened, and the note says so.
 * "The computer is off" is v5's stated limit (Claude flagged it), not a recorded run.
 */
type Node = { icon: keyof typeof ICONS; l1: string; l2?: string }

const ICONS = {
  clock: 'M0-11a11 11 0 1 0 .01 0M0-5V1l5 3',
  sheet: 'M-9-11H9V11H-9ZM-9-3H9M-9 4H9M-1-3V11',
  edit: 'M-9 9l2-7L6-10l5 5L-2 7Z',
  filter: 'M-11-7H11M-7 0H7M-3 7H3',
  ai: 'M0-12l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z',
  mail: 'M-11-8H11V8H-11ZM-11-8L0 2 11-8',
  send: 'M-11 0L11-9 4 10-1 3Z',
  log: 'M-9-11H9V11H-9ZM-4-4H4M-4 1H4M-4 6H1',
  bell: 'M-8 5V-2a8 8 0 0 1 16 0V5l3 3H-11ZM-2 11H2',
  eye: 'M-12 0Q0-13 12 0 0 13-12 0M0-3a3 3 0 1 0 .01 0',
}

const NODES: Node[] = [
  { icon: 'clock', l1: 'Every morning', l2: '10 AM' },
  { icon: 'sheet', l1: 'Read', l2: 'pipeline' },
  { icon: 'edit', l1: 'Days', l2: 'waiting' },
  { icon: 'filter', l1: 'Who’s', l2: 'due?' },
  { icon: 'ai', l1: 'AI drafts', l2: 'follow-up' },
  { icon: 'mail', l1: 'Draft in', l2: 'Gmail' },
  { icon: 'sheet', l1: 'Update', l2: 'lead row' },
  { icon: 'send', l1: 'Morning', l2: 'digest' },
  { icon: 'log', l1: 'Log failed', l2: 'step' },
  { icon: 'bell', l1: 'Alert: step', l2: 'failed' },
  { icon: 'eye', l1: 'Alarm', l2: 'workflow' },
  { icon: 'bell', l1: 'Alert: run', l2: 'stopped' },
]
const WIRES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [5, 8], [8, 9], [1, 10], [10, 11]]

const WIDE: [number, number][] = [[62, 40], [174, 40], [286, 40], [398, 40], [510, 40], [622, 40], [734, 40], [846, 40], [734, 184], [846, 184], [286, 184], [398, 184]]
/** Phone: the run snakes over two rows, the alarm sits above it and the error road below. */
const SMALL: [number, number][] = [[42, 128], [115, 128], [188, 128], [261, 128], [261, 230], [188, 230], [115, 230], [42, 230], [188, 332], [261, 332], [115, 26], [188, 26]]

type Step = { node?: number; wire?: number; state: 'on' | 'err'; wait: number; clock?: string }
type Scene = {
  id: string
  button: string
  clock: string
  when: string
  steps: Step[]
  off?: boolean
  alert?: { bad?: boolean; text: string; at: string }
  title: string
  text: string
}

const run = (upTo: number): Step[] => Array.from({ length: upTo + 1 }, (_, i) => ({ node: i, wire: i ? i - 1 : undefined, state: 'on' as const, wait: 240 }))

const SCENES: Scene[] = [
  {
    id: 'ok',
    button: 'Normal morning',
    clock: '10:01 AM',
    when: '11 December',
    steps: run(7),
    alert: { text: '4 follow-up drafts are waiting in Gmail: Ana Cruz, Ben Reyes, Cara Lim, Dan Santos.', at: '10:01 AM' },
    title: 'Four drafts are ready. Nothing was sent.',
    text: 'It read five leads. Four were due, so Gemini wrote a draft for each. The fifth had already booked, so it was left alone. A person opens Gmail, reads the drafts and clicks Send.',
  },
  {
    id: 'refused',
    button: 'Gmail refuses a draft',
    clock: '3:05 PM',
    when: '10 December, planted break',
    steps: [...run(4), { node: 5, wire: 4, state: 'err', wait: 420 }, { node: 8, wire: 7, state: 'on', wait: 800 }, { node: 9, wire: 8, state: 'on', wait: 380 }],
    alert: { bad: true, text: 'Follow-up keeper: Draft follow-up failed. Logged in Error log, status Open.', at: '3:05 PM' },
    title: 'Four drafts were refused, and four rows were logged.',
    text: 'The bad addresses were planted on purpose. The run took the failure road: each refused draft became a row with its reason and the status Open, and the phone got an alert.',
  },
  {
    id: 'sheet',
    button: 'The lead sheet is gone',
    clock: '6:50:44 PM',
    when: '10 December, planted break',
    steps: [...run(0), { node: 1, wire: 0, state: 'err', wait: 420 }, { node: 10, wire: 9, state: 'on', wait: 900, clock: '6:50:45 PM' }, { node: 11, wire: 10, state: 'on', wait: 380 }],
    alert: { bad: true, text: 'Follow-up keeper STOPPED at: Read pipeline. Reason: Sheet with name Leads-BROKEN not found. It did not finish.', at: '6:50 PM' },
    title: 'The run stopped. One second later, the alarm started.',
    text: 'A run that stops at step two cannot report itself. Claude flagged that gap in my first version. I built a second workflow that only watches the first, then broke the sheet connection to prove it.',
  },
  {
    id: 'off',
    button: 'The computer is off',
    clock: '10:00 AM',
    when: 'nothing runs',
    steps: [],
    off: true,
    title: 'Nobody finds out. This build cannot fix that.',
    text: 'It runs on my own computer, so if that is off, the workflow and its alarm are both off. A client version belongs on a server that stays on, with an outside check that it is alive. Claude flagged this one too.',
  },
]

const wirePath = ([x, y]: [number, number], [X, Y]: [number, number]) =>
  x === X || y === Y ? `M${x} ${y}L${X} ${Y}` : `M${x} ${y}C${x} ${y + 105} ${X - 80} ${Y} ${X} ${Y}`

export default function BreakIt() {
  const phone = useMediaQuery('(max-width: 760px)') // the same width as the styles: a tablet gets the wide drawing
  const [pick, setPick] = useState(2)
  const [round, setRound] = useState(0)
  /** How many steps have played; steps.length + 1 = the phone has its message too. */
  const [done, setDone] = useState(0)
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const scene = SCENES[pick]

  // Plays once when it comes into view, then only when a button is pressed.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const all = scene.steps.length + 1
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDone(all)
      return
    }
    setDone(0)
    if (!seen) return
    let at = 0
    const timers = scene.steps.map((s, i) => window.setTimeout(() => setDone(i + 1), (at += s.wait)))
    timers.push(window.setTimeout(() => setDone(all), at + 450))
    return () => timers.forEach(clearTimeout)
  }, [scene, round, seen])

  const played = scene.steps.slice(0, done)
  const nodeState = (i: number) => played.find((s) => s.node === i)?.state ?? ''
  const wireState = (i: number) => {
    const s = played.find((p) => p.wire === i)
    return s ? (i >= 7 ? 'err' : 'on') : ''
  }
  const clock = [...played].reverse().find((s) => s.clock)?.clock ?? scene.clock
  const at = phone ? SMALL : WIDE
  const half = phone ? 20 : 28

  return (
    <div className="brk">
      <h3 className="brk__title">Pick a failure. See who finds out.</h3>
      <p className="brk__lede">
        My Follow-up Keeper is an AI automation that drafts the follow-ups nobody sent. Break it and watch what reaches the
        owner’s phone.
      </p>
      <div className="brk__pick" role="group" aria-label="Choose what happens">
        {SCENES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="brk__btn"
            aria-pressed={pick === i}
            onClick={() => {
              setSeen(true)
              setPick(i)
              setRound((r) => r + 1)
            }}
          >
            {s.button}
          </button>
        ))}
      </div>

      <div className="brk__stage" ref={box}>
        <div className="brk__canvas">
          <svg
            className={`brk__svg${scene.off ? ' is-off' : ''}`}
            viewBox={phone ? '0 0 303 390' : '0 0 908 266'}
            role="img"
            aria-label="The workflow: every morning at 10 AM it reads the pipeline, counts the days waiting, picks who is due, drafts the follow-up with AI, saves it in Gmail, updates the lead row and sends a morning digest. A failed step is logged and alerts the owner. A separate alarm workflow reports a run that stopped."
          >
            {WIRES.map(([a, b], i) => (
              <path key={i} className={`brk__wire ${wireState(i)}`} d={wirePath(at[a], at[b])} />
            ))}
            {NODES.map((n, i) => (
              <g key={i} className={`brk__node ${nodeState(i)}`} transform={`translate(${at[i][0]} ${at[i][1]})`}>
                <rect x={-half} y={-half} width={half * 2} height={half * 2} rx={phone ? 10 : 14} />
                <path d={ICONS[n.icon]} transform={phone ? 'scale(.8)' : undefined} />
                <text y={half + (phone ? 15 : 22)}>{n.l1}</text>
                <text y={half + (phone ? 28 : 42)}>{n.l2}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="brk__side">
          <p className="brk__clock">
            {clock}
            <span>{scene.when}</span>
          </p>
          <div className="brk__phone">
            <p className="brk__phone-head">Owner’s phone</p>
            <div aria-live="polite">
              {done > scene.steps.length &&
                (scene.alert ? (
                  <p className={`brk__msg${scene.alert.bad ? ' is-bad' : ''}`}>
                    {scene.alert.text}
                    <small>{scene.alert.at}</small>
                  </p>
                ) : (
                  <p className="brk__none">No message. The owner would think there was nothing to follow up today.</p>
                ))}
            </div>
          </div>
        </div>
      </div>

      <div className="brk__out">
        <div className="brk__result">
          {(typeof window === 'undefined' ? SCENES : [scene]).map((s) => (
            <Fragment key={s.id}>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </Fragment>
          ))}
        </div>
        <div>
          <h4>Same question for your workflow</h4>
          <p>If it stopped tonight, who would know, and when?</p>
          <p className="brk__links">
            <Link to="/projects/follow-up-keeper-v5">
              Read how it was built
              <ArrowRight size={13} weight="bold" aria-hidden="true" />
            </Link>
            <Link to="/contact?about=automation">
              Tell me what broke
              <ArrowRight size={13} weight="bold" aria-hidden="true" />
            </Link>
            <Link to={BOOKING_PATH}>
              Book a 30-min call
              <ArrowRight size={13} weight="bold" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </div>
      <p className="brk__note">
        Replay of my test runs on 10 and 11 December 2026. The steps, times and results are from those runs; the alert texts are
        shortened. Sample build with made-up leads, not client work. “The computer is off” shows a known limit, not a recorded
        run.
      </p>
    </div>
  )
}
