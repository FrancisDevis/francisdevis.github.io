import { eaWork } from './eaWork'
import { systems } from './systems'

/**
 * What the helper says (25 Dec 2026). Fixed lines only, no live AI: he can never say something Francis has not approved.
 * Rules: every fact comes from the card, its case study or the lane files. "What Francis did" must be something he can
 * explain on a call. Where Claude spotted it first, the line says so. Real work and samples stay apart (the card's label does it).
 * A new card needs a line here, keyed by its exact title.
 */
export const CARDS: Record<string, [does: string, did: string]> = {
  // Executive support, real client work
  'About 6,000 emails, sorted by hand in four days': ['Makes what needs action stand out in a founder’s inbox.', 'Sorted it all by hand. Nothing was deleted.'],
  'Found what may have stalled a payment since May': ['Shows why a project payment may have been stuck.', 'Found a request in an old mailbox that was written but never sent.'],
  'Flagged an invoice that did not match the trip': ['Checks an invoice against the trip before anything is merged.', 'Claude flagged it first. Francis asked the founder before merging.'],
  'Every commitment on one calendar, in layers': ['Puts every commitment in one view, grouped by colour.', 'Rebuilt it from the founder’s written brief, with rest and buffers blocked.'],
  'End of day, every day, filed by month': ['Tells the founder what is done, in progress and waiting for her.', 'Wrote the report at the end of the day and filed it by month.'],
  'Thirteen folders, one place to look': ['Made so a new hire can find files without asking.', 'Named each folder for what someone goes looking for.'],
  'Hiring support, job post to shortlist': ['Takes a hire from job post to shortlist.', 'Had AI draft the job post, then made the shortlist and the interview questions.'],
  'Six tools priced before anything was bought': ['Compares normal and nonprofit prices before any money is spent.', 'Priced six tools and confirmed a 25% discount with 1Password.'],
  'One CSV import, a board per owner': ['Shows each person their own tasks, from one shared list.', 'Used Claude to prepare the list, imported it once, then made a board for each owner.'],
  'First email campaign: 193 sent, 97.9% delivered, 28.6% opened': ['Shows how a first email campaign really did.', 'Sent it and read the report: 193 recipients, 97.9% delivered, 28.6% opened.'],
  // Executive support, samples
  "A founder's week that checks itself": ['Checks a founder’s calendar against six rules.', 'Built the calendar and the check. It took 7 broken rules down to 0.'],
  'Every subscription on one sheet, every renewal decided': ['Puts every subscription and renewal on one sheet.', 'Built it. It caught a tool paid twice and six unused seats.'],
  'Multi-company expense tracker (sample build)': ['Checks each month’s receipts against the bank statement.', 'Built and tested it. It caught a $412.30 receipt logged twice.'],
  'Retreat Itinerary & Run of Show': ['Plans a 4-day retreat for 8 guests, hour by hour.', 'Built the plan and a check. It found 6 problems, and he fixed them to 0.'],
  'Travel booking check': ['Checks fares against a CEO’s travel rules before approval.', 'Planted 5 booking mistakes to test it, then fixed them to 0. Nothing was booked.'],
  'Meeting to Action Tracker': ['Gives every meeting promise an owner and a due date.', 'Built a sheet that writes the chase list every morning. A person sends the messages.'],
  'Recruitment Tracker': ['Follows every candidate from application to offer.', 'Planted 7 hiring mistakes to test it. The tracker caught them.'],
  'Sales Pipeline & Commission Tracker': ['Follows each deal, and pays commission only after the client pays.', 'Planted 7 mistakes to test it. The tracker caught them.'],
  'Website QA Audit': ['Lists what a customer would trip over on a real bookshop’s website.', 'Did it as a sample. The shop did not ask for it and has not seen it.'],
  // Notion, samples
  'Qualified leads go quiet, and nobody notices until the quarter closes': ['Shows which good leads nobody has contacted in a week.', 'Built it so each quiet lead shows its days waiting and its value.'],
  'The invoice said Paid. $400 of it never arrived.': ['Shows what was billed, what came in and who still owes.', 'Built it so the balance comes from recorded payments, not from the word Paid.'],
  'Northbeam Creative Operations HQ': ['Shows a creative studio’s clients, projects, tasks, invoices and meetings on one screen.', 'Linked five databases and built views that flag late invoices and tasks with no owner.'],
  'The induction was complete. Two of its steps pointed at nothing.': ['Flags induction steps with no guide linked.', 'Built the view that catches steps pointing at nothing.'],
  'The board looked full. Two requests had never reached a team.': ['Shows requests that went to the wrong team, or to no team.', 'Gave each request type its own team, so a request sent elsewhere, or nowhere, gets flagged.'],
  'Her calendar was full. Two clients were booked past what they had paid for.': ['Shows which clients are booked past the sessions they paid for.', 'Built it to add sessions used to sessions booked, then compare that with the package.'],
  'One database underneath, a separate view for every owner': ['Gives each person their own task list, most overdue first.', 'Built it as one database, so nothing is updated twice.'],
  'Every job is tied to the machine it was done on': ['Shows when each machine is next due for service.', 'Built it to count only finished jobs, so a booked job never looks done.'],
  'A piece sitting with the client is not a piece in progress': ['Separates work waiting on the client from work in progress.', 'Built the view that shows pieces stuck with a client for a week or more.'],
  // AI automation, samples
  'The run stopped. One second later, the alarm started.': ['Checks a lead list on a daily schedule and drafts the follow-ups. A person sends them.', 'Built it. Claude flagged that it could stop silently, so Francis built an alarm, then broke the workflow on purpose to prove it.'],
  'n8n said Succeeded. The phone alert had failed.': ['Sorts emails sent to a test inbox and pings a phone for the ones marked “Needs you”.', 'Built it, then broke the phone alert on purpose. The run still said Succeeded, but the backup log and email caught it.'],
  'When the AI failed, the lead was still saved.': ['Sorts new leads with AI, and keeps the lead when the AI step fails.', 'Built it. In an early test the AI hung and nothing was saved. He added a backup path, broke the AI on purpose, and the lead was saved with an alert.'],
  'Make said Success. A lead was missing. The alert is how I knew.': ['Catches new leads, and emails Francis when a check, save or draft fails.' /* never "any failure": a failed ping is only logged */, 'Built it. It runs on this site’s contact form.'],
}

