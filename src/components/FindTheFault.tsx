import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from '@/components/slab'
import { BOOKING_URL } from '@/data/profile'
import { useIsPhone } from '@/hooks/useMediaQuery'

/**
 * FindTheFault - the Notion lane's opener (25 Dec 2026, his ask: "do the same for ... notion").
 * A Notion buyer's fear is a page that looks finished and is quietly wrong. This one has five
 * faults to find. Juniper Studio is MADE UP. The faults come from his own builds and break-mode
 * list (Lane_Notion N3: 10, 12, 14, 15; the part-paid invoice is the Larkspur sample's story).
 * Claude found the menu-link one, and the note says so.
 *
 * The numbers must keep agreeing: Billed shown 350 + 1,200 + 600 + 900 = 3,050 (true 3,400);
 * Received 700 + 800 + 600 + 0 = 2,100.
 */
type Fault = { id: string; title: string; what: string; cost: string; guard: string }

const FAULTS: Fault[] = [
  {
    id: 'average',
    title: 'Kestrel was billed $700, not $350.',
    what: 'The total is set to Average instead of Sum, so two $350 invoices read as one.',
    cost: 'Your month looks $350 smaller than it was.',
    guard: 'After any edit, every money total is read back against its own rows.',
  },
  {
    id: 'paid',
    title: 'It says Paid. $400 never arrived.',
    what: 'Someone picked Paid by hand after a part payment: $1,200 billed, $800 received.',
    cost: 'Nobody chases the $400, because the page says there is nothing to chase.',
    guard: 'What is still owed is worked out from the payments, never typed.',
  },
  {
    id: 'overdue',
    title: 'Overdue says 0. Nolan is overdue.',
    what: 'The filter is backwards. It looks for invoices 0 days late instead of more than 0.',
    cost: '$900 has been late since 2 December, behind a number that looks like good news.',
    guard: 'Every warning view is tested with a row that should trigger it.',
  },
  {
    id: 'nodate',
    title: 'Done, but it will never be reported.',
    what: 'The task has no completed date, so “Shipped this week” skips it.',
    cost: 'The work was finished, and Friday’s report says it was not.',
    guard: 'One small view lists every Done task with no date.',
  },
  {
    id: 'link',
    title: 'This link only works for you.',
    what: 'It points at the editor (app.notion.com), not the public page. Signed out, it never opens.',
    cost: 'A client opens your shared page, clicks the menu and gets stuck.',
    guard: 'Every menu link is clicked in a signed-out browser before the page is shared.',
  },
]

const ROWS = [
  { client: 'Kestrel Foods', sub: '2 invoices, $350 each', billed: '$350', received: '$700', status: 'Paid', bad: { billed: 'average', sub: 'average', received: 'average' } },
  { client: 'Larch & Co', sub: '1 invoice', billed: '$1,200', received: '$800', status: 'Paid', bad: { status: 'paid', received: 'paid', billed: 'paid' } },
  { client: 'Moss Print', sub: '1 invoice', billed: '$600', received: '$600', status: 'Paid', bad: {} },
  { client: 'Nolan Homes', sub: '1 invoice, due 2 Dec', billed: '$900', received: '$0', status: 'Unpaid', bad: { sub: 'overdue', status: 'overdue', received: 'overdue' } },
] as { client: string; sub: string; billed: string; received: string; status: string; bad: Record<string, string> }[]

