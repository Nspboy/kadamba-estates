import { site } from '../site.config.js'
import { EnquiryForm } from '../components/EnquiryForm.jsx'
import { Reveal } from '../components/motion/Reveal.jsx'
import { SplitLine } from '../components/motion/SplitLine.jsx'

export function Contact() {
  return (
    <section className="px-5 pt-28 pb-16 sm:px-10 sm:pt-36 sm:pb-24 lg:pt-44">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="mt-4 text-[clamp(2.55rem,11vw,3.5rem)] sm:mt-5 sm:text-6xl">
            <SplitLine i={0}>Reach the</SplitLine>
            <SplitLine i={1}>
              <span className="font-display italic text-brass">desk</span>
            </SplitLine>
          </h1>

          <Reveal className="mt-8 space-y-8 sm:mt-12 sm:space-y-10">
            <div>
              <p className="eyebrow">Directly</p>
              <ul className="mt-4 space-y-2.5 text-base">
                <li>
                  <a
                    href={`mailto:${site.contact.email}`}
                    className="link-wipe inline-block py-0.5 text-shell-dim hover:text-shell"
                  >
                    {site.contact.email}
                  </a>
                </li>
                <li>
                  <a
                    href={site.contact.phoneHref}
                    className="link-wipe figures inline-block py-0.5 text-shell-dim hover:text-shell"
                  >
                    {site.contact.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={site.contact.whatsapp}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="link-wipe inline-block py-0.5 text-shell-dim hover:text-shell"
                  >
                    WhatsApp, same number
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="eyebrow">Office</p>
              <address className="mt-4 space-y-1 text-base text-shell-dim not-italic">
                {site.contact.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <p className="figures mt-4 text-xs text-shell-dim/70">{site.contact.hours}</p>
            </div>

            <div className="border-t border-ink-line pt-6 sm:pt-8">
              <p className="text-sm leading-relaxed text-shell-dim">
                Visiting the office is welcome but rarely necessary. We would rather meet you at
                the gate of whichever house you are curious about.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal i={1} className="border border-ink-line bg-ink-raised/40 p-5 sm:p-10">
          <h2 className="text-3xl">Send us the brief</h2>
          <p className="mt-3 mb-7 text-sm leading-relaxed text-shell-dim sm:mb-8">
            Someone reads every enquiry the same working day.
          </p>
          <EnquiryForm />
        </Reveal>
      </div>
    </section>
  )
}
