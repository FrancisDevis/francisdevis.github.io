import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from '@/components/slab'
import { BOOKING_URL } from '@/data/profile'
import { useIsPhone } from '@/hooks/useMediaQuery'

/**
 * MorningInbox - the Executive support lane's opener (25 Dec 2026, his ask: "do the same for ea lane").
 * An EA buyer's question is judgement: what does he handle, what does he draft, what does he leave to me?
 *
 * The founder and all nine emails are MADE UP and the panel says so. What happens to each one follows
 * his own rules, already public on /projects/founder-inbox or in his interview answers (Lane_EVA E5):
 * nothing deleted, every reply waits for a yes, payments held until checked, card details typed by the
 * owner. Change a rule there first. Never put a real client email in here.
 */
type Pile = 'you' | 'yes' | 'done'
type Mail = { id: string; from: string; subject: string; pile: Pile; did: string; why: string }

const PILES: { id: Pile; name: string; note: string }[] = [
  { id: 'you', name: 'Only you', note: 'Your decision, with my check attached' },
  { id: 'yes', name: 'Drafted for your yes', note: 'Written, waiting, not sent' },
  { id: 'done', name: 'Handled', note: 'Nothing for you to do' },
]

const MAILS: Mail[] = [
  {
    id: 'news',
    from: 'Growth Weekly',
    subject: '5 habits of calm founders',
    pile: 'done',
    did: 'Filed under Read Later.',
    why: 'Nothing gets deleted. If you want it on Sunday, it is there.',
  },
  {
    id: 'bank',
    from: 'Alder Supplies',
    subject: 'Our bank details have changed. Invoice 2207, $4,850',
    pile: 'you',
    did: 'Payment on hold. I compare the new details with their past invoices and show you both.',
    why: 'A changed bank account in an email is a warning sign. I never move money on an email alone.',
  },
  {
    id: 'move',
    from: 'Priya, client',
    subject: 'Can we move Thursday to 10 AM?',
    pile: 'yes',
    did: '10 AM is taken, so the draft offers her two other times that are free.',
    why: 'You see the clash and the fix together. One yes and it goes.',
  },
  {
    id: 'book',
    from: 'Calendly',
    subject: 'New booking: Tuesday, 2 PM',
    pile: 'done',
    did: 'On your calendar, with a buffer after it.',
    why: 'It fits the hours you set, so there is nothing to ask.',
  },
  {
    id: 'twice',
    from: 'Moss Print',
    subject: 'Invoice 118, $640',
    pile: 'yes',
    did: 'Same number and amount as last week’s. The draft asks them if it was sent twice.',
    why: 'Better one question now than paying it twice.',
  },
  {
    id: 'intro',
    from: 'Your investor',
    subject: 'Quick intro to a partner of ours?',
    pile: 'you',
    did: 'Left for you, with who the partner is and two free slots.',
    why: 'Who you meet through an investor is never my call.',
  },
  {
    id: 'pics',
    from: 'Team',
    subject: 'Photos from Friday',
    pile: 'done',
    did: 'Saved in the team folder.',
    why: 'You can find them by name, not by scrolling.',
  },
  {
    id: 'card',
    from: 'Design software',
    subject: 'Your payment failed',
    pile: 'you',
    did: 'Marked Urgent, with the page to fix it ready to open.',
    why: 'You type your own card details. I make sure the notice is not buried.',
  },
  {
    id: 'list',
    from: 'New hire',
    subject: 'Where is the onboarding checklist?',
    pile: 'yes',
    did: 'Found it. The reply with the link is written.',
    why: 'Once you trust the routine ones, you can tell me to send these myself.',
  },
]

/** At build time (scripts/prerender.tsx) every answer is written out, for readers without JavaScript. */
const ALL = typeof window === 'undefined'

export default function MorningInbox() {
  const phone = useIsPhone()
  const [sorted, setSorted] = useState(ALL)
  const [pick, setPick] = useState('bank')
  const stage = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  const mail = MAILS.find((m) => m.id === pick) ?? MAILS[0]

  // Shows the full inbox first, then sorts itself once. After that only the buttons move it.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSorted(true)
      return
    }
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        t = window.setTimeout(() => !touched.current && setSorted(true), 2400)
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [])

  const show = (v: boolean) => {
    touched.current = true
    setSorted(v)
  }
  const detail = (m: Mail) => (
    <>
      <strong>{m.did}</strong> {m.why}
    </>
  )
  const card = (m: Mail) => (
    <li key={m.id}>
      <button
        type="button"
        className={`morn__mail${sorted && pick === m.id ? ' is-open' : ''}`}
        aria-expanded={sorted ? pick === m.id : undefined}
        onClick={() => {
          setPick(m.id)
          show(true)
        }}
      >
        <span className="morn__from">{m.from}</span>
        <span className="morn__subject">{m.subject}</span>
      </button>
      {(ALL || (phone && sorted && pick === m.id)) && <p className="morn__inline">{detail(m)}</p>}
    </li>
  )

  return (
    <div className="morn">
      <h3 className="brk__title">Nine emails before breakfast. Three need you.</h3>
      <p className="brk__lede">
        I did this for real: about 6,000 emails, sorted by hand in four days for a Sydney founder. Tap any email here to see what I
        would do with it, and where I stop.
      </p>
      <div className="brk__pick morn__pick" role="group" aria-label="Before and after">
        <button type="button" className="brk__btn" aria-pressed={!sorted} onClick={() => show(false)}>
          What you wake up to
        </button>
        <button type="button" className="brk__btn" aria-pressed={sorted} onClick={() => show(true)}>
          After I’ve been through it
        </button>
      </div>

      <div className={`morn__stage${sorted ? ' is-sorted' : ''}`} ref={stage}>
        {sorted ? (
          <>
          {PILES.map((p) => (
            <section key={p.id} className={`morn__pile morn__pile--${p.id}`} aria-label={p.name}>
              <h4>
                {p.name} <span>{MAILS.filter((m) => m.pile === p.id).length}</span>
              </h4>
              <p>{p.note}</p>
              <ul role="list">{MAILS.filter((m) => m.pile === p.id).map(card)}</ul>
            </section>
          ))}
          {!phone && (
            <p className="morn__detail" aria-live="polite">
              <span>{mail.from}</span>
              {detail(mail)}
            </p>
          )}
          </>
        ) : (
          <ul className="morn__all" role="list">
            {MAILS.map(card)}
          </ul>
        )}
      </div>

      <p className="brk__links morn__links">
        <Link to="/projects/founder-inbox">
          See the real inbox job
          <ArrowRight size={13} weight="bold" aria-hidden="true" />
        </Link>
        <Link to="/contact?about=inbox">
          Tell me what fills your morning
          <ArrowRight size={13} weight="bold" aria-hidden="true" />
        </Link>
        <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
          Book a 30-min call
          <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
        </a>
      </p>
      <p className="brk__note">
        A made-up founder and made-up emails. The rules are the ones I work by: nothing deleted, no reply sent without a yes, no
        payment moved on an email alone. You set your own on day one.
      </p>
    </div>
  )
}
