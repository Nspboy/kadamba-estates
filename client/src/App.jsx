import { AnimatePresence } from 'motion/react'
import { Route, Routes, useLocation, useOutlet, useParams } from 'react-router-dom'

import { useLenis } from './lib/useLenis.js'
import { Nav } from './components/layout/Nav.jsx'
import { Footer } from './components/layout/Footer.jsx'
import { ScrollProgress } from './components/layout/ScrollProgress.jsx'
import { PageTransition } from './components/layout/PageTransition.jsx'
import { IntroCurtain } from './components/layout/IntroCurtain.jsx'

import { Home } from './pages/Home.jsx'
import { Properties } from './pages/Properties.jsx'
import { PropertyDetail } from './pages/PropertyDetail.jsx'
import { Approach } from './pages/Approach.jsx'
import { Contact } from './pages/Contact.jsx'
import { NotFound } from './pages/NotFound.jsx'

import { AuthProvider } from './admin/AuthContext.jsx'
import { RequireAuth } from './admin/RequireAuth.jsx'
import { AdminShell } from './admin/AdminShell.jsx'
import { Login } from './admin/Login.jsx'
import { Listings } from './admin/Listings.jsx'
import { PropertyForm } from './admin/PropertyForm.jsx'
import { Enquiries } from './admin/Enquiries.jsx'

/**
 * Public chrome. Nav and Footer sit outside AnimatePresence so they never
 * remount — only the routed page crossfades.
 *
 * useOutlet() rather than <Outlet/> on purpose: Outlet reads the *current*
 * match, so the page on its way out would render the incoming page's content
 * mid-fade. Capturing the element keeps the exiting copy intact.
 */
function SiteLayout() {
  const location = useLocation()
  const outlet = useOutlet()

  return (
    <>
      <ScrollProgress />
      <Nav />
      <main id="main">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>{outlet}</PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
    </>
  )
}

/**
 * /listings/new and /listings/:id are the same component, so React keeps the
 * mounted instance — and its half-filled state — when you go from editing one
 * listing to creating another. Keying on the id forces a fresh form.
 */
function KeyedPropertyForm() {
  const { id } = useParams()
  return <PropertyForm key={id ?? 'new'} />
}

export function App() {
  useLenis()

  return (
    <AuthProvider>
      <IntroCurtain>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="properties" element={<Properties />} />
            <Route path="properties/:slug" element={<PropertyDetail />} />
            <Route path="approach" element={<Approach />} />
            <Route path="contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="admin">
            <Route index element={<Login />} />
            <Route element={<RequireAuth />}>
              <Route element={<AdminShell />}>
                <Route path="listings" element={<Listings />} />
                <Route path="listings/new" element={<KeyedPropertyForm />} />
                <Route path="listings/:id" element={<KeyedPropertyForm />} />
                <Route path="enquiries" element={<Enquiries />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </IntroCurtain>
    </AuthProvider>
  )
}
