import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarBlank } from '@/components/slab'
import StraightAnswers from '@/components/StraightAnswers'
import ZoomFigure from '@/components/ZoomFigure'
import usePageTitle from '@/hooks/usePageTitle'
import { BOOKING_URL } from '@/data/profile'

/**
 * The founder's inbox: the first REAL client job with a full page (23 Dec 2026).
 *
 * Text from the EA chat's brief of 23 Dec, approved by him. Source: EVA_Evidence_Log
 * section 4, "23 Dec 2026, the inbox job". Change the log first, then this file.
 *
 * What must never be written here: Portfolio_Site_SOP, section 5 rule 15.
 * Claude's own words: the facts sidebar, the caption, the alt text and the Book a call line.
 */

const STATS = [
  { value: 'About 6,000', label: 'emails sorted by hand in four days' },
  { value: '4,879', label: 'filed to Read Later' },
  { value: '0', label: 'left in the inbox on 25 June 2026' },
]

const FACTS = [
  { k: 'Client', v: 'A Sydney nonprofit founder' },
  { k: 'Type', v: 'Real client work, private details removed' },
  { k: 'When', v: 'June to September 2026' },
]
const TOOLS = ['Gmail', 'Google Calendar', 'Calendly', 'Claude']

const SECTIONS = [
  { id: 'cs-mess', n: '01', t: 'The mess' },
  { id: 'cs-how', n: '02', t: 'How I sorted it' },
  { id: 'cs-who', n: '03', t: 'What I decided, what I left to her' },
  { id: 'cs-day', n: '04', t: 'A normal day' },
  { id: 'cs-breaks', n: '05', t: 'What could go wrong' },
  { id: 'cs-result', n: '06', t: 'The result' },
]

const HOW = [
  {
    t: 'Labels before moving anything.',
    d: 'Five of them, agreed with her first: Urgent, Follow-Up, Waiting, Completed and Read Later.',
  },
  { t: 'She set the rules.', d: 'She told me what counts as Urgent. I sorted by sender and subject, by hand.' },
  { t: 'Filters for repeat senders.', d: 'One key team member goes straight to Urgent.' },
]

const WHO = [
  { t: 'Me:', d: 'which label each email belonged in, following her rules.' },
  { t: 'Her:', d: 'what to unsubscribe from, and every reply before it was sent.' },
  { t: 'Claude:', d: 'advice on unclear emails, and grammar and wording on drafts. It never sorted her inbox.' },
]

const BREAKS = [
  { t: 'Something important gets lost.', g: 'nothing deleted, only labelled.' },
  { t: 'An urgent email sits under the noise.', g: 'filters, plus failed payment notices go to Urgent.' },
  { t: 'A reply goes out wrong.', g: 'her voice, and her yes before sending.' },
]

