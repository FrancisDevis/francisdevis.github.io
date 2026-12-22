import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarBlank } from '@/components/slab'
import CaseVideo from '@/components/CaseVideo'
import ZoomFigure from '@/components/ZoomFigure'
import usePageTitle from '@/hooks/usePageTitle'
import { BOOKING_URL } from '@/data/profile'

/**
 * The v5 Follow-up Keeper case study (sample build, n8n + Gemini + Gmail + Telegram, 11 Dec 2026).
 * Same layout as InboxSorterV4Case.tsx; every figure opens full size.
 *
 * Section text, the Proof captions and the honest limits are WORD FOR WORD from the Automation
 * chat's draft (Documents/04_Upskilling/Lead Catcher Screenshot/v5/v5-case-study-and-runbook-DRAFT.md,
 * 11 Dec 2026). Change the draft there first, then this file. Claude's own words: the headline,
 * the eyebrow, the facts sidebar, the runbook link, the alt text and the Book a call line.
 * The runbook is FollowUpKeeperV5Runbook.tsx (/projects/follow-up-keeper-v5/runbook).
 * Captions for run-stopped.jpg and alarm-ran.jpg: the Automation chat's rulings of 11 Dec.
 * Walkthrough video added 22 Dec: public/video/, a 2-minute cut of his 13 Dec recording.
 */

const IMG = '/case/follow-up-keeper-v5/'

const FACTS = [{ k: 'Type', v: 'Sample build, tested on five made-up leads' }]
const TOOLS = ['n8n', 'Gemini', 'Gmail', 'Google Sheets', 'Telegram API']

const SECTIONS = [
  { id: 'cs-does', n: '01', t: 'What This System Does' },
  { id: 'cs-why', n: '02', t: 'Why This Setup Works' },
  { id: 'cs-found', n: '03', t: 'The quiet failure Claude flagged' },
  { id: 'cs-outcome', n: '04', t: 'Outcome' },
  { id: 'cs-proof', n: '05', t: 'Proof' },
  { id: 'cs-limits', n: '06', t: 'Honest limits' },
]

const WHY = [
  { t: 'Nothing reaches a lead without a person.', d: 'The system writes drafts. It never sends.' },
  {
    t: 'The stage sets the rule, and the days decide yes or no.',
    d: 'The rules are fixed in the workflow. The AI only writes the words. It does not choose who gets a message.',
  },
  { t: 'Nobody gets nagged.', d: 'Each draft resets the waiting time, and a lead gets two nudges at most.' },
  {
    t: 'One failed step is logged.',
    d: 'If a draft or a sheet update fails, the reason goes into an Error log tab and a Telegram alert goes out.',
  },
  {
    t: 'A full stop is reported by a second workflow.',
    d: 'If the sheet cannot be read, the main workflow stops and cannot report itself. A separate alarm workflow watches it and sends the message.',
  },
]

const PROOF = [
  {
    f: 'canvas.jpg',
    alt: 'The n8n workflow: Every morning 10 AM, Read pipeline, Days waiting, Who’s due?, AI drafts follow-up with the Gemini model and a subject and body check, Draft follow-up, Update lead row, Morning digest, and from the Error exits Log failed step and Alert me: step failed. Telegram links blacked out',
    c: 'The workflow: schedule, lead sheet, days waiting, due check, Gemini, Gmail draft, sheet update, Telegram digest, and the failure road.',
  },
  {
    f: 'leads-after-run.jpg',
    alt: 'The Leads sheet: Ana Cruz, Ben Reyes, Cara Lim and Dan Santos with Last contact and Last nudged 2026-12-11 and 1 nudge each; Eve Tan, Booked, still 2026-12-02 with 0 nudges',
    c: 'The lead sheet after the 10 AM run on 11 Dec: nudge counted, dates updated, the booked lead untouched.',
  },
  {
    f: 'gmail-drafts.jpg',
    alt: 'Gmail: four drafts at 10:01 AM, to Dan, Cara, Ben and Ana, with subjects Your inquiry with Mesa & Co, Checking in and Following up on your quote',
    c: 'The four drafts waiting in Gmail at 10:01 AM, one per lead that was due.',
  },
  {
    f: 'telegram-digest.jpg',
    alt: 'Telegram message at 10:01 AM: 4 follow-up drafts are waiting in Gmail: Ana Cruz, Ben Reyes, Cara Lim, Dan Santos',
    c: 'The morning message on my phone at 10:01 AM: four drafts, with the names.',
  },
  {
    f: 'error-log.jpg',
    alt: 'The Error log tab: four rows at 2026-12-10 15:05, step Draft follow-up, error Invalid email address, items 0 to 3, status Open',
    c: 'Planted break: four drafts refused by Gmail, four rows in the Error log, status Open.',
  },
  {
    f: 'run-stopped.jpg',
    alt: 'An n8n execution marked Error: the schedule step passed, Read pipeline failed with Problem in node Read pipeline, Sheet with name Leads-BROKEN not found',
    c: 'Planted break, 10 Dec: the scheduled run stopped at step 2. The trigger was still named 8 AM then and set to 6:50 PM for this test. It runs at 10 AM now.',
  },
  {
    f: 'alarm-ran.jpg',
    alt: 'A second n8n execution one second later, marked Succeeded: Error Trigger, then Alert me: workflow stopped',
    c: 'The separate alarm workflow, started by n8n one second later. The label at the top is the version name I gave it when I published.',
  },
  {
    f: 'telegram-alarm.jpg',
    alt: 'Telegram message at 6:50 PM: v5 - Follow-up keeper (n8n) STOPPED at: Read pipeline. Reason: Sheet with name Leads-BROKEN not found. It did not finish. Open n8n, Executions tab.',
    c: 'The alarm as it arrived on my phone at 6:50 PM, with the step and the reason.',
  },
]

