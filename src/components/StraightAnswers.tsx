import { Link } from 'react-router-dom'
import { CalendarBlank } from '@/components/slab'
import { BOOKING_PATH } from '@/data/profile'

/**
 * Straight answers (26 Dec 2026): what an employer doubts, answered before the call.
 * Shown at the end of the founder's inbox page and at the end of each Projects lane. One list, so the
 * words can never differ between pages.
 *
 * He read and approved these four answers word for word (26 Dec). Change one only with his yes, and
 * keep the months and dates the same as his resume and profiles.
 */
const ANSWERS = [
  {
    q: 'How long have you done this?',
    a: 'About 9 months of hands-on remote work since March 2026, with two clients at once from June to September.',
  },
  {
    q: 'Can you work US hours?',
    a: 'Yes, nights included. I have not worked nights for a client yet, but I have worked graveyard shifts before.',
  },
  {
    q: 'Will you talk to my clients?',
    a: 'By email and chat, yes. Light follow-up calls too: I have practised them, but not made them for a client yet.',
  },
  {
    q: 'Do you use AI, and who checks it?',
    a: 'I use Claude, and I check names, dates and amounts against the original. One of my builds said Succeeded when its alert had failed, so I read the result, not the green tick.',
  },
]

/** `book` adds the booking button: the lanes need it, the inbox page has its own right under the box. */
export default function StraightAnswers({ book = false }: { book?: boolean }) {
  return (
    <section className="sans" aria-labelledby="sans-title">
      <h2 className="sans__title" id="sans-title">
        Straight answers
      </h2>
      <p className="sans__sub">Four things worth knowing before you book.</p>
      <dl className="sans__grid">
        {ANSWERS.map((x) => (
          <div key={x.q} className="sans__item">
            <dt>{x.q}</dt>
            <dd>{x.a}</dd>
          </div>
        ))}
      </dl>
      {book && (
        <Link className="cs__book sans__book" to={BOOKING_PATH}>
          <CalendarBlank size={16} weight="bold" aria-hidden="true" />
          Book a 30-minute call
        </Link>
      )}
    </section>
  )
}
