import { lazy, Suspense } from 'react'
import Footer from '../components/common/Footer.jsx'
import Navbar from '../components/common/Navbar.jsx'
import AvailabilitySection from '../components/shared/AvailabilitySection.jsx'
import CommunitySection from '../components/shared/CommunitySection.jsx'
import CompatibilitySection from '../components/shared/CompatibilitySection.jsx'
import EmergencySection from '../components/shared/EmergencySection.jsx'
import FAQSection from '../components/shared/FAQSection.jsx'
import HeroSection from '../components/shared/HeroSection.jsx'
import ImpactSection from '../components/shared/ImpactSection.jsx'
import MatchingSection from '../components/shared/MatchingSection.jsx'
import ProcessSection from '../components/shared/ProcessSection.jsx'
import QuickActions from '../components/shared/QuickActions.jsx'
import TestimonialsSection from '../components/shared/TestimonialsSection.jsx'
import TrustSection from '../components/shared/TrustSection.jsx'

const HospitalMapSection = lazy(() => import('../components/shared/HospitalMapSection.jsx'))

function LandingPage() {
  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main>
        <HeroSection />
        <QuickActions />
        <AvailabilitySection />
        <EmergencySection />
        <ProcessSection />
        <Suspense fallback={<section id="nearby-hospitals" className="min-h-96 bg-[#fff9f9] px-5 py-20 text-center text-sm text-slate-500">Loading hospital map…</section>}>
          <HospitalMapSection />
        </Suspense>
        <MatchingSection />
        <CompatibilitySection />
        <CommunitySection />
        <ImpactSection />
        <TestimonialsSection />
        <FAQSection />
        <TrustSection />
      </main>
      <Footer />
    </div>
  )
}

export default LandingPage
