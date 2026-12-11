import { Link } from 'react-router-dom'
import { ArrowLeft } from '@/components/slab'
import usePageTitle from '@/hooks/usePageTitle'

/**
 * The public runbook for the v5 Follow-up Keeper (n8n + Gemini + Gmail + Telegram, 11 Dec 2026).
 * Same layout as InboxSorterV4Runbook.tsx.
 *
 * Every line of text is WORD FOR WORD from the Automation chat's draft
 * (v5/v5-case-study-and-runbook-DRAFT.md, 11 Dec 2026). Change it there first, then here.
 * The break table is shown as one block per break (a five-row, three-column table does not fit a
 * phone); its column headers are the labels. Claude's own words: the eyebrow, the back link and
 * the sidebar label "The Leads tab".
 */

const NEED = [
  'n8n with two published workflows, “v5 - Follow-up keeper (n8n)” and “Alarm - workflow stopped (n8n)”',
  'a Gmail credential',
  'a Google Sheets credential',
  'a Gemini API key',
  'a Telegram bot and your chat ID',
  'a sheet with two tabs, Leads and Error log',
]

const LEADS_TAB = 'Name · Email · Stage (New, Quote sent, Booked, Delivered) · Last contact (yyyy-mm-dd) · Nudges sent · Last nudged.'

const SECTIONS = [
  { id: 'rb-road', n: '01', t: 'The road, node by node' },
  { id: 'rb-alarm', n: '02', t: 'The alarm workflow' },
  { id: 'rb-daily', n: '03', t: 'Daily use' },
  { id: 'rb-test', n: '04', t: 'Testing a change' },
  { id: 'rb-breaks', n: '05', t: 'How it breaks' },
]

const ROAD: [string, string][] = [
  ['Every morning 10 AM:', 'starts the run. It works only when the workflow is published.'],
  ['Read pipeline:', 'reads every row of the Leads tab.'],
  ['Days waiting:', 'counts the days since Last contact.'],
  [
    'Who’s due?:',
    'keeps New after 1 day, Quote sent after 2 days and Delivered after 60 days, each with fewer than 2 nudges. Everyone else is dropped.',
  ],
  [
    'AI drafts follow-up:',
    'Gemini writes a subject and a body under 80 words. The prompt bans discounts and promises. A parser checks that both parts came back.',
  ],
  ['Draft follow-up:', 'saves one Gmail draft per lead. Retries, then takes the Error exit.'],
  [
    'Update lead row:',
    'finds the lead by email, adds 1 to Nudges sent, and sets Last nudged and Last contact to today. Retries, then takes the Error exit.',
  ],
  ['Morning digest:', 'sends one Telegram message with the count and the names.'],
  ['Log failed step:', 'writes the time, the step, the leads in that run and the error to Error log, status Open.'],
  ['Alert me: step failed:', 'sends the Telegram alert for that failure.'],
]

const DAILY = [
  'Read each draft before you click Send. Change the lead’s Stage when things move.',
  '“Follow-up keeper: ... failed” means one step failed. Open the Error log, fix the cause, set the row to Fixed.',
  '“STOPPED at ...” means the whole run stopped. Open n8n, Executions, and read the red step. If it is the Google connection, reconnect it, then run the workflow once by hand.',
  'No message at all can mean nobody is due. If you expected one, open n8n, Executions, and check that today’s run is there.',
]

const TEST = [
  'Use test leads only, and write down what you expect before you run it.',
  'Run it, then read the sheet row and the Gmail draft yourself. Green ticks are not proof.',
  'To test the alarm, let the schedule start the run. n8n does not call the alarm when you click Execute.',
]

