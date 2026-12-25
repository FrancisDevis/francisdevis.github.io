/**
 * Executive support: real client work for a Sydney nonprofit CEO, June to July 2026.
 *
 * Rules for this file:
 * - Real work, so every image is redacted: names, the organisation, private
 *   calendar categories, candidates. Check a new image for names and for
 *   Francis's own rate before adding it.
 * - Never quote the client and never name her or the organisation.
 * - Two groups, in this order: real client work first, then sample builds
 *   (kind starting 'Sample': 'Sample build', and 'Sample audit' for the website audit).
 *   ProjectsGrid splits them by kind.
 */
export type EaWork = {
  id: string
  /** Image in public/ea/, burned-in headline included. Not used when url is set. */
  image?: string
  /** A page on this site (starts with /). Set: the card opens that page instead of the popup. */
  url?: string
  /** Tool chip for a sample build, shown after the kind label ("Sample build · Google Sheets"). */
  tools?: string
  kind: string
  title: string
  caption: string
  /** Card thumbnail: a 16:9 crop of the screen itself, without the burned-in headline. */
  thumb: string
}

export const eaWork: EaWork[] = [
  {
    id: '01',
    // REAL client work. Opens its own page since 23 Dec 2026 (FounderInboxCase.tsx).
    url: '/projects/founder-inbox',
    thumb: '/case/founder-inbox/thumb.jpg',
    kind: 'Inbox management',
    title: 'About 6,000 emails, sorted by hand in four days',
    caption:
      'Nothing deleted. 4,879 filed to one label, Read Later, so what needed action stood out under Urgent and Follow-Up. The inbox was checked every day while I worked with her.',
  },
  {
    // REAL client work, added 8 Oct 2026. Text his; title and second sentence softened 8 Oct to match his report ("may be the reason").
    id: '13',
    image: '/ea/13.jpg',
    thumb: '/ea/thumb-13.jpg',
    kind: 'Inbox recovery',
    title: 'Found what may have stalled a payment since May',
    caption:
      'While recovering files from an old mailbox, I found an internal request that was written but never sent. It may be why a project payment had been stuck since May. I also flagged a missing vendor quote and mapped duplicate folders without moving anything, so the founder could decide.',
  },
  {
    // REAL client work, added 8 Oct 2026. Title his. Text corrected 22 Dec 2026: Claude flagged the mismatch, he raised it with the founder.
    id: '14',
    image: '/ea/14.jpg',
    thumb: '/ea/thumb-14.jpg',
    kind: 'Invoice check',
    title: 'Flagged an invoice that did not match the trip',
    caption:
      "While I merged a contractor's invoices, Claude flagged that his daily rate covered 20 days but the trip budget assumed 26 to 32. I asked the founder before merging. Her answer: no car hire on the weekends.",
  },
  {
    id: '06',
    // 8 Oct 2026: left the founder’s written brief, right the live calendar. Legend and headline
    // carried over from 06.jpg. 8 Oct (EA chat rulings): headline "Every commitment in one view, no gaps.";
    // line "Rebuilt as separate calendars, colour-grouped by type." (11 and 6 are not in EVA_Evidence_Log);
    // note under the key: indigo and tan are the CEO's own colours. Old images kept: 06.jpg, 06b.jpg, 06c.jpg, 06d.jpg.
    image: '/ea/06e.jpg',
    thumb: '/ea/thumb-06b.jpg',
    kind: 'Calendar management',
    title: 'Every commitment on one calendar, in layers',
    caption:
      'Rest blocked overnight, buffers and recaps around meetings. Left: the founder’s written brief. Right: the calendar I built from it, private titles removed. The full system version is in the sample builds below.',
  },
  {
    id: '04',
    // 8 Oct 2026: the founder's request for a waiting-on-her list first, then the June folder
    // (unblurred; organisation and founder name boxed). Earlier versions kept: 04.jpg, 04b.jpg, 04c.jpg (caption said "Still open"; changed 8 Oct to match the previews).
    image: '/ea/04e.jpg',
    thumb: '/ea/thumb-04b.jpg',
    kind: 'Daily reporting',
    title: 'End of day, every day, filed by month',
    caption: 'The same three parts every time: done, in progress, and flagged for her attention.',
  },
  {
    id: '03',
    // 8 Oct 2026: the 13 folders, then inside SOPs & Processes. Old image kept: 03.jpg.
    image: '/ea/03b.jpg',
    thumb: '/ea/thumb-03b.jpg',
    kind: 'Filing',
    title: 'Thirteen folders, one place to look',
    caption: 'Named for what someone goes looking for, so a new hire can find a file without asking.',
  },
  {
    id: '10',
    // 8 Oct 2026: previews unblurred, candidate names, organisation and founder name boxed. Old images kept: 10.jpg, 10b.jpg.
    // 25 Dec 2026 (EA chat): AI drafted the post from the founder's brief; whether anyone was hired is not known. The painted
    // line "shortlisted a hire, end to end" came off (10c.jpg). Never say someone was hired.
    image: '/ea/10c.jpg',
    thumb: '/ea/thumb-10b.jpg',
    kind: 'Hiring support',
    title: 'Hiring support, job post to shortlist',
    caption:
      'Job post drafted with AI, applicants summarised into a shortlist with my recommendation, and interview questions for each one. Candidate names redacted.',
  },
  {
    // REAL client work. Image rebuilt 7 Oct 2026 as a summary of his original sheet:
    // same six tools, prices and discounts, nothing added. Original screenshot: 11.jpg.
    id: '11',
    image: '/ea/11b.jpg',
    thumb: '/ea/thumb-11b.jpg',
    kind: 'Tool research',
    title: 'Six tools priced before anything was bought',
    caption:
      "Normal versus nonprofit pricing, how to apply, and what was urgent. 1Password's 25% discount confirmed with their support. The full register version is in the sample builds below.",
  },
  {
    id: '02',
    image: '/ea/02.jpg',
    thumb: '/ea/thumb-02.jpg',
    kind: 'Task management',
    title: 'One CSV import, a board per owner',
    caption: 'Each person opens one filtered board on the same database, so nothing is updated twice.',
  },
  {
    id: '12',
    image: '/ea/12.jpg',
    thumb: '/ea/thumb-12.jpg',
    kind: 'Email campaign',
    title: 'First email campaign: 193 sent, 97.9% delivered, 28.6% opened',
    caption: 'Sent, and the report read back after five days. Campaign name and audience redacted.',
  },
  {
    // SAMPLE BUILD, not client work (7 Oct 2026). Copy is his, word for word.
    id: 'executive-calendar',
    url: '/projects/executive-calendar',
    thumb: '/case/executive-calendar/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Calendar · Google Sheets · Apps Script',
    title: "A founder's week that checks itself",
    caption:
      'Grew out of the calendar I ran for a real client. A colour-coded Google Calendar for a three-company founder, plus a check that reads the live calendar against six rules. Test week: 7 broken rules found and fixed to 0.',
  },
  {
    // SAMPLE BUILD, not client work (7 Oct 2026). Copy is his, word for word.
    id: 'tool-register',
    url: '/projects/tool-register',
    thumb: '/case/tool-register/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Sheets',
    title: 'Every subscription on one sheet, every renewal decided',
    caption:
      'Grew out of the tool research I did for a real client. A software register for a three-company founder. It caught a tool paid twice, two apps doing one job and six unused seats: $220.62 a month saved.',
  },
  {
    // SAMPLE BUILD, not client work (6 Oct 2026). Copy is his, word for word.
    id: 'expense-tracker',
    url: '/projects/expense-tracker',
    thumb: '/case/expense-tracker/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Sheets',
    title: 'Multi-company expense tracker (sample build)',
    caption:
      'A founder with three businesses logs every receipt in one Google Sheet, and each month is checked against the bank statement. In testing it caught a $412.30 receipt logged twice, a $54.99 charge filed under the wrong company, and a receipt with no file.',
  },
  {
    // SAMPLE BUILD, not client work (7 Oct 2026). Title and line are his, word for word.
    id: 'retreat-planner',
    url: '/projects/retreat-planner',
    thumb: '/case/retreat-planner/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Sheets',
    title: 'Retreat Itinerary & Run of Show',
    caption:
      'A 4-day leadership retreat for 8 guests flying in from 4 cities: flights, pickups, rooms, dietary needs, an hour-by-hour run of show and a vendor budget, with a check that found 6 problems a week out and closed them to 0.',
  },
  {
    // SAMPLE BUILD, not client work (3 Nov 2026). Fictional client, real prices as seen on 3 Nov 2026; nothing booked.
    // Title and line from the EA chat's brief, word for word.
    id: 'travel-booking',
    url: '/projects/travel-booking',
    thumb: '/case/travel-booking/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Sheets',
    title: 'Travel booking check',
    caption:
      "Real fares and rates checked against a CEO's travel rules before anything goes for approval. Test: 5 planted booking mistakes, fixed to 0.",
  },
  {
    // SAMPLE BUILD, not client work (11 Oct 2026). Title and line from the EA chat's brief, word for word.
    id: 'meeting-tracker',
    url: '/projects/meeting-tracker',
    thumb: '/case/meeting-tracker/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Sheets',
    title: 'Meeting to Action Tracker',
    caption:
      'Every meeting commitment gets an owner, a due date and a definition of done. Every morning the sheet writes the chase list and the brief.',
  },
  {
    // SAMPLE BUILD, not client work (16 Oct 2026). Title and line from the EA chat's brief (v2), word for word.
    id: 'recruitment-tracker',
    url: '/projects/recruitment-tracker',
    thumb: '/case/recruitment-tracker/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Sheets',
    title: 'Recruitment Tracker',
    caption: 'Every candidate tracked from application to offer. 7 planted hiring mistakes caught, fixed to 0.',
  },
  {
    // SAMPLE BUILD, not client work (17 Oct 2026). Title and line from the EA chat's brief, word for word.
    // He has not worked in sales operations: never describe this as client work.
    id: 'sales-tracker',
    url: '/projects/sales-tracker',
    thumb: '/case/sales-tracker/thumb.jpg',
    kind: 'Sample build',
    tools: 'Google Sheets',
    title: 'Sales Pipeline & Commission Tracker',
    caption:
      'Every deal from booked meeting to won, with commission paid only after the client pays. 7 planted mistakes caught, fixed to 0.',
  },
  {
    // SAMPLE AUDIT of a REAL business (17 Oct 2026). Title and line from the EA chat's brief, word for word.
    // Fullers Bookshop did not ask for this audit and has not seen it: never say or imply they are a client.
    id: 'qa-audit',
    url: '/projects/qa-audit',
    thumb: '/case/qa-audit/thumb.jpg',
    kind: 'Sample audit',
    tools: 'Google Sheets',
    title: 'Website QA Audit',
    caption:
      "A read-only audit of a real independent bookshop's public website. Every finding has the page, proof, why it matters to a customer, and a fix.",
  },
]
