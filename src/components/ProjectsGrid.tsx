import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, ArrowRight } from '@/components/slab'
import { systems, type NotionSystem } from '@/data/systems'
import { eaWork, type EaWork } from '@/data/eaWork'
import type { Funnel } from '@/data/funnels'
import { useIsPhone } from '@/hooks/useMediaQuery'
import AutoFlow from './AutoFlow'
import BreakIt from './BreakIt'
import QuietLeadCost from './QuietLeadCost'
import StraightAnswers from '@/components/StraightAnswers'
import FindTheFault from './FindTheFault'
import MorningInbox from './MorningInbox'
import NotionSketch from './NotionSketch'
import { BOOKING_URL } from '@/data/profile'

const FunnelBarrel = lazy(() => import('./FunnelBarrel'))

/** The samples as carousel cards: screenshot in, live page out. */
const BARREL: Funnel[] = systems
  .filter((s) => s.image)
  .map((s) => ({ file: `${s.id}.html`, label: s.title, tag: s.tag ?? 'Notion system', desc: s.catches, thumb: s.image, href: s.url }))

const openLive = (f: Funnel) => {
  if (!f.href) return
  // A path on this site (the case study) opens in place; Notion opens in a new tab.
  if (f.href.startsWith('/')) window.location.assign(f.href)
  else window.open(f.href, '_blank', 'noopener,noreferrer')
}

/**
 * Projects: nine live Notion systems and four tested automations, one card each. Every card opens
 * the live page on notion.site in a new tab: the proof is the system itself,
 * not a picture of it.
 *
 * To change a card, edit src/data/systems.ts. Nothing here needs touching.
 */
function SystemCard({ s }: { s: NotionSystem }) {
  const inner = (
    <>
      {s.image && (
        <span className="syscard__shot">
          <img src={s.image} alt="" loading="lazy" decoding="async" />
        </span>
      )}
      <span className="syscard__kind">{s.kind}</span>
      <span className="syscard__title">{s.title}</span>
      <span className="syscard__catches">{s.catches}</span>
      <span className="syscard__go">
        {s.cta ?? 'Open the live system'}
        {s.url.startsWith('/') ? (
          <ArrowRight size={13} weight="bold" aria-hidden="true" />
        ) : (
          <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
        )}
      </span>
    </>
  )
  const style = { ['--tint' as string]: s.tint }
  return (
    <li>
      {s.url.startsWith('/') ? (
        <Link className="syscard" to={s.url} style={style}>
          {inner}
        </Link>
      ) : (
        <a className="syscard" href={s.url} target="_blank" rel="noopener noreferrer" style={style}>
          {inner}
        </a>
      )}
    </li>
  )
}

/** Phones only: the cards sit a few screens down, under the lane's opener, so this jumps to them. */
function LaneJump({ to, children }: { to: string; children: ReactNode }) {
  return (
    <button type="button" className="autojump" onClick={() => document.getElementById(to)?.scrollIntoView({ block: 'start' })}>
      {children}
      <ArrowRight size={13} weight="bold" aria-hidden="true" />
    </button>
  )
}

/** Executive support in two groups: real client work first, then the labelled sample builds. */
const EA_GROUPS = [
  {
    heading: 'Delivered for a real client',
    note: 'Sydney nonprofit founder, June to September 2026. Real screenshots, names and private details removed.',
    list: eaWork.filter((w) => !w.kind.startsWith('Sample')),
  },
  {
    heading: 'Sample builds you can open',
    note: "Fictional clients, real working systems, each tested with planted mistakes and fixed to zero. The website audit is the exception: a real business's public site, read only, and the business did not ask for it.",
    list: eaWork.filter((w) => w.kind.startsWith('Sample')),
  },
]

/** Notion lane, real client work. Numbers from the Evidence Log, section 4. No client name, no screenshots (NDA). */
const NOTION_PROOF = [
  { n: '4', label: 'Client workspaces built end to end' },
  { n: '3', label: 'More audited' },
  { n: '18', label: 'Policies made with Notion AI, localised and checked by me' },
  { n: '81', label: 'Pages audited before handover' },
  { n: '5', label: 'Days early on the master template' },
]

/** Automation lane. v2 to v5 case studies; the n8n count is the 10 Dec 2026 GitHub check (Lane_Automation). */
const AUTO_PROOF = [
  { n: '4', label: 'Builds, each one broken on purpose to see what happens' },
  { n: '1 sec', label: 'From a stopped run to its alarm starting' },
  { n: '18 of 2,061', label: 'Public n8n workflows with a step that reports a stopped run (GitHub, December 2026)' },
  { n: '1', label: 'Running live on this site’s contact form since November' },
]

const notion = systems.filter((s) => (s.tag ?? 'Notion system') === 'Notion system')
const automation = systems.filter((s) => s.tag === 'Automation')