export default function FindTheFault() {
  const [found, setFound] = useState<string[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [fine, setFine] = useState(false)
  const phone = useIsPhone()
  /** Phones: the answer opens right under the part that was tapped ('side' = from the numbered dots). */
  const [slot, setSlot] = useState('side')
  const fault = FAULTS.find((f) => f.id === open)
  const all = found.length === FAULTS.length

  const tap = (id: string | undefined, from: string) => {
    setSlot(from)
    setFine(!id)
    setOpen(id ?? null)
    if (id) setFound((f) => (f.includes(id) ? f : [...f, id]))
  }
  /** Every spot on the page can be tapped; only some are wrong. */
  const spot = (from: string, text: string, id?: string, cls = '') => (
    <button
      type="button"
      className={`fault__spot ${cls}${id && found.includes(id) ? ' is-found' : ''}${id && open === id ? ' is-open' : ''}`}
      onClick={() => tap(id, from)}
    >
      {text}
    </button>
  )

  const answer = fault ? (
    <>
      <h4>{fault.title}</h4>
      <p>{fault.what}</p>
      <p>
        <strong>What it costs you:</strong> {fault.cost}
      </p>
      <p>
        <strong>How I stop it:</strong> {fault.guard}
      </p>
    </>
  ) : fine ? (
    <p>That one is fine. Keep looking.</p>
  ) : null
  const note = (from: string) =>
    phone && slot === from && answer ? (
      <div className="fault__note" aria-live="polite">
        {answer}
      </div>
    ) : null

  return (
    <div className="fault">
      <h3 className="brk__title">This page looks finished. Five things on it are wrong.</h3>
      <p className="brk__lede">
        Tap what looks off. I have built 4 client workspaces end to end and audited 3 more, and these are the kind of faults I look for.
      </p>

      <div className="fault__stage">
        <div className="fault__page">
          <p className="fault__name">
            <span aria-hidden="true">🌿</span> Juniper Studio HQ
          </p>
          <p className="fault__date">Friday 18 December</p>
          <div className="fault__menu">
            {spot('menu', '🏠 Home')}
            {spot('menu', '💼 Clients')}
            {spot('menu', '📘 How we work · app.notion.com/…', 'link')}
          </div>
          {note('menu')}
          <div className="fault__tiles">
            <div>
              <span>Total billed</span>
              {spot('tiles', '$3,050', 'average', 'fault__big')}
            </div>
            <div>
              <span>Received</span>
              {spot('tiles', '$2,100', undefined, 'fault__big')}
            </div>
            <div>
              <span>Overdue invoices</span>
              {spot('tiles', '0', 'overdue', 'fault__big')}
            </div>
          </div>
          {note('tiles')}
          <table className="fault__table">
            <thead>
              <tr>
                <th scope="col">Client</th>
                <th scope="col">Billed</th>
                <th scope="col">Received</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <Fragment key={r.client}>
                <tr>
                  <td>
                    {spot(r.client, r.client, undefined, 'fault__client')}
                    {spot(r.client, r.sub, r.bad.sub, 'fault__sub')}
                  </td>
                  <td>{spot(r.client, r.billed, r.bad.billed)}</td>
                  <td>{spot(r.client, r.received, r.bad.received)}</td>
                  <td>{spot(r.client, r.status, r.bad.status, r.status === 'Paid' ? 'fault__chip' : 'fault__chip fault__chip--no')}</td>
                </tr>
                {phone && slot === r.client && (fault || fine) && (
                  <tr>
                    <td colSpan={4}>{note(r.client)}</td>
                  </tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
          <div className="fault__tasks">
            <p>Tasks</p>
            <div>
              {spot('tasks', '☑ Send brand kit to Moss')}
              {spot('tasks', 'Done')}
              {spot('tasks', 'Completed 16 Dec')}
            </div>
            <div>
              {spot('tasks', '☑ Launch Larch homepage')}
              {spot('tasks', 'Done', 'nodate')}
              {spot('tasks', 'Completed: empty', 'nodate')}
            </div>
            {note('tasks')}
          </div>
        </div>

        <div className="fault__side">
          <p className="fault__count">
            {found.length} of {FAULTS.length} <span>found</span>
          </p>
          <div className="fault__dots">
            {FAULTS.map((f, i) => (
              <button
                key={f.id}
                type="button"
                className={found.includes(f.id) ? 'is-found' : ''}
                aria-pressed={open === f.id}
                aria-label={found.includes(f.id) ? `Fault ${i + 1}: ${f.title}` : `Fault ${i + 1}, not found yet. Show it`}
                onClick={() => tap(f.id, 'side')}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {(!phone || slot === 'side') && (
            <div className="fault__say" aria-live="polite">
              {answer ?? <p>Start with the money. Do the numbers agree with each other?</p>}
            </div>
          )}
          {!all && (
            <button
              type="button"
              className="fault__all"
              onClick={() => {
                setFound(FAULTS.map((f) => f.id))
                setOpen((o) => o ?? FAULTS[0].id)
                setFine(false)
                setSlot('side')
              }}
            >
              Show me all five
            </button>
          )}
          {all && (
            <a className="fault__book" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
              Want this check on yours? Book a call
              <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      <p className="brk__links fault__links">
        <Link to="/contact?about=notion">
          Tell me what looks off in yours
          <ArrowRight size={13} weight="bold" aria-hidden="true" />
        </Link>
      </p>
      {/* At build time every answer is written out, for readers without JavaScript (scripts/prerender.tsx). */}
      {typeof window === 'undefined' &&
        FAULTS.map((f) => (
          <p key={f.id}>
            {f.title} {f.what} What it costs you: {f.cost} How I stop it: {f.guard}
          </p>
        ))}
      <p className="brk__note">
        A made-up studio. The faults come from my own sample systems, where each one happened or was planted as a test. Claude found
        the menu link one.
      </p>
    </div>
  )
}
