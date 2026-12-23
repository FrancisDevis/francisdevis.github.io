import { StrictMode, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App'
import Home from '@/components/Home'
import NotFound from '@/components/NotFound'
import { restorePerfTier } from '@/lib/perf'
import { restorePrefs } from '@/lib/a11y'

// Every route but Home is its own chunk: the first visit only pays for Home.
const ProjectsView = lazy(() => import('@/views/ProjectsView'))
const ServicesView = lazy(() => import('@/views/ServicesView'))
const TestimonialsGrid = lazy(() => import('@/components/TestimonialsGrid'))
const AboutGrid = lazy(() => import('@/components/AboutGrid'))
const ContactGrid = lazy(() => import('@/components/ContactGrid'))
const LeadCatcherCase = lazy(() => import('@/components/LeadCatcherCase'))
const LeadCatcherV2Case = lazy(() => import('@/components/LeadCatcherV2Case'))
const LeadCatcherV2Runbook = lazy(() => import('@/components/LeadCatcherV2Runbook'))
const LeadCatcherV3Case = lazy(() => import('@/components/LeadCatcherV3Case'))
const LeadCatcherV3Runbook = lazy(() => import('@/components/LeadCatcherV3Runbook'))
const InboxSorterV4Case = lazy(() => import('@/components/InboxSorterV4Case'))
const InboxSorterV4Runbook = lazy(() => import('@/components/InboxSorterV4Runbook'))
const FollowUpKeeperV5Case = lazy(() => import('@/components/FollowUpKeeperV5Case'))
const FollowUpKeeperV5Runbook = lazy(() => import('@/components/FollowUpKeeperV5Runbook'))
const ExpenseTrackerCase = lazy(() => import('@/components/ExpenseTrackerCase'))
const FounderInboxCase = lazy(() => import('@/components/FounderInboxCase'))
const ToolRegisterCase = lazy(() => import('@/components/ToolRegisterCase'))
const ExecutiveCalendarCase = lazy(() => import('@/components/ExecutiveCalendarCase'))
const RetreatPlannerCase = lazy(() => import('@/components/RetreatPlannerCase'))
const MeetingTrackerCase = lazy(() => import('@/components/MeetingTrackerCase'))
const RecruitmentTrackerCase = lazy(() => import('@/components/RecruitmentTrackerCase'))
const SalesTrackerCase = lazy(() => import('@/components/SalesTrackerCase'))
const QaAuditCase = lazy(() => import('@/components/QaAuditCase'))
const TravelBookingCase = lazy(() => import('@/components/TravelBookingCase'))
import './styles/tokens.css'
import './styles/global.css'
import './styles/theme-glyph.css'
// The legacy section sheets first, then the shell. The redesign overrides them
// (the floating nav pill hiding behind the rail, the compact workflow), and
// equal-specificity rules are decided by source order.
import './styles/sections.css'
import './styles/extensions.css'
import './styles/ai-stack.css'
import './styles/shell.css'
import './styles/rail.css'
import './styles/home.css'
import './styles/bento.css'
import './styles/projects-grid.css'
import './styles/services-grid.css'
import './styles/testimonials-grid.css'
import './styles/about-grid.css'
import './styles/contact-grid.css'
import './styles/boot.css'
import './styles/credentials.css'
import './styles/testimonials.css'
import './styles/mobile-app.css'
import './styles/a11y.css'
// Apple design pass - an overlay on everything above; perf.css still wins.
import './styles/apple.css'
// Mobile motion + component pass on top of it (phone shell only).
import './styles/mobile-pass.css'
import './styles/francis.css'
import './styles/case-study.css'
// Last: the perf tiers only ever turn things OFF, so they must win.
import './styles/perf.css'

// Re-apply this tab's performance verdict before the first paint, so a
// downgraded visitor never sees the expensive layers flash back on reload.
restorePerfTier()
restorePrefs()

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* The shell owns the rail, the shader and the intro; each child
            renders into its one scrolling panel. */}
        <Route element={<App />}>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<ProjectsView />} />
          <Route path="/projects/lead-catcher" element={<LeadCatcherCase />} />
          <Route path="/projects/lead-catcher-v2" element={<LeadCatcherV2Case />} />
          <Route path="/projects/lead-catcher-v2/runbook" element={<LeadCatcherV2Runbook />} />
          <Route path="/projects/lead-catcher-v3" element={<LeadCatcherV3Case />} />
          <Route path="/projects/lead-catcher-v3/runbook" element={<LeadCatcherV3Runbook />} />
          <Route path="/projects/inbox-sorter-v4" element={<InboxSorterV4Case />} />
          <Route path="/projects/inbox-sorter-v4/runbook" element={<InboxSorterV4Runbook />} />
          <Route path="/projects/follow-up-keeper-v5" element={<FollowUpKeeperV5Case />} />
          <Route path="/projects/follow-up-keeper-v5/runbook" element={<FollowUpKeeperV5Runbook />} />
          <Route path="/projects/expense-tracker" element={<ExpenseTrackerCase />} />
          <Route path="/projects/founder-inbox" element={<FounderInboxCase />} />
          <Route path="/projects/tool-register" element={<ToolRegisterCase />} />
          <Route path="/projects/executive-calendar" element={<ExecutiveCalendarCase />} />
          <Route path="/projects/retreat-planner" element={<RetreatPlannerCase />} />
          <Route path="/projects/meeting-tracker" element={<MeetingTrackerCase />} />
          <Route path="/projects/recruitment-tracker" element={<RecruitmentTrackerCase />} />
          <Route path="/projects/sales-tracker" element={<SalesTrackerCase />} />
          <Route path="/projects/qa-audit" element={<QaAuditCase />} />
          <Route path="/projects/travel-booking" element={<TravelBookingCase />} />
          <Route path="/services" element={<ServicesView />} />
          <Route path="/testimonials" element={<TestimonialsGrid />} />
          <Route path="/about" element={<AboutGrid />} />
          <Route path="/contact" element={<ContactGrid />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