export default function FounderInboxCase() {
  usePageTitle("A founder's inbox, sorted to zero · Francis Rowenn Devis")

  const jump = (id: string) => {
    const el = document.getElementById(id)
    const box = document.querySelector<HTMLElement>('.cs__box')
    if (!el) return
    if (box && box.scrollHeight > box.clientHeight) {
      box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 8, behavior: 'smooth' })
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section className="pgrid cs" aria-labelledby="cs-title">
      <header className="pgrid__head">
        <Link to="/projects?lane=ea" className="cs__back">
          <ArrowLeft size={14} weight="bold" aria-hidden="true" />
          All projects
        </Link>
        <span className="pgrid__eyebrow">Real client work · Inbox management · 2026</span>
        <h1 className="pgrid__title" id="cs-title">
          Late invoices were mixed in with newsletters. I{'\u00a0'}got the inbox to zero.
        </h1>
        <p className="pgrid__lede">
          I sorted a Sydney nonprofit founder’s Gmail by hand, agreed the rules with her first, and ran it from June 2026.
        </p>
        {/* Below 1100 px there is no side bar, so the booking button sits on the first screen (26 Dec 2026). */}
        <a className="cs__book cs__topbook" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
          <CalendarBlank size={16} weight="bold" aria-hidden="true" />
          Book a 30-minute call
        </a>
      </header>

      {/* data-lenis-prevent: this box scrolls by itself (same as Projects). */}
      <div className="home__glass pgrid__glass pgrid__glass--scroll cs__box" data-lenis-prevent>
        <ul className="cs__stats cs__stats--3" role="list">
          {STATS.map((s) => (
            <li key={s.label}>
              <span className="cs__stat-v">{s.value}</span>
              <span className="cs__stat-l">{s.label}</span>
            </li>
          ))}
        </ul>

        <div className="cs__body">
          <aside className="cs__side" aria-label="Project facts">
            <dl className="cs__facts">
              {FACTS.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
              <div>
                <dt>Tools</dt>
                <dd className="cs__chips">
                  {TOOLS.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </dd>
              </div>
            </dl>
            <nav className="cs__toc" aria-label="Sections">
              {SECTIONS.map((s) => (
                <button key={s.id} type="button" onClick={() => jump(s.id)}>
                  <span>{s.n}</span>
                  {s.t}
                </button>
              ))}
            </nav>
          </aside>

          <article className="cs__main">
            <div className="cs__sec cs__sec--pic">
              <ZoomFigure
                src="/case/founder-inbox/inbox-zero.jpg"
                close="/case/founder-inbox/inbox-zero-close.jpg"
                phone="/case/founder-inbox/labels-phone.jpg"
                alt="Gmail on 25 June 2026: the inbox says No new emails. Labels: 1. Urgent 1, 2. Follow-Up 5, 3. Waiting, 4. Completed 2, 5. Info / Read Later 4,879. Two private details are covered with black boxes."
                caption="Her inbox on 25 June 2026. The 4,879 is Gmail’s unread count for Read Later: noise I left unopened on purpose."
              />
            </div>

            <section id="cs-mess" className="cs__sec">
              <span className="cs__n">01</span>
              <h2>The mess</h2>
              <p>
                Her team’s old mailbox was slow and sometimes would not open. I worked out that moving it needed a
                specialist, and told her.
              </p>
              <p>
                While that waited, I took on her Gmail: subscriptions, late invoices, team photos, and dinner and meeting
                invitations in one pile.
              </p>
            </section>

            <section id="cs-how" className="cs__sec">
              <span className="cs__n">02</span>
              <h2>How I sorted it</h2>
              <ol className="cs__list">
                {HOW.map((w) => (
                  <li key={w.t}>
                    <strong>{w.t}</strong> {w.d}
                  </li>
                ))}
              </ol>
            </section>

            <section id="cs-who" className="cs__sec">
              <span className="cs__n">03</span>
              <h2>What I decided, what I left to her</h2>
              <ul className="cs__list">
                {WHO.map((w) => (
                  <li key={w.t}>
                    <strong>{w.t}</strong> {w.d}
                  </li>
                ))}
              </ul>
            </section>

            <section id="cs-day" className="cs__sec">
              <span className="cs__n">04</span>
              <h2>A normal day</h2>
              <p>
                Most urgent first, replies drafted for her yes, then a report: done, in progress, flagged for her.
              </p>
            </section>

            <section id="cs-breaks" className="cs__sec">
              <span className="cs__n">05</span>
              <h2>What could go wrong, and the guard on each</h2>
              <ol className="cs__breaks">
                {BREAKS.map((b, i) => (
                  <li key={b.t}>
                    <p className="cs__break-t">
                      <span>{i + 1}</span>
                      {b.t}
                    </p>
                    <p className="cs__break-g">
                      <strong>Guard:</strong> {b.g}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="cs-result" className="cs__sec">
              <span className="cs__n">06</span>
              <h2>The result</h2>
              <p>
                She stopped chasing late payments, arranging her own appointments and tracking her Calendly bookings. Her
                calendar was coloured the way she described, with her events placed through December 2026.
              </p>
            </section>

            <StraightAnswers />

            <div className="cs__cta">
              <p>Is something important buried in your inbox?</p>
              <a className="cs__book" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                <CalendarBlank size={16} weight="bold" aria-hidden="true" />
                Book a 30-minute call
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
