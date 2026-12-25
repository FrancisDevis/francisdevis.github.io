import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PaperPlaneTilt, CheckCircle, WarningCircle, EnvelopeSimple, ArrowUpRight, CaretDown, CalendarBlank } from '@/components/slab'
import { FAQS } from '@/data/faqs'
import { profile, BOOKING_URL } from '@/data/profile'
import { readLead, submitLead, ENDPOINT, MAX_NAME, MAX_EMAIL, MAX_MESSAGE, type SubmitResult } from '@/lib/contact'

/**
 * ContactGrid - the Contact view as a fixed viewport.
 *
 * One glass sheet, two columns: the questions people ask before they write
 * on the left, on a dark plate (one open at a time, the list scrolls), and
 * the form itself on the right. Sized to the panel, so
 * nothing here scrolls; the message box takes whatever height is left.
 *
 * Submission goes through lib/contact.ts. With VITE_CONTACT_ENDPOINT set at
 * build time (the Make webhook, from a GitHub Actions secret) it POSTs JSON;
 * without it the same call opens the visitor's mail client, and the hint and
 * success copy follow whichever path is live.
 */

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'error'; note: string; fallback?: boolean }
  | { kind: 'sent'; via: SubmitResult['via'] }

/* The plane takes this long to leave the button. The sent state waits for it
   even when the submit itself is instant, so the send is something you see
   happen rather than a panel that blinks. */
const FLIGHT_MS = 650

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const CALENDAR = `${BOOKING_URL}?embed_domain=francisdevis.github.io&embed_type=Inline&hide_event_type_details=1&hide_gdpr_banner=1`

/** /contact?about=automation (or notion, inbox): the link under each lane's test opens the form on the same question. */
const TOPICS: Record<string, { title: string; lede: string; label: string; hint: string }> = {
  automation: {
    title: 'Tell me what broke.',
    lede: 'Three lines are enough. No passwords and no keys, please: I never need them to read a problem.',
    label: 'What should it do, and what does it do instead?',
    hint: 'It should add every form lead to our sheet. Since Monday some are missing and nothing tells us. It runs on Make.',
  },
  notion: {
    title: 'Tell me what looks off.',
    lede: 'Three lines are enough. A page you do not trust, or a number that never matches.',
    label: 'What is your Notion for, and what do you not trust in it?',
    hint: 'It runs our client projects. The invoice total never matches the bank.',
  },
  inbox: {
    title: 'Tell me what fills your morning.',
    lede: 'Three lines are enough: what lands in your inbox, and what only you should decide.',
    label: 'What fills your morning, and what should only you decide?',
    hint: 'About 80 emails a day. I want to see investors and money. Everything else can come to me as a short list.',
  },
}

