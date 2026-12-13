import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'
import Homepage    from './pages/Homepage'
const Spark = lazy(() => import('./pages/Spark'))
const Contact = lazy(() => import('./pages/Contact'))
const AiProviders = lazy(() => import('./pages/AiProviders'))
const Journey = lazy(() => import('./pages/Journey'))
const Community = lazy(() => import('./pages/Community'))
const Waitlist = lazy(() => import('./pages/Waitlist'))
const YATI = lazy(() => import('./pages/yAtI'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'))
const Terms = lazy(() => import('./pages/Terms'))
const Login = lazy(() => import('./pages/Login'))
const YatiFlow = lazy(() => import('./pages/YatiFlow'))
const SparkY = lazy(() => import('./pages/SparkY'))
const ThreadOnePage = lazy(() => import('./pages/ThreadProduct').then((m) => ({ default: m.ThreadOnePage })))
const ThreadMaxPage = lazy(() => import('./pages/ThreadProduct').then((m) => ({ default: m.ThreadMaxPage })))
const BrandCampaign = lazy(() => import('./pages/BrandCampaign'))
const Order = lazy(() => import('./pages/Order'))
const Checkout = lazy(() => import('./pages/Checkout'))
const OrderConfirmed = lazy(() => import('./pages/OrderConfirmed'))
const Unsubscribe = lazy(() => import('./pages/Unsubscribe'))
const AuthAction = lazy(() => import('./pages/AuthAction'))
const Returns = lazy(() => import('./pages/Returns'))
const DeleteAccountPage = lazy(() => import('./pages/DeleteAccountPage'))
const AppSetup = lazy(() => import('./pages/AppSetup'))
const QrMaker = lazy(() => import('./pages/QrMaker'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const PlanPage = lazy(() => import('./pages/PlanPage'))
const AgentsPage = lazy(() => import('./pages/dashboard/AgentsPage'))
const ContactsPage = lazy(() => import('./pages/dashboard/ContactsPage'))
const InboxHub = lazy(() => import('./pages/dashboard/InboxHub'))
const DealsPage = lazy(() => import('./pages/dashboard/DealsPage'))
const MeetingsPage = lazy(() => import('./pages/dashboard/MeetingsPage'))
const SettingsPage = lazy(() => import('./pages/dashboard/SettingsPage'))
const HelpPage = lazy(() => import('./pages/dashboard/HelpPage'))
const AdminOrdersPage = lazy(() => import('./pages/dashboard/AdminOrdersPage'))
import { AuthProvider, RequireAuth, RequireLevel } from './lib/auth'
import AccountGate from './components/dashboard/AccountGate'
import { ChatProvider } from './lib/chatContext'
import { CartProvider } from './lib/cart'
import { FLAGS } from './lib/catalog'
import SessionExpiredDialog from './components/SessionExpiredDialog'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

// Client-side fallback for the old campaign URL (the 301 itself is set in vercel.json / _redirects).
/** Old Drafts links open the Drafts tab of Inbox, keeping ?draft=<id>. */
function DraftsRedirect() {
  const { search } = useLocation()
  const q = new URLSearchParams(search)
  q.set('tab', 'drafts')
  return <Navigate to={`/dashboard/inbox?${q.toString()}`} replace />
}

function RedirectKeepQuery({ to }) {
  const { search, hash } = useLocation()
  return <Navigate to={to + search + hash} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <ChatProvider>
      <CartProvider>
        <ScrollToTop />
        <AccountGate />
        <Suspense fallback={<div className="min-h-screen bg-brand-bg" />}>
        <Routes>
          <Route path="/"             element={<Homepage />}    />
          <Route path="/wearables"    element={<RedirectKeepQuery to="/yati-flow" />} />
          <Route path="/spark"        element={<Spark />}       />
          <Route path="/contact"      element={<Contact />}     />
          {/* App Store support URL */}
          <Route path="/support"      element={<Contact path="/support" />} />
          {/* Founder OS and the Digital C-Suite became Spark (Dec 2026). The 301s are in vercel.json / _redirects. */}
          <Route path="/agents"       element={<RedirectKeepQuery to="/spark" />} />
          <Route path="/journey"      element={<Journey />}     />
          <Route path="/community"    element={<Community />}   />
          <Route path="/waitlist"     element={<Waitlist />}    />
          {/* PARKED until the ring and store launch: pages kept in src/pages (SignalRing, EarlyAccess, Order, Checkout).
              To bring back: restore the lazy imports, swap these redirects for the routes, re-add <CartDrawer /> and the nav cart button. */}
          <Route path="/signal-ring"  element={<RedirectKeepQuery to="/yati-flow" />} />
          <Route path="/early-access" element={<RedirectKeepQuery to="/yati-flow" />} />
          {/* /order stays redirected until VITE_ORDERS_ENABLED=true is set in the host env. Checkout needs VITE_ORDERS_OPEN as well. */}
          <Route path="/order"        element={FLAGS.ordersEnabled ? <Order /> : <RedirectKeepQuery to="/yati-flow" />} />
          <Route path="/checkout"     element={FLAGS.ordersEnabled ? <Checkout /> : <RedirectKeepQuery to="/yati-flow" />} />
          <Route path="/order/confirmed" element={FLAGS.ordersEnabled ? <OrderConfirmed /> : <RedirectKeepQuery to="/yati-flow" />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/delete-account" element={<DeleteAccountPage />} />
          <Route path="/app" element={<AppSetup />} />
          <Route path="/app/qr" element={<QrMaker />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />
          <Route path="/yAtI" element={<YATI />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          {/* Linked from the AI consent screen (App Store 5.1.2(i)) */}
          <Route path="/ai-providers" element={<AiProviders />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/founder-os" element={<RedirectKeepQuery to="/spark" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/auth/action" element={<AuthAction />} />
          <Route path="/start" element={<BrandCampaign />} />
          {/* Parked: its CTA goes to /login. Back to this element when the CRM campaign resumes. */}
          <Route path="/sales-agent" element={<RedirectKeepQuery to="/start" />} />
          <Route path="/yati-flow" element={<YatiFlow />} />
          <Route path="/spark-y" element={<SparkY />} />
          <Route path="/thread-one" element={<ThreadOnePage />} />
          <Route path="/thread-max" element={<ThreadMaxPage />} />
          <Route path="/pendant" element={<RedirectKeepQuery to="/yati-flow" />} />
          <Route path="/signup" element={<Navigate to="/login" replace />} />
          <Route path="/forgot-password" element={<Navigate to="/login" replace />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/plan"
            element={
              <RequireAuth>
                <PlanPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <RequireAuth>
                <AdminOrdersPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/spark"
            element={
              <RequireAuth>
                <RequireLevel level="spark">
                  <AgentsPage />
                </RequireLevel>
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/contacts"
            element={
              <RequireAuth>
                <RequireLevel level="spark">
                  <ContactsPage />
                </RequireLevel>
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/inbox"
            element={
              <RequireAuth>
                <InboxHub />
              </RequireAuth>
            }
          />
          <Route path="/dashboard/drafts" element={<DraftsRedirect />} />
          <Route
            path="/dashboard/deals"
            element={
              <RequireAuth>
                <RequireLevel level="spark">
                  <DealsPage />
                </RequireLevel>
              </RequireAuth>
            }
          />
          {/* Recorder-pen meetings: every signed-in user, no Founder OS needed */}
          <Route
            path="/dashboard/meetings"
            element={
              <RequireAuth>
                <MeetingsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/help"
            element={
              <RequireAuth>
                <HelpPage />
              </RequireAuth>
            }
          />
          <Route
            path="/dashboard/settings"
            element={
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            }
          />
        </Routes>
        </Suspense>
        {/* <CartDrawer /> hidden until checkout launches */}
        <SessionExpiredDialog />
      </CartProvider>
      </ChatProvider>
    </AuthProvider>
  )
}