type LaneId = 'ea' | 'notion' | 'auto'
const LANES: { id: LaneId; label: string }[] = [
  { id: 'ea', label: 'Executive support' },
  { id: 'notion', label: 'Notion systems' },
  { id: 'auto', label: 'AI automation' },
]

/**
 * Projects, in three lanes: executive support (real client work, redacted),
 * the nine live Notion systems, and automation. Notion and automation cards
 * open the live page; an executive support card opens its full image here,
 * because the client's systems are private.
 *
 * To change a card, edit src/data/systems.ts or src/data/eaWork.ts.
 */
export default function ProjectsGrid() {
  const phone = useIsPhone()
  // Phones: a long list opens with its first four cards (22 Dec 2026: the lane was ten screens tall).
  const [full, setFull] = useState<string[]>([])
  const short = (key: string, n: number) => phone && n > 6 && !full.includes(key)
  const dlg = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<EaWork | null>(null)
  const box = useRef<HTMLDivElement>(null)
  /**
   * 5 Dec 2026 (his ask): one lane at a time, picked from a tab bar pinned at the top of the
   * Projects box, so a buyer sees only what they came for. The active tab is filled (the "you
   * are here" marker) and glows once when the page opens, then stays still. The lane lives in
   * the address (/projects?lane=ea|notion|auto), so the Home buttons and application links
   * open straight on it. No lane in the address = Executive support (real client work first).
   */
  const [params, setParams] = useSearchParams()
  const fromUrl = params.get('lane')
  const active: LaneId = fromUrl === 'notion' || fromUrl === 'auto' ? fromUrl : 'ea'
  const pick = (id: LaneId) => {
    setParams(id === 'ea' ? {} : { lane: id }, { replace: true })
    const b = box.current
    if (b) b.scrollTo({ top: 0 })
    else window.scrollTo({ top: 0 })
  }
  useEffect(() => {
    // A buyer arriving on a lane starts at the top of it.
    box.current?.scrollTo({ top: 0 })
  }, [active])
  const counts: Record<LaneId, number> = { ea: eaWork.length, notion: notion.length, auto: automation.length }
  const next = LANES[(LANES.findIndex((l) => l.id === active) + 1) % LANES.length]
  const show = (w: EaWork) => {
    setOpen(w)
    dlg.current?.showModal()
  }
  return (
    <section className="pgrid" aria-labelledby="projects-title">
      <header className="pgrid__head">
        <span className="pgrid__eyebrow">Projects</span>
        <h1 className="pgrid__title" id="projects-title">
          {active === 'auto' ? 'Your automation says it worked. Did\u00a0it?' : 'Client work and live systems. Open any of them.'}
        </h1>
        <p className="pgrid__lede">
          {active === 'auto'
            ? 'I repair automations in Make and n8n: I find what fails quietly, fix it, and add an alert so you hear about it next time. The builds below are samples, each one broken on purpose to test it.'
            : 'Real client work comes first. Samples are marked as samples, and each one comes with a guide to run it and a list of how it breaks.'}
        </p>
      </header>

      {/* data-lenis-prevent: this box scrolls by itself; without it the page's smooth-scroll swallows the wheel. */}
      <div className="home__glass pgrid__glass pgrid__glass--scroll" ref={box} data-lenis-prevent>
        <nav className="lanetabs" aria-label="Choose a section">
          {LANES.map((l) => (
            <button
              key={l.id}
              type="button"
              className={`lanetab${active === l.id ? ' is-active' : ''}`}
              aria-current={active === l.id ? 'page' : undefined}
              onClick={() => pick(l.id)}
            >
              {l.label}
              <span className="lanetab__n">{counts[l.id]}</span>
            </button>
          ))}
        </nav>

        {active === 'ea' && (
        <div className="ealane">
        <h2 className="lane__title" id="lane-ea">Executive support</h2>
        <LaneJump to="ea-real">Real work</LaneJump>
        <MorningInbox />
        {EA_GROUPS.map(({ heading, note, list }, g) => (
          <div key={heading}>
            <h3 className="lane__group" id={g === 0 ? 'ea-real' : undefined}>{heading}</h3>
            <p className="sysnote">{note}</p>
            <ul className="sysgrid" role="list">
              {(short(heading, list.length) ? list.slice(0, 4) : list).map((w) => {
                const inner = (
                  <>
                    <span className="syscard__shot eacard__shot">
                      <img src={w.thumb} alt="" loading="lazy" decoding="async" />
                    </span>
                    <span className="syscard__kind">
                      {w.kind}
                      {w.tools && ` · ${w.tools}`}
                    </span>
                    <span className="syscard__title">{w.title}</span>
                    <span className="syscard__catches">{w.caption}</span>
                    <span className="syscard__go">
                      {w.url ? 'Read the case study' : 'View the full image'}
                      {w.url && <ArrowRight size={13} weight="bold" aria-hidden="true" />}
                    </span>
                  </>
                )
                return (
                  <li key={w.id} className={w.id === '01' ? 'sysgrid__lead' : undefined}>
                    {w.url ? (
                      <Link className="syscard eacard" to={w.url}>
                        {inner}
                      </Link>
                    ) : (
                      <button type="button" className="syscard eacard" onClick={() => show(w)}>
                        {inner}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
            {short(heading, list.length) && (
              <button type="button" className="showall" onClick={() => setFull((f) => [...f, heading])}>
                Show all {list.length}
              </button>
            )}
          </div>
        ))}
        </div>
        )}

        {active === 'notion' && (
        <div className="nlane">
        <h2 className="lane__title" id="lane-notion">Notion systems</h2>
        <LaneJump to="notion-systems">See all {notion.length} systems</LaneJump>
        <FindTheFault />
        <div className="nproof">
          <h3 className="lane__group">Delivered for a real client</h3>
          <p className="sysnote">
            Australian consultancy, June to August 2026, through the agency that placed me. Their workspaces stay private, so
            the numbers stand in for screenshots.
          </p>
          <ul className="nproof__tiles" role="list">
            {NOTION_PROOF.map((t) => (
              <li key={t.label} className="nproof__tile">
                <span className="nproof__n">{t.n}</span>
                <span className="nproof__label">{t.label}</span>
              </li>
            ))}
          </ul>
          <Link className="nproof__link" to="/testimonials">
            Read what their team said
            <ArrowRight size={13} weight="bold" aria-hidden="true" />
          </Link>
        </div>
        <h3 className="lane__group" id="notion-systems">Sample systems you can open</h3>
        <p className="sysnote">
          Demonstration systems I built from an empty page. The businesses and all the data are invented, so you can
          click anything.
        </p>
        <NotionSketch />
        <ul className="sysgrid" role="list">
          {(short('notion', notion.length) ? notion.slice(0, 4) : notion).map((s) => (
            <SystemCard key={s.id} s={s} />
          ))}
        </ul>
        {short('notion', notion.length) && (
          <button type="button" className="showall" onClick={() => setFull((f) => [...f, 'notion'])}>
            Show all {notion.length}
          </button>
        )}
        {!phone && BARREL.length > 0 && (
          <>
            <p className="sysnote">Every build in one view. Drag to spin, click a page to open it.</p>
            <div className="sysbarrel">
              <Suspense fallback={<div className="funnels__barrel-skeleton" aria-hidden="true" />}>
                <FunnelBarrel funnels={BARREL} onOpen={openLive} />
              </Suspense>
            </div>
          </>
        )}
        </div>
        )}

        {active === 'auto' && (
        <div className="autolane">
        <h2 className="lane__title" id="lane-auto">AI automation</h2>
        <LaneJump to="auto-builds">See all {automation.length} builds</LaneJump>
        <BreakIt />
        <h3 className="lane__group" id="auto-builds">Four builds you can open</h3>
        <p className="sysnote">Sample builds, labelled as samples. Every screenshot in them comes from a real run.</p>
        {/* 11 Dec 2026: newest build first (v5, then v4), the live contact-form panel after the cards. */}
        <ul className="sysgrid sysgrid--two" role="list">
          {automation.map((s) => (
            <SystemCard key={s.id} s={s} />
          ))}
        </ul>
        <ul className="nproof__tiles autoproof" role="list">
          {AUTO_PROOF.map((t) => (
            <li key={t.label} className="nproof__tile">
              <span className="nproof__n">{t.n}</span>
              <span className="nproof__label">{t.label}</span>
            </li>
          ))}
        </ul>
        <AutoFlow />
        <QuietLeadCost />
        </div>
        )}

        <StraightAnswers book />

        <button type="button" className="lanenext" onClick={() => pick(next.id)}>
          Next: {next.label}
          <ArrowRight size={14} weight="bold" aria-hidden="true" />
        </button>
      </div>

      {/* data-lenis-prevent: without it the smooth scroll swallows the wheel and a tall image cannot be scrolled (S11). */}
      <dialog ref={dlg} className="eadlg" data-lenis-prevent onClose={() => setOpen(null)} onClick={(e) => e.target === dlg.current && dlg.current?.close()}>
        {open && (
          <figure className="eadlg__fig">
            <img src={open.image ?? open.thumb} alt={open.title} />
            <figcaption>
              <strong>{open.title}</strong>
              <span>{open.caption}</span>
            </figcaption>
          </figure>
        )}
        <div className="eadlg__foot">
          <p className="eadlg__ask">Want this done in your business?</p>
          <a className="eadlg__book" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
            Book a 30-min call
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
          </a>
          <button type="button" className="eadlg__close" onClick={() => dlg.current?.close()} aria-label="Close">
            Close
          </button>
        </div>
      </dialog>
    </section>
  )
}
