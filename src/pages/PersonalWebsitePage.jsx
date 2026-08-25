import {
  AvatarHero,
  ContactSection,
  GlobalFooter,
  PortfolioGallery,
  ResumeTimeline,
  SocialStrip,
} from '@/components/personal-website'

export function PersonalWebsitePage() {
  return (
    <div className="min-h-screen bg-bg">
      <main className="mx-auto max-w-[1200px] px-6 lg:px-[120px] py-12 lg:py-16">
        <AvatarHero />
        <SocialStrip />
        <ResumeTimeline />
        <PortfolioGallery />
        <ContactSection />
        <GlobalFooter />
      </main>
    </div>
  )
}
