import { Suspense } from "react"
import { HeroSection } from "@/components/hero-section"
import { GuestStarsSection } from "@/components/guest-stars-section"
import { VenueInfoSection } from "@/components/venue-info-section"
import { TicketFormSection } from "@/components/ticket-form-section"

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse text-lg">Loading...</div>
    </div>
  )
}

export default function Home() {
  return (
    <main className="min-h-screen">
      <Suspense fallback={<LoadingFallback />}>
        <HeroSection />
        <GuestStarsSection />
        <VenueInfoSection />
        <TicketFormSection />
      </Suspense>
    </main>
  )
}