const SERVICES: Record<string, string> = {
  'Notion system builds': 'Client hubs, CRMs and finance trackers. You can open nine samples on the Projects page.',
  'SOP libraries and onboarding': 'Guides that a new hire can follow on day one.',
  'Workspace audits': 'He looks for dead links, wrong totals and missing steps before anyone relies on them.',
  'Inbox and calendar': 'The proof is on the Projects page: about 6,000 emails, sorted by hand in four days.',
  'Documentation and handover': 'You get the system, the guide, and a list of the ways it can break.',
  'Automation repair': 'He looks for the runs that say Success when something failed.',
}

/** The parts of a case study page, by their id. */
export const PARTS: Record<string, string> = {
  'cs-does': 'What it does, in plain words.',
  'cs-why': 'Why he built it this way.',
  'cs-outcome': 'What changes for the owner.',
  'cs-run': 'How to run it, step by step.',
  'cs-breaks': 'What can go wrong, and the guard on each.',
  'cs-broke': 'How it broke while he built it, and the fix for each.',
  'cs-found': 'The quiet failure Claude flagged, and the alarm Francis built for it.',
  'cs-proof': 'Screenshots, so you can check it yourself.',
  'cs-limits': 'What it can’t do. He writes the limits down on purpose.',
  'cs-try': 'You can try it. A message on the contact page goes through this system.',
  'cs-mess': 'What the inbox looked like before.',
  'cs-how': 'How he sorted it, step by step.',
  'cs-who': 'What he decided, and what he left to the founder.',
  'cs-day': 'What a normal day looked like.',
  'cs-result': 'What was different at the end.',
}

type Say = string | ((el: Element) => string | undefined)
const text = (el: Element, sel: string) => el.querySelector(sel)?.textContent?.trim() ?? ''
const byHref = (m: Record<string, string>) => (el: Element) => m[el.getAttribute('href') ?? '']

