import { useState } from 'react'
import { Button, Input } from '@/design-system'
import { siteContent } from '@/data/siteContent'
import { SiteSection } from './SiteSection'

export function ContactSection() {
  const { contact } = siteContent
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <SiteSection id="contact-section" number="05" title="CONTACT" className="!mb-16">
      <div className="bg-cream rounded-[var(--radius-cta)] p-8 lg:p-12 overflow-hidden">
        <p className="text-text-on-light text-[12px] font-medium mb-10">
          {contact.eyebrow}
        </p>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          <div>
            <h2 className="text-text-on-light text-[36px] lg:text-[52px] font-semibold leading-tight">
              {contact.heading[0]}
              <br />
              {contact.heading[1]}
            </h2>
            <p className="text-text-muted-on-light text-[15px] lg:text-[17px] mt-6 max-w-[480px]">
              {contact.description}
            </p>
            <Button variant="inverse" className="mt-10 hidden lg:inline-flex">
              START A CONVERSATION →
            </Button>
          </div>

          <form className="contact-form space-y-4" onSubmit={handleSubmit}>
            <Input
              variant="onLight"
              label="Name"
              name="name"
              placeholder="Your name"
              required
            />
            <Input
              variant="onLight"
              label="Email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
            />
            <div className="w-full">
              <label
                htmlFor="message"
                className="block text-text-muted-on-light text-[12px] font-medium mb-2"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                required
                placeholder="Tell me about your idea…"
                className="w-full bg-cream/30 border border-border/40 rounded-[var(--radius-inner)] px-4 py-3 text-text-on-light text-[14px] leading-normal placeholder:text-text-muted-on-light focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent resize-none"
              />
            </div>
            <Button type="submit" variant="inverse" fullWidth className="mt-2">
              {submitted ? 'MESSAGE SENT ✓' : contact.submitLabel}
            </Button>
          </form>
        </div>
      </div>
    </SiteSection>
  )
}
