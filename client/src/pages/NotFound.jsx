import { Link } from 'react-router-dom'
import { SplitLine } from '../components/motion/SplitLine.jsx'

export function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col justify-center px-5 pt-24 pb-16 sm:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 max-w-2xl text-[clamp(2.4rem,10.5vw,3.5rem)] sm:mt-5 sm:text-7xl">
          <SplitLine i={0}>No house at</SplitLine>
          <SplitLine i={1}>
            this <span className="font-display italic text-brass">address</span>
          </SplitLine>
        </h1>
        <p className="mt-6 max-w-md text-sm leading-relaxed text-shell-dim">
          The listing may have sold and been taken down, or the link may have lost a character on
          the way here.
        </p>
        <Link
          to="/properties"
          className="link-wipe figures mt-8 inline-block py-1 text-xs tracking-[0.2em] text-brass uppercase sm:mt-9"
        >
          Back to the nine
        </Link>
      </div>
    </section>
  )
}