const BREAKS: { b: string; d?: string; saw: string; guard: string }[] = [
  {
    b: 'The whole run stops and nobody knows.',
    d: 'The first step fails, so the log and the alert are never reached.',
    saw: 'Planted break on the live schedule: stopped at Read pipeline, 0 drafts, 0 Error log rows. The alarm workflow ran one second later.',
    guard: 'A second workflow with an Error Trigger, connected in v5’s settings. It does not depend on the Google connection.',
  },
  {
    b: 'A draft is refused.',
    saw: 'Planted break (a wrong address): 0 drafts, 4 Error log rows reading “Invalid email address”, 1 alert, lead rows unchanged.',
    guard: 'Retry, then the Error exit. The lead’s row stays as it was, so they are due again the next morning.',
  },
  {
    b: 'Real data is wiped while every step shows green.',
    d: 'The sheet update writes every column it lists, even the empty ones.',
    saw: 'Three lead names went blank in a run with no errors.',
    guard: 'The update lists only the columns it is meant to change. Re-tested: names kept.',
  },
  {
    b: 'The same lead is nudged twice in a day.',
    saw: 'Ran it twice on the same day: the second run found 0 leads due.',
    guard: 'Each nudge resets Last contact and counts toward a limit of 2.',
  },
  {
    b: 'The draft is saved but the sheet update fails.',
    d: 'The lead would be drafted again tomorrow.',
    saw: 'Planted break: 3 drafts made, rows unchanged, 1 Error log row, 1 alert.',
    guard: 'The alert goes out at once. Fix the row before the next 10 AM run.',
  },
]

export default function FollowUpKeeperV5Runbook() {
  usePageTitle('Runbook: Follow-up Keeper (sample) · Francis Rowenn Devis')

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
        <Link to="/projects/follow-up-keeper-v5" className="cs__back">
          <ArrowLeft size={14} weight="bold" aria-hidden="true" />
          Back to the case study
        </Link>
        <span className="pgrid__eyebrow">Runbook · Sample build · n8n · Gemini · Gmail · Google Sheets · Telegram API</span>
        <h1 className="pgrid__title" id="cs-title">
          How to run this system
        </h1>
      </header>

      {/* data-lenis-prevent: this box scrolls by itself (same as Projects). */}
      <div className="home__glass pgrid__glass pgrid__glass--scroll cs__box" data-lenis-prevent>
        <div className="cs__body">
          <aside className="cs__side" aria-label="What you need">
            <dl className="cs__facts">
              <div>
                <dt>You need</dt>
                {NEED.map((a) => (
                  <dd key={a}>{a}</dd>
                ))}
              </div>
              <div>
                <dt>The Leads tab</dt>
                <dd>{LEADS_TAB}</dd>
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
            <section id="rb-road" className="cs__sec">
              <span className="cs__n">01</span>
              <h2>The road, node by node</h2>
              <ol className="cs__list">
                {ROAD.map(([n, d]) => (
                  <li key={n}>
                    <strong>{n}</strong> {d}
                  </li>
                ))}
              </ol>
            </section>

            <section id="rb-alarm" className="cs__sec">
              <span className="cs__n">02</span>
              <h2>The alarm workflow</h2>
              <p>
                <strong>Alarm - workflow stopped (n8n):</strong> Error Trigger, then one Telegram message with the workflow name, the step it stopped at and the reason. It is
                connected in v5 under Settings, Error workflow.
              </p>
            </section>

            <section id="rb-daily" className="cs__sec">
              <span className="cs__n">03</span>
              <h2>Daily use</h2>
              <ul className="cs__list">
                {DAILY.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </section>

            <section id="rb-test" className="cs__sec">
              <span className="cs__n">04</span>
              <h2>Testing a change</h2>
              <ol className="cs__list">
                {TEST.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ol>
            </section>

            <section id="rb-breaks" className="cs__sec">
              <span className="cs__n">05</span>
              <h2>How it breaks, and the guard on each</h2>
              <div className="rb-breaks">
                {BREAKS.map((x) => (
                  <div key={x.b} className="rb-break">
                    <p>
                      <span className="rb-break__k">What breaks</span>
                      <strong>{x.b}</strong>
                      {x.d ? ' ' + x.d : null}
                    </p>
                    <p>
                      <span className="rb-break__k">What I saw</span>
                      {x.saw}
                    </p>
                    <p>
                      <span className="rb-break__k">Guard</span>
                      {x.guard}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </article>
        </div>
      </div>
    </section>
  )
}