export default function ContactGrid() {
  const [params, setParams] = useSearchParams()
  /** /contact?book=1 opens on the calendar. The address holds the choice, so the link can be shared. */
  const booking = params.has('book')
  const choose = (book: boolean) =>
    setParams(
      (p) => {
        if (book) p.set('book', '1')
        else p.delete('book')
        return p
      },
      { replace: true, preventScrollReset: true },
    )
  const topic = TOPICS[params.get('about') ?? '']
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  // Bumped on every failed submit so the shake replays even if the same
  // error is already showing.
  const [shake, setShake] = useState(0)
  // One question open at a time so the plate never grows past the form.
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const lead = readLead(new FormData(e.currentTarget))
    if (!lead) {
      setStatus({ kind: 'error', note: 'Add your name, a real email, and a short note.' })
      setShake((n) => n + 1)
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const [result] = await Promise.all([submitLead(lead), wait(FLIGHT_MS)])
      setStatus({ kind: 'sent', via: result.via })
    } catch {
      // Network, CORS or a non-2xx answer: never a dead end. Show the address.
      setStatus({ kind: 'error', note: 'That did not go through. Please email me at', fallback: true })
      setShake((n) => n + 1)
    }
  }

  const busy = status.kind === 'sending'

  return (
    <section className="pgrid cgrid" aria-labelledby="contact-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">FAQs / Contact</span>
        <h1 className="pgrid__title" id="contact-title">
          {booking ? 'Pick a time that suits you.' : (topic?.title ?? 'Tell me what is slowing your week down.')}
        </h1>
        <p className="pgrid__lede">
          {booking
            ? '30 minutes, by video call. The calendar shows your own time zone.'
            : (topic?.lede ?? 'Write a few lines about your business and the tool you are stuck in, or book a 30-minute call straight away.')}
        </p>
      </header>

      <div className="home__glass cgrid__glass">
        {/* Left: the dark plate. What happens after you press send. */}
        <aside className="cgrid__aside" aria-labelledby="contact-faq">
          <div className="cgrid__aside-head">
            <span className="cgrid__eyebrow">FAQs</span>
            <h2 className="cgrid__aside-title" id="contact-faq">
              Quick answers.
              <br />
              <span>Still have one? Write below.</span>
            </h2>
          </div>

          <ul className="cgrid__faqs" role="list">
            {FAQS.map((f, i) => {
              const isOpen = openFaq === i
              return (
                <li key={f.q} className={`cgrid__faq${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="cgrid__faq-q"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`cfaq-${i}`}
                  >
                    <span className="cgrid__step-index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                    <span className="cgrid__faq-text">{f.q}</span>
                    <CaretDown size={14} weight="bold" className="cgrid__faq-caret" aria-hidden="true" />
                  </button>
                  <div className="cgrid__faq-a" id={`cfaq-${i}`} hidden={!isOpen}>
                    <p>{f.a}</p>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="cgrid__direct">
            <button type="button" className="cgrid__book" onClick={() => choose(true)}>
              <CalendarBlank size={16} weight="fill" aria-hidden="true" />
              <span>Book a 30-min call</span>
            </button>
            <a className="cgrid__mail" href={`mailto:${profile.email}`}>
              <EnvelopeSimple size={16} weight="fill" aria-hidden="true" />
              <span>{profile.email}</span>
            </a>
            <ul className="cgrid__socials" role="list">
              {profile.socials.map((s) => (
                <li key={s.label}>
                  <a className="cgrid__social" href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                    <img src={s.iconPath} alt="" loading="lazy" decoding="async" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Right: the form. */}
        <div className="cgrid__panel cgrid__panel--tabs">
          <div className="cgrid__modes" role="group" aria-label="How would you like to start?">
            <button type="button" aria-pressed={!booking} onClick={() => choose(false)}>
              Write to me
            </button>
            <button type="button" aria-pressed={booking} onClick={() => choose(true)}>
              Pick a time
            </button>
          </div>
          {booking ? (
            // Calendly loads only when the visitor asks for the calendar.
            <div className="cgrid__cal">
              <iframe src={CALENDAR} title="Pick a time for a 30-minute call with Francis" />
              <p>
                Calendar not showing?{' '}
                <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                  Open it in a new tab
                </a>
              </p>
            </div>
          ) : status.kind === 'sent' ? (
            <div className="cgrid__done" role="status">
              <span className="cgrid__done-mark" aria-hidden="true">
                <CheckCircle size={30} weight="fill" />
              </span>
              <h2 className="cgrid__done-title">
                {status.via === 'webhook' ? 'Got it.' : 'Your mail app has it.'}
              </h2>
              <p className="cgrid__done-body">
                {status.via === 'webhook'
                  ? 'Thank you. I have your message and will reply within one business day.'
                  : 'The message is laid out and addressed. Press send there and I will reply with a few questions about your setup.'}
              </p>
              <button type="button" className="cgrid__again" onClick={() => setStatus({ kind: 'idle' })}>
                Write another
              </button>
            </div>
          ) : (
            <form className={`cgrid__form${busy ? ' is-sending' : ''}`} onSubmit={onSubmit} noValidate>
              {/* Honeypot. Hidden from people and assistive tech; a script that
                  fills every field trips it and the backend can drop the
                  post. autoComplete off so a browser never fills it either. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="cgrid__trap"
              />
              <div className="cgrid__row">
                <label className="cgrid__field">
                  <span className="cgrid__label">First name</span>
                  <input type="text" name="firstName" autoComplete="given-name" required maxLength={MAX_NAME} placeholder="First name" />
                </label>
                <label className="cgrid__field">
                  <span className="cgrid__label">Last name</span>
                  <input type="text" name="lastName" autoComplete="family-name" required maxLength={MAX_NAME} placeholder="Last name" />
                </label>
              </div>

              <label className="cgrid__field">
                <span className="cgrid__label">Email</span>
                <input type="email" name="email" autoComplete="email" required maxLength={MAX_EMAIL} placeholder="you@yourbusiness.com" />
              </label>

              <label className="cgrid__field cgrid__field--grow">
                <span className="cgrid__label">{topic?.label ?? 'Tell me more about your business'}</span>
                <textarea
                  name="message"
                  required
                  maxLength={MAX_MESSAGE}
                  placeholder={topic?.hint ?? 'What do you need help with? What are you working with today?'}
                />
              </label>

              <div className="cgrid__actions">
                <button
                  key={shake}
                  type="submit"
                  className={`cgrid__submit${busy ? ' is-sending' : ''}${status.kind === 'error' ? ' is-shaking' : ''}`}
                  disabled={busy}
                >
                  <span className="cgrid__submit-plane" aria-hidden="true">
                    <PaperPlaneTilt size={17} weight="fill" />
                  </span>
                  <span className="cgrid__submit-label">{busy ? 'Sending' : 'Send message'}</span>
                  <ArrowUpRight className="cgrid__submit-arrow" size={15} weight="bold" aria-hidden="true" />
                </button>
                {status.kind === 'error' ? (
                  <span className="cgrid__status" role="alert">
                    <WarningCircle size={16} weight="fill" aria-hidden="true" />
                    <span>
                      {status.note}
                      {status.fallback ? (
                        <>
                          {' '}
                          <a href={`mailto:${profile.email}`}>{profile.email}</a> and I will reply within one business day.
                        </>
                      ) : null}
                    </span>
                  </span>
                ) : (
                  <span className="cgrid__hint">
                    {ENDPOINT
                      ? 'Goes straight to me. I reply within one business day.'
                      : 'This opens your email app with the message ready to send.'}
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
