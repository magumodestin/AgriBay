import { useEffect, useState } from 'react'
import { Button, Modal, Alert } from 'react-bootstrap'
import { GuestNavbar } from '../components/SiteNavbar.jsx'
import Footer from '../components/Footer.jsx'
import { HowItWorks, ForFarmers, ForBuyers, About, Contact } from '../components/Sections.jsx'
import { useAuth, homeForRole } from '../lib/auth.jsx'
import { privacyHTML, termsHTML } from '../data/policies.js'

// Put the APK in public/DownloadApp/ (Vite serves public/ from the site root)
const APK_URL = '/DownloadApp/AgriBay.apk'

function AndroidLogo() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 9h12v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 18z" />
      <path d="M6 8a6 6 0 0 1 12 0z" />
      <rect x="2.2" y="9" width="2.3" height="7" rx="1.15" />
      <rect x="19.5" y="9" width="2.3" height="7" rx="1.15" />
      <rect x="8.3" y="18" width="2.3" height="4" rx="1.15" />
      <rect x="13.4" y="18" width="2.3" height="4" rx="1.15" />
      <path d="M8 2.2l1.3 2M16 2.2l-1.3 2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <circle cx="9.5" cy="5.6" r=".8" fill="#fff" />
      <circle cx="14.5" cy="5.6" r=".8" fill="#fff" />
    </svg>
  )
}

function AppleLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.4 12.6c0-2.4 2-3.5 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.7 0-1.9-.9-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.8 2.5 3.1 2.5 1.2-.1 1.7-.8 3.2-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.3.9-1.3 1.3-2.6 1.3-2.7 0 0-2.5-1-2.5-3.8zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.900 1.1.1 2.1-.6 2.8-1.4z" />
    </svg>
  )
}

function WindowsLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="2.5" y="2.5" width="9" height="9" />
      <rect x="12.5" y="2.5" width="9" height="9" />
      <rect x="2.5" y="12.5" width="9" height="9" />
      <rect x="12.5" y="12.5" width="9" height="9" />
    </svg>
  )
}

export default function Home() {
  const { user, loading } = useAuth()
  const [popup, setPopup] = useState(null) // 'app' | 'privacy' | 'terms'
  const [loggedOut, setLoggedOut] = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem('farmlinkLoggedOut')) {
      sessionStorage.removeItem('farmlinkLoggedOut')
      setLoggedOut(true)
      const t = setTimeout(() => setLoggedOut(false), 6000)
      return () => clearTimeout(t)
    }
  }, [])

  // Signed-in users go straight to their own area, like the original home.html.
  useEffect(() => {
    if (!loading && user && !user._baseOnly) window.location.replace(homeForRole(user.role))
  }, [loading, user])

  return (
    <>
      {loggedOut && (
        <Alert variant="success" className="fl-notice shadow" onClose={() => setLoggedOut(false)} dismissible>
          You've been logged out. <a href="/login_register.html" className="alert-link">Log in again</a>
        </Alert>
      )}
      <GuestNavbar />

      <section id="hero" className="fl-cover">
        <div className="fl-cover-inner">
          <h1>Fresh from the farm,<br />direct to you</h1>
          <p>
            AgriBay connects farmers directly with buyers — no middlemen, fair prices for growers, fresher products for everyone.
            Create an account to start browsing, selling or arranging delivery.
          </p>
          <div className="fl-cover-btns">
            <a href="/login_register.html" className="fl-btn-green">Sign Up Free</a>
            <a href="/login_register.html" className="fl-btn-white">Log In</a>
            <a
              href="#download-app"
              className="fl-btn-android"
              onClick={(e) => { e.preventDefault(); setPopup('app') }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
              </svg>
              Download App for Android
            </a>
          </div>
          <a href="/browse-Product.html" className="fl-guest-link">Just want to look around? Browse products as a guest →</a>
        </div>
        <div className="fl-cover-img">
          <img src="/imgs/project.png" alt="Fresh farm produce" />
        </div>
      </section>

      <HowItWorks />
      <ForFarmers cta />
      <ForBuyers />
      <About />
      <Contact cta />
      <Footer onPolicy={setPopup} />

      <Modal show={popup === 'app'} onHide={() => setPopup(null)} centered dialogClassName="app-modal" contentClassName="app-modal-content">
        <div className="app-modal-head">
          <span className="app-modal-kicker">AgriBay Applications</span>
          <h2>AgriBay, wherever you go.</h2>
          <p>Choose your device and start connecting with AgriBay.</p>
          <button type="button" className="app-modal-x" aria-label="Close" onClick={() => setPopup(null)}>&times;</button>
        </div>

        <div className="app-modal-body">
          <div className="app-os-card app-os-live">
            <div className="app-os-icon"><AndroidLogo /></div>
            <div className="app-os-info">
              <h3>Android <span className="app-badge app-badge-live">Available now</span></h3>
              <p>Get the AgriBay mobile experience on your Android device.</p>
              <a href={APK_URL} download className="app-dl-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12" /><path d="M7 11l5 5 5-5" /><path d="M5 20h14" /></svg>
                Download APK
              </a>
            </div>
          </div>

          <div className="app-os-card">
            <div className="app-os-icon"><AppleLogo /></div>
            <div className="app-os-info">
              <h3>Apple <span className="app-badge">Coming soon</span></h3>
              <p>An iPhone and iPad version of AgriBay is in development.</p>
            </div>
          </div>

          <div className="app-os-card">
            <div className="app-os-icon"><WindowsLogo /></div>
            <div className="app-os-info">
              <h3>Windows <span className="app-badge">Coming soon</span></h3>
              <p>A desktop version of AgriBay is coming soon.</p>
            </div>
          </div>
        </div>

        <div className="app-modal-foot">
          <span>AgriBay — Farmers. Buyers. Connected.</span>
          <button type="button" onClick={() => setPopup(null)}>Close</button>
        </div>
      </Modal>

      <Modal show={popup === 'privacy' || popup === 'terms'} onHide={() => setPopup(null)} centered scrollable>
        <Modal.Header closeButton />
        <Modal.Body dangerouslySetInnerHTML={{ __html: popup === 'privacy' ? privacyHTML : termsHTML }} />
        <Modal.Footer><Button className="btn-fl w-100" onClick={() => setPopup(null)}>Okay, I Understand</Button></Modal.Footer>
      </Modal>
    </>
  )
}
