import { useEffect, useState } from 'react'
import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

import { supabase } from './lib/supabase'

function Home() {
  return (
    <div className="page">
      <section className="player-header">
        <p className="eyebrow">PLAYER DNA</p>

        <h1>MUKH</h1>

        <div className="player-meta">
          <span>POINT GUARD</span>
          <span>•</span>
          <span>Floor General + Slasher</span>
        </div>

        <p className="current-focus">
          Current focus: <strong>Weak-Hand Control</strong>
        </p>

        <p className="development-note">
          Development data shown for interface testing.
        </p>
      </section>

      <section className="dashboard-grid">
        <article className="card">
          <p className="card-label">PLAYER LEVEL</p>

          <div className="level-row">
            <h2>LEVEL 12</h2>
            <span>2,840 / 3,200 XP</span>
          </div>

          <div className="progress-track">
            <div className="progress-fill" />
          </div>

          <div className="stat-row">
            <div>
              <span>Current Streak</span>
              <strong>8 Days</strong>
            </div>

            <div>
              <span>Weekly Goal</span>
              <strong>3 / 4 Workouts</strong>
            </div>
          </div>
        </article>

        <article className="card">
          <p className="card-label">THIS WEEK</p>

          <div className="weekly-stats">
            <div>
              <strong>3 / 4</strong>
              <span>Workouts</span>
            </div>

            <div>
              <strong>142</strong>
              <span>Minutes</span>
            </div>

            <div>
              <strong>+480</strong>
              <span>XP</span>
            </div>
          </div>
        </article>
      </section>

      <section className="training-card">
        <div className="training-header">
          <div>
            <p className="card-label">TODAY&apos;S TRAINING</p>
            <h2>Weak-Hand Control</h2>
          </div>

          <span className="duration">45 MIN</span>
        </div>

        <div className="drill-list">
          <Drill
            name="Weak-Hand Pound Series"
            category="Ball Handling"
            duration="8 min"
          />

          <Drill
            name="Cross → Retreat Combo"
            category="Ball Handling"
            duration="10 min"
          />

          <Drill
            name="Between-the-Legs Stationary"
            category="Ball Handling"
            duration="8 min"
          />
        </div>

        <div className="recommendation">
          <p className="card-label">
            WHY SHOTDNA RECOMMENDS THIS
          </p>

          <p>
            Your primary position is Point Guard and improving
            weak-hand control is one of your current development
            priorities.
          </p>
        </div>

        <button className="primary-button">
          START WORKOUT
        </button>
      </section>
    </div>
  )
}

function Drill({ name, category, duration }) {
  return (
    <div className="drill">
      <div>
        <h3>{name}</h3>

        <p>
          {category} • {duration}
        </p>
      </div>

      <button className="secondary-button">
        START
      </button>
    </div>
  )
}

function PlaceholderPage({
  title,
  subtitle,
  notice,
}) {
  return (
    <div className="page">
      <p className="eyebrow">SHOTDNA</p>

      <h1>{title}</h1>

      <p className="page-subtitle">
        {subtitle}
      </p>

      <div className="placeholder-card">
        <p>
          {notice ||
            'This section will be built in a later development phase.'}
        </p>
      </div>
    </div>
  )
}

function LoadingScreen() {
  return (
    <div className="auth-page">
      <div className="auth-loading">
        <div className="brand-mark">S</div>

        <p>Loading SHOTDNA...</p>
      </div>
    </div>
  )
}

function ProtectedRoute({
  session,
  children,
}) {
  if (!session) {
    return <Navigate to="/login" replace />
  }

  return children
}

function PublicOnlyRoute({
  session,
  children,
}) {
  if (session) {
    return <Navigate to="/home" replace />
  }

  return children
}

export default function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    async function loadSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      setSession(session)
      setAuthLoading(false)
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession)
        setAuthLoading(false)
      },
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  if (authLoading) {
    return <LoadingScreen />
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute session={session}>
            <Login />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/signup"
        element={
          <PublicOnlyRoute session={session}>
            <Signup />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/forgot-password"
        element={
          <PublicOnlyRoute session={session}>
            <ForgotPassword />
          </PublicOnlyRoute>
        }
      />

      <Route
        path="/reset-password"
        element={
          <ResetPassword />
        }
      />

      <Route
        element={
          <ProtectedRoute session={session}>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <Navigate
              to="/home"
              replace
            />
          }
        />

        <Route
          path="/home"
          element={<Home />}
        />

        <Route
          path="/train"
          element={
            <PlaceholderPage
              title="Train"
              subtitle="Explore basketball drills and personalized training."
            />
          }
        />

        <Route
          path="/plan"
          element={
            <PlaceholderPage
              title="My Development Plan"
              subtitle="Your weekly basketball development schedule."
            />
          }
        />

        <Route
          path="/analyze"
          element={
            <PlaceholderPage
              title="Analyze"
              subtitle="Computer-vision performance analysis."
              notice="The SHOTDNA analysis engine is not connected yet."
            />
          }
        />

        <Route
          path="/progress"
          element={
            <PlaceholderPage
              title="Progress"
              subtitle="Track your basketball development over time."
            />
          }
        />

        <Route
          path="/leaderboards"
          element={
            <PlaceholderPage
              title="Leaderboards"
              subtitle="Compare training progress across the SHOTDNA community."
            />
          }
        />

        <Route
          path="/challenges"
          element={
            <PlaceholderPage
              title="Challenges"
              subtitle="Structured basketball development challenges."
            />
          }
        />

        <Route
          path="/profile"
          element={
            <PlaceholderPage
              title="Player Profile"
              subtitle="Manage your Player DNA and training preferences."
            />
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={session ? '/home' : '/login'}
            replace
          />
        }
      />
    </Routes>
  )
}