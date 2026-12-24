/**
 * Writes each page's own words into its HTML file, at build time (25 Dec 2026).
 *
 * Why: the site draws itself with JavaScript. ChatGPT, Claude and Perplexity read a page without
 * running JavaScript, so an employer who pasted the link into one of them got a title and nothing
 * else. This renders every page once here and hands the plain text to og-pages.mjs, which puts it
 * inside #root. The app replaces it the moment it starts, so visitors never see a difference.
 *
 * The text comes from the live components: there is no second copy to keep in step.
 * A new route needs one line in PAGES. If a page cannot be rendered, the build stops on purpose.
 */
import { renderToString } from 'react-dom/server'
import { StaticRouter, Routes, Route } from 'react-router-dom'
import type { ReactElement } from 'react'
import { profile } from '@/data/profile'
import Home from '@/components/Home'
import ProjectsGrid from '@/components/ProjectsGrid'
import ServicesGrid from '@/components/ServicesGrid'
import TestimonialsGrid from '@/components/TestimonialsGrid'
import AboutGrid from '@/components/AboutGrid'
import ContactGrid from '@/components/ContactGrid'
import LeadCatcherCase from '@/components/LeadCatcherCase'
import LeadCatcherV2Case from '@/components/LeadCatcherV2Case'
import LeadCatcherV2Runbook from '@/components/LeadCatcherV2Runbook'
import LeadCatcherV3Case from '@/components/LeadCatcherV3Case'
import LeadCatcherV3Runbook from '@/components/LeadCatcherV3Runbook'
import InboxSorterV4Case from '@/components/InboxSorterV4Case'
import InboxSorterV4Runbook from '@/components/InboxSorterV4Runbook'
import FollowUpKeeperV5Case from '@/components/FollowUpKeeperV5Case'
import FollowUpKeeperV5Runbook from '@/components/FollowUpKeeperV5Runbook'
import ExpenseTrackerCase from '@/components/ExpenseTrackerCase'
import FounderInboxCase from '@/components/FounderInboxCase'
import ToolRegisterCase from '@/components/ToolRegisterCase'
import ExecutiveCalendarCase from '@/components/ExecutiveCalendarCase'
import RetreatPlannerCase from '@/components/RetreatPlannerCase'
import MeetingTrackerCase from '@/components/MeetingTrackerCase'
import RecruitmentTrackerCase from '@/components/RecruitmentTrackerCase'
import SalesTrackerCase from '@/components/SalesTrackerCase'
import QaAuditCase from '@/components/QaAuditCase'
import TravelBookingCase from '@/components/TravelBookingCase'

const PAGES: [string, ReactElement][] = [
  ['/', <Home />],
  ['/projects', <ProjectsGrid />],
  ['/services', <ServicesGrid />],
  ['/testimonials', <TestimonialsGrid />],
  ['/about', <AboutGrid />],
  ['/contact', <ContactGrid />],
  ['/projects/lead-catcher', <LeadCatcherCase />],
  ['/projects/lead-catcher-v2', <LeadCatcherV2Case />],
  ['/projects/lead-catcher-v2/runbook', <LeadCatcherV2Runbook />],
  ['/projects/lead-catcher-v3', <LeadCatcherV3Case />],
  ['/projects/lead-catcher-v3/runbook', <LeadCatcherV3Runbook />],
  ['/projects/inbox-sorter-v4', <InboxSorterV4Case />],
  ['/projects/inbox-sorter-v4/runbook', <InboxSorterV4Runbook />],
  ['/projects/follow-up-keeper-v5', <FollowUpKeeperV5Case />],
  ['/projects/follow-up-keeper-v5/runbook', <FollowUpKeeperV5Runbook />],
  ['/projects/expense-tracker', <ExpenseTrackerCase />],
  ['/projects/founder-inbox', <FounderInboxCase />],
  ['/projects/tool-register', <ToolRegisterCase />],
  ['/projects/executive-calendar', <ExecutiveCalendarCase />],
  ['/projects/retreat-planner', <RetreatPlannerCase />],
  ['/projects/meeting-tracker', <MeetingTrackerCase />],
  ['/projects/recruitment-tracker', <RecruitmentTrackerCase />],
  ['/projects/sales-tracker', <SalesTrackerCase />],
  ['/projects/qa-audit', <QaAuditCase />],
  ['/projects/travel-booking', <TravelBookingCase />],
]

const KEEP = new Set(['h1', 'h2', 'h3', 'h4', 'p', 'ul', 'ol', 'li', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'dl', 'dt', 'dd', 'strong', 'blockquote'])

/** Words and structure only: no pictures, icons, scripts, classes or buttons. */
function words(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(svg|script|style|template)\b[\s\S]*?<\/\1>/g, '')
    .replace(/<img\b[^>]*?\balt="([^"]+)"[^>]*>/g, '<p>Picture: $1</p>')
    .replace(/<(\/?)([a-z0-9]+)\b([^>]*)>/g, (_m, close: string, tag: string, attrs: string) => {
      if (!KEEP.has(tag)) return ' '
      if (tag === 'a' && !close) return `<a href="${/\bhref="([^"]*)"/.exec(attrs)?.[1] ?? '/'}">`
      return `<${close}${tag}>`
    })
    .replace(/<([a-z0-9]+)>\s*<\/\1>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const draw = (url: string, page: ReactElement) =>
  words(
    renderToString(
      <StaticRouter location={url}>
        <Routes>
          <Route path="*" element={page} />
        </Routes>
      </StaticRouter>,
    ),
  )

export function prerender(): Record<string, string> {
  const intro = `<p>${profile.name}. ${profile.role}. ${profile.hero.body}</p>`
  const out: Record<string, string> = {}
  for (const [path, page] of PAGES) {
    // Projects shows one lane at a time: a reader without JavaScript gets all three.
    const urls = path === '/projects' ? ['/projects', '/projects?lane=notion', '/projects?lane=auto'] : [path]
    const html = urls.map((u) => draw(u, page)).join(' ')
    if (html.replace(/<[^>]+>/g, '').length < 400) throw new Error(`prerender: ${path} came out almost empty`)
    out[path] = intro + html
  }
  return out
}
