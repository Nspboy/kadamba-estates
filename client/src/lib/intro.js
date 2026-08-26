import { createContext, useContext } from 'react'

/**
 * Lives apart from IntroCurtain.jsx on purpose: a file that exports both a
 * component and a hook can't Fast Refresh, so editing the curtain would force a
 * full page reload — and a full reload is exactly what replays the curtain.
 */
export const IntroContext = createContext(true)

/**
 * True once the intro curtain has begun lifting. The hero holds its load
 * sequence until then, so the photograph unmasks *behind* the departing curtain
 * and the whole thing reads as one movement.
 *
 * Defaults to true, so any page without a curtain above it just plays.
 */
export const useIntroDone = () => useContext(IntroContext)
