// Runs after `vite build` (package.json "build").
// GitHub Pages only knows the files in dist/. Every other address answers
// HTTP 404 and falls back to 404.html, which works in a browser but not for
// link previews (LinkedIn, Slack, WhatsApp): they see the 404 and the
// homepage's social tags. This writes a real HTML file for each page listed
// below, so that address answers 200 with its own title, description and image.
//
// To add a page: add one entry to PAGES. Text must match the live page
// (its headline and lede, word for word). Image: 1200 x 627 in public/og/.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const SITE = 'https://francisdevis.github.io'
const DIST = join(process.cwd(), 'dist')

const PAGES = [
  {
    path: '/projects/founder-inbox',
    tabTitle: "A founder's inbox, sorted to zero · Francis Rowenn Devis",
    title: 'Late invoices were mixed in with newsletters. I got the inbox to zero.',
    description:
      'I sorted a Sydney nonprofit founder’s Gmail by hand, agreed the rules with her first, and ran it from June 2026.',
    image: '/og/founder-inbox.jpg',
    imageAlt: 'Her Gmail on 25 June 2026: no emails left in the inbox, five numbered labels in the side bar.',
  },
  {
    path: '/projects/lead-catcher-v2',
    tabTitle: 'Website lead catcher v2 (sample) · Francis Rowenn Devis',
    title: 'Make said Success. A lead was missing. The alert is how I knew. (Sample build)',
    description:
      'I broke this system on purpose to see what would happen. Make marked the run as a success. The lead was never saved. The only thing that told me was an alert email I had built for exactly that moment.',
    image: '/og/lead-catcher-v2.jpg',
    imageAlt: 'The Make scenario for the website lead catcher v2, every route in one view.',
  },
  {
    path: '/projects/lead-catcher-v3',
    tabTitle: 'AI lead sorter in n8n (sample) · Francis Rowenn Devis',
    title: 'When the AI failed, the lead was still saved. (Sample build)',
    description:
      'The whole system in n8n. The top line is a normal lead. The bottom line runs only when the AI step fails: the lead is saved anyway, and I get an alert.',
    image: '/og/lead-catcher-v3.jpg',
    imageAlt: 'The n8n workflow: the AI sorting step with Gemini, the normal road to a reply draft, and the failure road that saves the lead and sends an alert.',
  },
  {
    path: '/projects/inbox-sorter-v4',
    tabTitle: 'AI Inbox Sorter (sample) · Francis Rowenn Devis',
    title: 'AI Inbox Sorter (Sample build)',
    description:
      'Gemini sorts each email sent to a test inbox, labels it in Gmail, logs it once, and pings my phone for the ones marked “Needs you”.',
    image: '/og/inbox-sorter-v4.jpg',
    imageAlt: 'The n8n workflow for the inbox sorter: AI sorting with Gemini, the Gmail label and log, the Telegram alert and its failure road.',
  },
  {
    path: '/projects/follow-up-keeper-v5',
    tabTitle: 'Follow-up Keeper (sample) · Francis Rowenn Devis',
    title: 'Follow-up Keeper (Sample build)',
    description:
      'On a daily schedule it finds the leads due a follow-up, drafts each message in Gmail, and tells me on my phone. If a run stops partway, a separate alarm tells me.',
    image: '/og/follow-up-keeper-v5.jpg',
    imageAlt: 'Four follow-up drafts waiting in Gmail at 10:01 AM, one per lead that was due.',
  },
  {
    path: '/projects/executive-calendar',
    tabTitle: 'Executive calendar (sample) · Francis Rowenn Devis',
    title: 'One calendar, six rules, a week that checks itself. (Sample build)',
    description:
      'Demonstration build for a fictional founder. The calendar is a real Google Calendar; every result comes from the check reading it on 7 October 2026.',
    image: '/og/executive-calendar.jpg',
    imageAlt: 'Screenshot from the executive calendar sample build.',
  },
  {
    path: '/projects/expense-tracker',
    tabTitle: 'Multi-company expense tracker (sample) · Francis Rowenn Devis',
    title: 'Three businesses, one sheet, every month checked against the bank. (Sample build)',
    description:
      'Demonstration build for a fictional holding company. Every number and screenshot comes from real runs of this sheet on 6 October 2026.',
    image: '/og/expense-tracker.jpg',
    imageAlt: 'Screenshot from the multi-company expense tracker sample build.',
  },
  {
    path: '/projects/meeting-tracker',
    tabTitle: 'Meeting to action tracker (sample) · Francis Rowenn Devis',
    title: 'Every commitment owned, dated and chased before it slips. (Sample build)',
    description:
      'Sample build by Francis Devis. Fictional company and people. A working system built to show how meetings turn into owned, dated tasks and how owners get chased before deadlines, not after.',
    image: '/og/meeting-tracker.jpg',
    imageAlt: 'Screenshot from the meeting to action tracker sample build.',
  },
  {
    path: '/projects/qa-audit',
    tabTitle: 'Website QA audit (sample) · Francis Rowenn Devis',
    title: 'Every problem on a real website, with proof and a fix. (Sample audit)',
    description:
      'SAMPLE AUDIT. Fullers Bookshop did not ask for this audit and has not seen it. Public pages only, read on 17 Oct 2026. Nothing was submitted, bought or signed up for.',
    image: '/og/qa-audit.jpg',
    imageAlt: 'Screenshot from the website qa audit sample audit.',
  },
  {
    path: '/projects/recruitment-tracker',
    tabTitle: 'Recruitment tracker (sample) · Francis Rowenn Devis',
    title: 'No candidate left waiting, no offer before references. (Sample build)',
    description:
      'Sample build by Francis Devis. Fictional company and people. A working system built to show how a two-role hiring round stays moving, with nothing sent before it is checked.',
    image: '/og/recruitment-tracker.jpg',
    imageAlt: 'Screenshot from the recruitment tracker sample build.',
  },
  {
    path: '/projects/retreat-planner',
    tabTitle: 'Retreat itinerary and run of show (sample) · Francis Rowenn Devis',
    title: 'Eight guests, four cities, six problems caught a week out. (Sample build)',
    description:
      'Sample build by Francis Devis. Fictional client, illustrative prices in USD. Bali, Thu 12 to Sun 15 Nov 2026, 8 guests flying in from 4 cities.',
    image: '/og/retreat-planner.jpg',
    imageAlt: 'Screenshot from the retreat itinerary and run of show sample build.',
  },
  {
    path: '/projects/sales-tracker',
    tabTitle: 'Sales pipeline and commission tracker (sample) · Francis Rowenn Devis',
    title: 'No deal goes quiet, no commission paid before the client pays. (Sample build)',
    description:
      'Sample build by Francis Devis. Fictional company and people. A working system built to show how a three-rep sales team keeps its pipeline honest, with no commission paid before the client pays.',
    image: '/og/sales-tracker.jpg',
    imageAlt: 'Screenshot from the sales pipeline and commission tracker sample build.',
  },
  {
    path: '/projects/tool-register',
    tabTitle: 'Software register (sample) · Francis Rowenn Devis',
    title: 'Twenty subscriptions, three companies, one review that pays for itself. (Sample build)',
    description:
      'Demonstration build for a fictional holding company. Prices are illustrative; every flag and total comes from real runs of this sheet on 7 October 2026.',
    image: '/og/tool-register.jpg',
    imageAlt: 'Screenshot from the software register sample build.',
  },
  {
    path: '/projects/travel-booking',
    tabTitle: 'Travel booking check (sample) · Francis Rowenn Devis',
    title: 'Four real flights, four real hotels, one trip that meets every rule. (Sample build)',
    description:
      'Sample build by Francis Devis. Fictional client, real prices as seen on 3 Nov 2026. Nothing was booked or paid.',
    image: '/og/travel-booking.jpg',
    imageAlt: 'Screenshot from the travel booking check sample build.',
  },
]

