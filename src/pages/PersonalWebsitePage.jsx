import {
  AvatarHero,
  BioHeader,
  ContactSection,
  GlobalFooter,
  GuestBoard,
  PortfolioGallery,
  ResumeTimeline,
  SiteAuth,
  SocialStrip,
} from '@/components/personal-website'

export function PersonalWebsitePage() {
  return (
    <div className="min-h-screen bg-bg">
      <GuestBoard />
      <SiteAuth />
      <main className="mx-auto max-w-[1200px] px-6 lg:px-[120px] py-12 lg:py-16">
        <AvatarHero />
        <BioHeader />
        <SocialStrip />
        <ResumeTimeline />
        <PortfolioGallery />
        <ContactSection />
        <GlobalFooter />
      </main>
    </div>
  )
}
