import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

import { site } from '../site.config.js'
import { SmartImage } from '../components/SmartImage.jsx'
import { Reveal } from '../components/motion/Reveal.jsx'
import { SplitLine, SplitLineInView } from '../components/motion/SplitLine.jsx'

/** The one process on the site that genuinely is a sequence, so it is numbered. */
const STAGES = [
  {
    title: 'You tell us the stretch',
    body: 'Town, budget, and whether you are living in it or letting it. That last one changes the answer more than the budget does.',
  },
  {
    title: 'We shortlist from what we have walked',
    body: 'Usually two houses, sometimes none. If we have nothing honest to show you, we say so and call when something arrives.',
  },
  {
    title: 'We visit in the worst weather available',
    body: 'A coastal house in February tells you nothing. If you can wait for a wet week in July, wait — you will learn where the water goes.',
  },
  {
    title: 'We read the papers before you fall in love',
    body: 'Khata, mutation, conversion order, CRZ setback where it applies. We would rather lose a sale at this stage than at the sub-registrar.',
  },
  {
    title: 'You buy, or you do not',
    body: 'We are paid on completion, which means we have every reason to talk you out of the wrong house and none to rush you into it.',
  },
]

export function Approach() {
  const imageRef = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ['start end', 'end start'],
  })
  // The site's only parallax. One is a choice; five is a tic.
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-8%', '8%'])

  return (
    <>
      <header className="px-6 pt-36 pb-16 sm:px-10 lg:pt-44">
        <div className="mx-auto max-w-7xl">
          <p className="eyebrow">How we work</p>
          <h1 className="mt-5 max-w-4xl text-5xl sm:text-6xl lg:text-7xl">
            <SplitLine i={0}>We would rather</SplitLine>
            <SplitLine i={1}>
              lose the <span className="font-display italic text-brass">sale</span>
            </SplitLine>
          </h1>
          <p className="mt-8 max-w-xl text-base leading-[1.8] text-shell-dim">
            {site.name} has sold houses on this coast since {site.founded}. In that time the
            single most expensive mistake we have watched buyers make is falling for a house in
            January and discovering its drainage in July.
          </p>
        </div>
      </header>

      <section ref={imageRef} className="relative h-[46svh] overflow-hidden sm:h-[62svh]">
        <motion.div className="absolute inset-0 h-[118%] -top-[9%]" style={{ y }}>
          <SmartImage
            src="https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=2000&q=80"
            alt="The Arabian Sea breaking on the Karnataka shore under monsoon cloud"
            sizes="100vw"
            className="h-full w-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,15,18,0.85)_0%,rgba(10,15,18,0.15)_50%,rgba(10,15,18,0.75)_100%)]" />
      </section>

      <section className="px-6 py-24 sm:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-2xl text-4xl sm:text-5xl">
            <SplitLineInView i={0}>Five steps,</SplitLineInView>
            <SplitLineInView i={1}>
              in <span className="font-display italic text-brass">order</span>
            </SplitLineInView>
          </h2>

          <ol className="mt-16 border-t border-ink-line">
            {STAGES.map((stage, i) => (
              <Reveal key={stage.title} i={i} as="li" className="border-b border-ink-line">
                <div className="grid gap-4 py-8 sm:grid-cols-[4rem_1fr] sm:gap-8 lg:grid-cols-[6rem_18rem_1fr]">
                  <p className="figures text-sm text-brass">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className="text-2xl leading-tight text-shell">{stage.title}</h3>
                  <p className="max-w-xl text-sm leading-[1.85] text-shell-dim">{stage.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-ink-line px-6 py-24 sm:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <p className="eyebrow">Next</p>
            <h2 className="mt-4 text-4xl sm:text-5xl">
              Start with the <span className="font-display italic text-brass">nine</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-shell-dim">
              Everything we hold is on one page, with the problems written into the listings.
            </p>
            <Link
              to="/properties"
              className="figures group relative mt-9 inline-block overflow-hidden border border-brass px-6 py-3.5 text-xs tracking-[0.22em] text-brass uppercase transition-colors duration-500 hover:text-ink"
            >
              <span className="absolute inset-0 -translate-y-full bg-brass transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0" />
              <span className="relative">See the properties</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