// Pages that only need to answer 200 instead of 404 (runbooks and the old v1 page): homepage picture, own tab title.
const PLAIN = [
  ['/projects/lead-catcher', 'Lead catcher (sample) · Francis Rowenn Devis'],
  ['/projects/lead-catcher-v2/runbook', 'Runbook: Website lead catcher v2 (sample) · Francis Rowenn Devis'],
  ['/projects/lead-catcher-v3/runbook', 'Runbook: AI lead sorter in n8n (sample) · Francis Rowenn Devis'],
  ['/projects/inbox-sorter-v4/runbook', 'Runbook: AI Inbox Sorter (sample) · Francis Rowenn Devis'],
  ['/projects/follow-up-keeper-v5/runbook', 'Runbook: Follow-up Keeper (sample) · Francis Rowenn Devis'],
]

// A page with child pages (/projects/x) needs a folder in dist/. On GitHub
// Pages a folder can turn /projects into a redirect to /projects/, so the
// parent gets its own copy of the app too (unchanged homepage tags).
const PARENTS = ['/projects', '/services', '/testimonials', '/about', '/contact']

// Every page's own words (scripts/prerender.tsx, built just before this runs). The app clears #root when it
// starts, and the box is a hidden 1px until then; with JavaScript off, the <noscript> rule shows it.
const { prerender } = await import(pathToFileURL(join(process.cwd(), 'node_modules/.prerender/prerender.js')).href)
const TEXT = prerender()
const EMPTY = '<div id="root"></div>'
const used = new Set()
function withText(html, path) {
  if (!TEXT[path]) throw new Error(`og-pages: no text for ${path}. Add it to PAGES in scripts/prerender.tsx`)
  if (!html.includes(EMPTY)) throw new Error('og-pages: empty #root not found in dist/index.html')
  used.add(path)
  return html.replace(
    EMPTY,
    () =>
      `<noscript><style>#words{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;max-width:70ch;margin:24px auto;padding:0 16px}</style></noscript>` +
      `<div id="root"><div id="words" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">${TEXT[path]}</div></div>`,
  )
}

