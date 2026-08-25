import {
  AvatarHero,
  ContactSection,
  GlobalFooter,
  GuestBoard,
  PortfolioGallery,
  SiteAuth,
} from '@/components/personal-website'

export function PersonalWebsitePage() {
  return (
    <div className="min-h-screen bg-bg">
      <GuestBoard />
      <SiteAuth />
      <AvatarHero />
      <main className="mx-auto max-w-[1200px] px-6 lg:px-[120px] pt-10 pb-16 lg:pt-14 lg:pb-24">
        <PortfolioGallery />
        <ContactSection />
      </main>
      <GlobalFooter />
    </div>
  )
}