/** One line per place on the site. The first match, from the pointer outwards, wins. Nothing on the pages had to change. */
export const PLACES: [selector: string, say: Say][] = [
  ['.rail__link', byHref({
    '/': 'The front page. Start here if you are new.',
    '/projects': 'The work itself. Real client jobs first, then samples marked as samples.',
    '/services': 'Six things Francis can take off your plate.',
    '/testimonials': 'Three people, in their own words.',
    '/about': 'Who you would be working with, and his hours.',
    '/contact': 'Quick answers, a form, and his calendar.',
  })],
  ['.rail__book, .cgrid__book', 'This opens his calendar. A call is 30 minutes.'],
  ['.home__lane', byHref({
    '/projects?lane=ea': 'Inbox, calendar and follow-ups. It opens with nine emails you can try.',
    '/projects?lane=notion': 'Notion pages that tell the truth. It opens with a page that has five things wrong.',
    '/projects?lane=auto': 'Automations that quietly stop. You can break one and see who finds out.',
  })],
  ['.hproofs__item', 'A real number. Click it and you land on the proof.'],
  ['.bento__card--projects', 'Real client work and samples. Each one opens on the problem it catches.'],
  ['.bento__card--about', 'Who Francis is, and what he is like to work with.'],
  ['.bento__card--ai', 'The tools behind the work. Click to see what he built with them.'],
  ['.bento__card--creds', 'His Google project management certificate.'],
  ['.bento__card--services', 'Six things he can take off your plate.'],
  ['.bento__card--quotes', 'What three people wrote about working with him.'],
  ['.lanetab', (el) =>
    el.textContent?.startsWith('Exec')
      ? 'Inbox, calendar and day to day work for a founder.'
      : el.textContent?.startsWith('Notion')
        ? 'Notion systems. The nine samples open live, so click anything.'
        : 'Four automations, each one broken on purpose to see what happens.'],
  ['.morn', 'A made-up inbox to try. Tap an email to see what Francis would do, and where he stops.'],
  ['.fault', 'This page looks finished. Tap what you think is wrong. There are five things.'],
  ['.brk', 'Pick a failure and watch who finds out. It replays his own test runs.'],
  ['.qcost', 'Type your own numbers to see what quiet leads could cost you.'],
  ['.aflow', 'The lead catcher that runs on this site’s contact form.'],
  ['.sgrid__stage', 'How a job runs: look first, build one part, then hand it over.'],
  ['.sgrid__service', (el) => SERVICES[text(el, '.bento__title')]],
  ['.tquote', 'Their own words. Two of the three are public on LinkedIn.'],
  ['.tgrid__pick', 'Pick a name to read what they wrote.'],
  ['.tgrid__client', 'Where the work came from. Client names stay private.'],
  ['.agrid__cap', 'What he does most, with the tools he uses for it.'],
  ['.agrid__cell', 'His certificate, his hours and his LinkedIn recommendations.'],
  ['.agrid__portrait', 'That is Francis. The real one.'],
  ['.sans', 'Four things people wonder about before they book, answered plainly.'],
  // Case study pages
  ['.cs__sec', (el) => PARTS[el.id]],
]

export const PAGES: Record<string, string> = {
  '/': 'This is the front page. What are you looking for?',
  '/projects': 'This is the work. Point at any card and I’ll explain it.',
  '/services': 'These are the things Francis can take off your plate. Point at one.',
  '/testimonials': 'This is what people wrote about working with him.',
  '/about': 'This is Francis. Point at anything to know more.',
  '/contact': 'Last stop. Write to him, or pick a time on his calendar.',
}

/** Leaves the question and lets the visitor point at things. A question stays up until it is answered (Francis, 25 Dec). */
export const POINT = 'I’ll just point at things'

export const CHOICES: { label: string; to?: string; find?: string }[] = [
  { label: 'My inbox is out of control', to: '/projects?lane=ea', find: '.morn' },
  { label: 'My Notion is a mess', to: '/projects?lane=notion', find: '.fault' },
  { label: 'An automation quietly breaks', to: '/projects?lane=auto', find: '.brk' },
  { label: 'I want to talk to Francis', to: '/contact?book=1' },
  { label: POINT },
]

/** The small line above each explanation, so nobody takes a sample for client work (EA chat, 25 Dec). Read off the card itself. */
const TAGS: Record<string, string> = {
  'Travel booking check': 'Sample build: invented client, real fares',
  'Website QA Audit': 'Sample audit of a real shop',
}
const REAL = new Set(eaWork.filter((w) => !w.kind.startsWith('Sample')).map((w) => w.title))
const tag = (title: string) => (REAL.has(title) ? 'Real client work' : (TAGS[title] ?? (AUTO_CHOICES.some((c) => c.card === title) ? 'Sample build' : 'Sample build: invented data')))

/**
 * Executive support has its own question (EA chat, 25 Dec): one real job first, then the matching sample, then the call.
 * `then` is a card title.
 */