const base = readFileSync(join(DIST, 'index.html'), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function swap(html, re, value, label) {
  if (!re.test(html)) throw new Error(`og-pages: ${label} not found in dist/index.html`)
  return html.replace(re, value)
}

function write(path, html) {
  // Both forms, so /x and /x/ each answer 200 (x.html and x/index.html).
  for (const file of [join(DIST, `${path}.html`), join(DIST, path, 'index.html')]) {
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, html)
  }
}

for (const p of PARENTS) write(p, withText(base, p))

for (const p of PAGES) {
  const url = SITE + p.path
  let h = base
  h = swap(h, /<title>[^<]*<\/title>/, `<title>${esc(p.tabTitle)}</title>`, 'title')
  h = swap(h, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(p.description)}" />`, 'description')
  h = swap(h, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, 'canonical')
  h = swap(h, /<meta property="og:type" content="[^"]*" \/>/, '<meta property="og:type" content="article" />', 'og:type')
  h = swap(h, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(p.title)}" />`, 'og:title')
  h = swap(h, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(p.description)}" />`, 'og:description')
  h = swap(h, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, 'og:url')
  h = swap(
    h,
    /<meta property="og:image" content="[^"]*" \/>/,
    `<meta property="og:image" content="${SITE}${p.image}" />\n    <meta property="og:image:alt" content="${esc(p.imageAlt)}" />`,
    'og:image',
  )
  write(p.path, withText(h, p.path))
}

for (const [path, title] of PLAIN) {
  let h = swap(base, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`, 'title')
  h = swap(h, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${SITE + path}" />`, 'canonical')
  h = swap(h, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`, 'og:title')
  h = swap(h, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${SITE + path}" />`, 'og:url')
  write(path, withText(h, path))
}

writeFileSync(join(DIST, 'index.html'), withText(base, '/'))
const missed = Object.keys(TEXT).filter((p) => !used.has(p))
if (missed.length) throw new Error(`og-pages: these pages have text but no HTML file: ${missed.join(', ')}`)

console.log(`og-pages: ${PAGES.length} page(s) with their own tags, ${PARENTS.length} parent copy(ies), ${used.size} page(s) readable without JavaScript`)