const LIMITS = [
  'Sample build, tested on five made-up leads. Not running for a client.',
  'It runs on my own computer. If the computer is off, neither the workflow nor the alarm can run. A client version belongs on a server that stays on, with an outside check that it is alive.',
  'A draft counts as a nudge even if nobody clicks Send.',
  'If only the morning Telegram message fails, the drafts are still in Gmail but no alert goes out.',
  'The messages are general until a client’s own services and tone go in.',
  'For a real client: Gemini’s paid tier or their own key (the free tier may use data to improve Google’s products).',
]

export default function FollowUpKeeperV5Case() {
  usePageTitle('Follow-up Keeper (sample) · Francis Rowenn Devis')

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
        <Link to="/projects?lane=auto" className="cs__back">
          <ArrowLeft size={14} weight="bold" aria-hidden="true" />
          All projects
        </Link>
        <span className="pgrid__eyebrow">Sample build · n8n · Gemini · Gmail · Google Sheets · Telegram API</span>
        <h1 className="pgrid__title" id="cs-title">
          Follow-up Keeper (Sample build)
        </h1>
        <p className="pgrid__lede">
          Finds the leads nobody followed up, drafts each message in Gmail for a person to send, and raises an alarm if the run stops.
        </p>
      </header>

      {/* data-lenis-prevent: this box scrolls by itself (same as Projects). */}
      <div className="home__glass pgrid__glass pgrid__glass--scroll cs__box" data-lenis-prevent>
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
              <div>
                <dt>How to run it</dt>
                <dd>
                  <Link to="/projects/follow-up-keeper-v5/runbook">Read the runbook</Link>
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
            <CaseVideo src="/video/follow-up-keeper-v5.mp4" poster="/video/follow-up-keeper-v5.jpg" captions="/video/follow-up-keeper-v5.vtt" title="Watch it run" length="2 min" />
            <section id="cs-does" className="cs__sec">
              <span className="cs__n">01</span>
              <h2>What This System Does</h2>
              <p>
                At 10 AM, n8n reads a lead sheet and works out how many days each person has been waiting. A new lead is due
                after 1 day. A quote is due after 2 days. A past client is due after 60 days. Booked leads are left alone.
              </p>
              <p>
                Gemini writes one short message for each lead that is due, matched to their stage. Each message is saved as a
                Gmail draft, so a person reads it and clicks Send. The sheet is updated so nobody is nudged twice, and one
                Telegram message says how many drafts are waiting and for whom.
              </p>
            </section>

            <section id="cs-why" className="cs__sec">
              <span className="cs__n">02</span>
              <h2>Why This Setup Works</h2>
              <ul className="cs__list">
                {WHY.map((w) => (
                  <li key={w.t}>
                    <strong>{w.t}</strong> {w.d}
                  </li>
                ))}
              </ul>
            </section>

            <section id="cs-found" className="cs__sec">
              <span className="cs__n">03</span>
              <h2>The quiet failure Claude flagged before shipping</h2>
              <p>
                My first version logged every failed draft and looked finished. Then Claude read the workflow’s settings and
                flagged the first step. If the lead sheet could not be opened, the whole run stopped with no log and no
                alert. At 10 AM the owner would see no message and think “no follow-ups today”.
              </p>
              <p>
                So I added the alarm workflow, then broke the sheet connection on purpose and let the schedule start it. The
                run stopped at 6:50:44 PM. The alarm workflow started one second later and sent the step and the reason:
                “STOPPED at: Read pipeline. Reason: Sheet with name Leads-BROKEN not found.”
              </p>
            </section>

            <section id="cs-outcome" className="cs__sec">
              <span className="cs__n">04</span>
              <h2>Outcome</h2>
              <p>
                The owner stops keeping follow-ups in their head. They open Gmail in the morning, read the drafts, fix a word if
                needed, and click Send. A quote does not go cold because the week got busy, and past clients hear from them
                again after two months. “No message” also stops being a guess: if the system stops, their phone says so.
              </p>
            </section>

            <section id="cs-proof" className="cs__sec">
              <span className="cs__n">05</span>
              <h2>Proof</h2>
              {PROOF.map((p) => (
                <ZoomFigure key={p.f} src={IMG + p.f} alt={p.alt} caption={p.c} />
              ))}
            </section>

            <section id="cs-limits" className="cs__sec">
              <span className="cs__n">06</span>
              <h2>Honest limits</h2>
              <ul className="cs__list">
                {LIMITS.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <div className="cs__cta">
                <p>Want your follow-ups kept like this?</p>
                <a className="cs__book" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                  <CalendarBlank size={16} weight="bold" aria-hidden="true" />
                  Book a 30-minute call
                </a>
              </div>
            </section>
          </article>
        </div>
      </div>
    </section>
  )
}
