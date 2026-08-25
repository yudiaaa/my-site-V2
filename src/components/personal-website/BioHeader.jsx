import { useState } from 'react'
import { siteContent } from '@/data/siteContent'
import { SiteSection } from './SiteSection'

export function BioHeader() {
  const { profile } = siteContent

  return (
    <SiteSection id="bio-header" number="02" title="BIO">
      <div className="max-w-[880px]">
        <p className="text-accent text-[13px] font-medium mb-6">{profile.eyebrow}</p>
        <h1 className="display-name text-text-primary text-[40px] sm:text-[52px] lg:text-[66px] font-semibold leading-[1.05] tracking-tight">
          {profile.tagline}
        </h1>
        <p className="tagline text-text-muted text-[16px] lg:text-[18px] mt-6 max-w-[720px] leading-relaxed">
          {profile.bio}
        </p>
        <p className="display-name text-text-primary text-[14px] font-semibold mt-10">
          {profile.name}
          <span className="text-text-muted font-medium"> / {profile.role}</span>
        </p>
      </div>
    </SiteSection>
  )
}