export const EA_ASK = 'What is eating your week?'
export const EA_CHOICES: { label: string; card: string; then: string }[] = [
  { label: 'My inbox', card: 'About 6,000 emails, sorted by hand in four days', then: '' },
  { label: 'My calendar', card: 'Every commitment on one calendar, in layers', then: "A founder's week that checks itself" },
  { label: 'Follow-ups', card: 'End of day, every day, filed by month', then: 'Meeting to Action Tracker' },
]

/**
 * AI automation asks about the problem, not the tool (Automation chat, 25 Dec), then points to the part of that page that shows
 * how it breaks and what guards it.
 */
export const AUTO_ASK = 'What keeps going wrong?'
export const AUTO_CHOICES: { label: string; card: string; page: string; part: string }[] = [
  { label: 'Leads get missed', card: 'Make said Success. A lead was missing. The alert is how I knew.', page: '/projects/lead-catcher-v2', part: 'cs-broke' },
  { label: 'Too many leads to sort', card: 'When the AI failed, the lead was still saved.', page: '/projects/lead-catcher-v3', part: 'cs-broke' },
  { label: 'My inbox is a mess', card: 'n8n said Succeeded. The phone alert had failed.', page: '/projects/inbox-sorter-v4', part: 'cs-why' },
  { label: 'Nobody follows up', card: 'The run stopped. One second later, the alarm started.', page: '/projects/follow-up-keeper-v5', part: 'cs-found' },
]
/** Notion asks what is wrong too (Notion chat, 25 Dec). Each answer points at one live sample. */
export const NOTION_ASK = 'What’s going wrong?'
export const NOTION_CHOICES: { label: string; card: string }[] = [
  { label: 'I can’t trust the numbers', card: 'The invoice said Paid. $400 of it never arrived.' },
  { label: 'Requests get lost', card: 'The board looked full. Two requests had never reached a team.' },
  { label: 'Nobody knows what’s late', card: 'Northbeam Creative Operations HQ' },
]
/**
 * The light on his head tells the story: red while he says what broke, green when he gets to the fix. It never shows the state
 * of a live build. [first words of the break, first words of the fix], inside "What Francis did".
 */
export const LIGHT: Record<string, [string, string]> = {
  'The run stopped. One second later, the alarm started.': ['Claude flagged', 'so Francis built'],
  'n8n said Succeeded. The phone alert had failed.': ['then broke', 'but the backup'],
  'When the AI failed, the lead was still saved.': ['In an early test', 'He added'],
}
/** Said every time he introduces himself, so nobody expects a chatbot. */
export const HONEST = 'I’m a guide with fixed answers, not live AI.'

export type Line = { label?: string; text: string }
type Told = { tag?: string; light?: [number, number]; lines: Line[] }
/** Everything he says about one project, by its card title. */
export function about(title: string): Told | null {
  const c = CARDS[title]
  if (!c) return null
  const l = LIGHT[title]
  return {
    tag: tag(title),
    light: l && [c[0].length + c[1].indexOf(l[0]), c[0].length + c[1].indexOf(l[1])],
    lines: [
      { label: 'What it does', text: c[0] },
      { label: 'What Francis did', text: c[1] },
    ],
  }
}

/** The project a page belongs to (its case study or its runbook), and the lane it sits in. */
export function projectAt(path: string): { title: string; url: string; lane: 'ea' | 'auto'; guide: boolean } | null {
  const url = path.replace(/\/runbook\/?$/, '').replace(/\/$/, '')
  const w = eaWork.find((x) => x.url === url)
  const s = w ? undefined : systems.find((x) => x.url === url)
  const hit = w ?? s
  return hit ? { title: hit.title, url, lane: w ? 'ea' : 'auto', guide: /\/runbook\/?$/.test(path) } : null
}

/** Finds what the pointer is on, and what to say about it. */
export function explain(from: Element): ({ el: Element } & Told) | null {
  const card = from.closest('.syscard')
  if (card) {
    const t = about(text(card, '.syscard__title'))
    return t && { el: card, ...t }
  }
  for (let e: Element | null = from; e && e.id !== 'root'; e = e.parentElement) {
    for (const [sel, say] of PLACES) {
      if (!e.matches(sel)) continue
      const s = typeof say === 'string' ? say : say(e)
      return s ? { el: e, lines: [{ text: s }] } : null
    }
  }
  return null
}
