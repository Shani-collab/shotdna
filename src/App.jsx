import {
  useEffect,
  useState,
} from 'react'

import {
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'

import AppLayout from './components/layout/AppLayout'

import Login from './pages/auth/Login'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import MfaChallenge from './pages/auth/MfaChallenge'

import Onboarding from './pages/onboarding/Onboarding'

import ProfileHub from './pages/profile/ProfileHub'

import Optimizing from './pages/optimization/Optimizing'

import { supabase } from './lib/supabase'

import {
  applyTheme,
} from './lib/theme'

function Home({
  profile,
  session,
  onProfileUpdated,
}) {
  const navigate =
    useNavigate()

  const name =
    profile
      ?.display_name ||
    profile
      ?.username ||
    'PLAYER'

  const position =
    profile
      ?.primary_position ||
    'BASKETBALL PLAYER'

  const archetype =
    profile
      ?.development_archetype ||
    'DEVELOPING PLAYER'

  const focus =
    profile
      ?.ai_focus_summary ||
    profile
      ?.priorities?.[0] ||
    'Complete Basketball Development'

  const playstyle =
    profile
      ?.playstyles?.length
      ? profile
          .playstyles
          .slice(0, 2)
          .join(' + ')
      : null

  const [
    undoSnapshot,
    setUndoSnapshot,
  ] = useState(null)

  const [
    access,
    setAccess,
  ] = useState(null)

  const [
    now,
    setNow,
  ] = useState(
    Date.now(),
  )

  const [
    restoring,
    setRestoring,
  ] = useState(false)

  const [
    restoreMessage,
    setRestoreMessage,
  ] = useState('')

  const [
    restoreError,
    setRestoreError,
  ] = useState('')

  useEffect(() => {
    if (
      session?.user?.id
    ) {
      loadUndoState()
    }
  }, [
    session?.user?.id,
    profile
      ?.personalization_data
      ?.last_reoptimized_at,
  ])

  useEffect(() => {
    if (
      !undoSnapshot
    ) {
      return undefined
    }

    const interval =
      window.setInterval(
        () => {
          setNow(
            Date.now(),
          )
        },
        1000,
      )

    return () =>
      window.clearInterval(
        interval,
      )
  }, [
    undoSnapshot
      ?.id,
  ])

  async function loadUndoState() {
    if (!session?.user?.id) {
      setUndoSnapshot(null)
      return
    }

    const [
      snapshotResult,
      accessResult,
    ] = await Promise.all([
      supabase
        .from(
          'optimization_snapshots',
        )
        .select(
          'id, tier_at_creation, source, created_at, free_revert_until, restored_at, restore_consumed_credit, optimization_snapshot',
        )
        .eq(
          'user_id',
          session.user.id,
        )
        .is(
          'restored_at',
          null,
        )
        .order(
          'created_at',
          { ascending: false },
        )
        .limit(1)
        .maybeSingle(),

      supabase.rpc(
        'get_my_shotdna_access',
      ),
    ])

    if (
      snapshotResult.error
    ) {
      console.error(
        'Could not load optimization reset snapshot:',
        snapshotResult.error,
      )
    }

    if (
      accessResult.error
    ) {
      console.error(
        'Could not load SHOTDNA access:',
        accessResult.error,
      )
    }

    setUndoSnapshot(
      snapshotResult.data ||
      null,
    )

    setAccess(
      accessResult.data ||
      null,
    )

    setNow(
      Date.now(),
    )
  }

  async function restorePreviousOptimization() {
    if (
      !undoSnapshot
    ) {
      return
    }

    const free =
      isFreeUndo(
        undoSnapshot,
        now,
      )

    if (
      !free
    ) {
      const confirmed =
        window.confirm(
          'Your free reset window has expired. Resetting to this exact previous optimization will use 1 re-optimization credit. Continue?',
        )

      if (
        !confirmed
      ) {
        return
      }
    }

    setRestoring(true)
    setRestoreError('')
    setRestoreMessage('')

    const {
      data,
      error,
    } =
      await supabase
        .functions
        .invoke(
          'restore-optimization',
          {
            body: {
              snapshot_id:
                undoSnapshot.id,
            },
          },
        )

    if (
      error
    ) {
      console.error(
        'Optimization restore failed:',
        error,
      )

      const message =
        await getFunctionErrorMessage(
          error,
        )

      setRestoreError(
        message,
      )

      setRestoring(false)
      return
    }

    if (
      !data?.success
    ) {
      setRestoreError(
        data?.error ||
          'Could not restore the previous optimization.',
      )

      setRestoring(false)
      return
    }

    if (
      onProfileUpdated
    ) {
      await onProfileUpdated()
    }

    await loadUndoState()

    setRestoreMessage(
      data
        .free_restore
        ? 'Optimization reset for free.'
        : 'Optimization reset exactly. 1 re-optimization credit was used.',
    )

    setRestoring(false)
  }

  const freeUndo =
    undoSnapshot
      ? isFreeUndo(
          undoSnapshot,
          now,
        )
      : false

  const undoRemaining =
    undoSnapshot
      ? Math.max(
          new Date(
            undoSnapshot
              .free_revert_until,
          ).getTime() -
            now,
          0,
        )
      : 0

  const previousArchetype =
    undoSnapshot
      ?.optimization_snapshot
      ?.development_archetype ||
    'Previous Player DNA'

  return (
    <div className="page">

      <section className="player-header">

        <p className="eyebrow">
          PLAYER DNA
        </p>

        <h1>
          {name.toUpperCase()}
        </h1>

        <div className="player-meta">

          <span>
            {position.toUpperCase()}
          </span>

          <span>•</span>

          <span>
            {archetype}
          </span>

        </div>

        {playstyle && (
          <p className="development-note">
            {playstyle}
          </p>
        )}

        <p className="current-focus">

          Current focus:{' '}

          <strong>
            {focus}
          </strong>

        </p>

        <button
          type="button"

          className="secondary-button"

          onClick={() =>
            navigate(
              '/profile?tab=plans',
            )
          }

          style={{
            marginTop:
              '12px',
          }}
        >
          VIEW MY PLAN TIER
        </button>

      </section>

      {restoreMessage && (
        <div className="preferences-message success">
          {restoreMessage}
        </div>
      )}

      {restoreError && (
        <div className="preferences-message error">
          {restoreError}
        </div>
      )}

      {undoSnapshot && (
        <section
          className="card"

          style={{
            marginBottom:
              '18px',
            border:
              '1px solid var(--accent-border)',
          }}
        >

          <p className="card-label">
            RESET OPTIMIZATION AVAILABLE
          </p>

          <h2>
            {previousArchetype}
          </h2>

          <p
            style={{
              color:
                'var(--text-secondary)',
              fontSize:
                '12px',
              lineHeight:
                1.55,
            }}
          >
            {freeUndo
              ? `Free reset available for ${formatCountdown(undoRemaining)}.`
              : 'Your free reset window has expired. You can still reset to this exact previous optimization using 1 re-optimization credit.'}
          </p>

          <p
            style={{
              color:
                'var(--text-muted)',
              fontSize:
                '10px',
            }}
          >
            Current tier:{' '}
            {String(
              access
                ?.effective_tier ||
              'rookie',
            ).toUpperCase()}
          </p>

          <button
            type="button"

            className={
              freeUndo
                ? 'secondary-button'
                : 'primary-button'
            }

            onClick={
              restorePreviousOptimization
            }

            disabled={
              restoring
            }
          >
            {restoring
              ? 'RESTORING...'
              : freeUndo
                ? 'RESET OPTIMIZATION — FREE'
                : 'RESET OPTIMIZATION — USES 1 RE-OPTIMIZATION'}
          </button>

        </section>
      )}

      <section className="dashboard-grid">

        <article className="card">

          <p className="card-label">
            PLAYER LEVEL
          </p>

          <div className="level-row">

            <h2>
              LEVEL 12
            </h2>

            <span>
              2,840 / 3,200 XP
            </span>

          </div>

          <div className="progress-track">
            <div className="progress-fill" />
          </div>

          <div className="stat-row">

            <div>

              <span>
                Current Streak
              </span>

              <strong>
                8 Days
              </strong>

            </div>

            <div>

              <span>
                Weekly Goal
              </span>

              <strong>
                3 / 4 Workouts
              </strong>

            </div>

          </div>

        </article>

        <article className="card">

          <p className="card-label">
            THIS WEEK
          </p>

          <div className="weekly-stats">

            <div>

              <strong>
                3 / 4
              </strong>

              <span>
                Workouts
              </span>

            </div>

            <div>

              <strong>
                142
              </strong>

              <span>
                Minutes
              </span>

            </div>

            <div>

              <strong>
                +480
              </strong>

              <span>
                XP
              </span>

            </div>

          </div>

        </article>

      </section>

      <section className="training-card">

        <div className="training-header">

          <div>

            <p className="card-label">
              CURRENT DEVELOPMENT DIRECTION
            </p>

            <h2>
              {focus}
            </h2>

          </div>

        </div>

        <div className="recommendation">

          <p className="card-label">
            PLAYER DNA STATUS
          </p>

          <p>
            Your position, archetype,
            priorities and training
            constraints now update when
            SHOTDNA re-optimizes your
            preferences.
          </p>

        </div>

        <button className="primary-button">
          VIEW MY PLAN
        </button>

      </section>

    </div>
  )
}

async function getFunctionErrorMessage(
  error,
) {
  try {
    if (
      error?.context &&
      typeof error.context.json ===
        'function'
    ) {
      const body =
        await error
          .context
          .json()

      if (
        body?.error
      ) {
        return body.error
      }
    }
  } catch (
    contextError
  ) {
    console.error(
      'Could not read Edge Function error response:',
      contextError,
    )
  }

  return (
    error?.message ||
    'SHOTDNA request failed.'
  )
}

function isFreeUndo(
  snapshot,
  now,
) {
  const freeUntil =
    new Date(
      snapshot
        ?.free_revert_until,
    ).getTime()

  return (
    Number.isFinite(
      freeUntil,
    ) &&
    now <=
      freeUntil
  )
}

function formatCountdown(
  milliseconds,
) {
  const totalSeconds =
    Math.max(
      Math.floor(
        milliseconds /
        1000,
      ),
      0,
    )

  const days =
    Math.floor(
      totalSeconds /
      86400,
    )

  const hours =
    Math.floor(
      (
        totalSeconds %
        86400
      ) /
      3600,
    )

  const minutes =
    Math.floor(
      (
        totalSeconds %
        3600
      ) /
      60,
    )

  const seconds =
    totalSeconds %
    60

  if (
    days > 0
  ) {
    return `${days}d ${hours}h ${minutes}m`
  }

  if (
    hours > 0
  ) {
    return `${hours}h ${minutes}m ${seconds}s`
  }

  return `${minutes}m ${seconds}s`
}

function PlaceholderPage({
  title,
  subtitle,
  notice,
}) {
  return (
    <div className="page">

      <p className="eyebrow">
        SHOTDNA
      </p>

      <h1>
        {title}
      </h1>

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

        <div className="brand-mark">
          S
        </div>

        <p>
          Loading SHOTDNA...
        </p>
      </div>
    </div>
  )
}

function MfaGate({
  session,
  children,
}) {
  const [checking, setChecking] = useState(true)
  const [needsMfa, setNeedsMfa] = useState(false)

  useEffect(() => {
    let active = true

    async function checkMfa() {
      if (!session?.user?.id) {
        if (active) {
          setNeedsMfa(false)
          setChecking(false)
        }
        return
      }

      const [factorsResult, aalResult] = await Promise.all([
        supabase.auth.mfa.listFactors(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ])

      if (!active) return

      if (factorsResult.error) {
        console.error('Could not check MFA factors:', factorsResult.error)
        setNeedsMfa(false)
        setChecking(false)
        return
      }

      if (aalResult.error) {
        console.error('Could not check MFA assurance level:', aalResult.error)
      }

      const verifiedFactors = [
        ...(factorsResult.data?.totp || []),
        ...(factorsResult.data?.phone || []),
      ].filter((factor) => factor.status === 'verified')

      setNeedsMfa(
        verifiedFactors.length > 0 &&
        aalResult.data?.currentLevel !== 'aal2',
      )

      setChecking(false)
    }

    checkMfa()

    return () => {
      active = false
    }
  }, [session?.user?.id, session?.access_token])

  if (checking) {
    return <LoadingScreen />
  }

  if (needsMfa) {
    return (
      <Navigate
        to="/mfa"
        replace
      />
    )
  }

  return children
}

function ProtectedAppRoute({
  session,
  profileLoading,
  profile,
  children,
}) {
  if (!session) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  if (profileLoading) {
    return (
      <LoadingScreen />
    )
  }

  if (
    !profile
      ?.onboarding_completed
  ) {
    return (
      <Navigate
        to="/onboarding"
        replace
      />
    )
  }

  return (
    <MfaGate session={session}>
      {children}
    </MfaGate>
  )
}

function LoginRoute({
  session,
  profileLoading,
  profile,
  children,
}) {
  if (!session) {
    return children
  }

  if (profileLoading) {
    return (
      <LoadingScreen />
    )
  }

  return (
    <Navigate
      to={
        profile
          ?.onboarding_completed
          ? '/home'
          : '/onboarding'
      }

      replace
    />
  )
}

export default function App() {
  const [
    session,
    setSession,
  ] = useState(null)

  const [
    authLoading,
    setAuthLoading,
  ] = useState(true)

  const [
    profileLoading,
    setProfileLoading,
  ] = useState(false)

  const [
    profile,
    setProfile,
  ] = useState(null)

  async function loadProfile(
    userId,
  ) {
    if (!userId) {
      setProfile(null)

      setProfileLoading(
        false,
      )

      return null
    }

    setProfileLoading(
      true,
    )

    const {
      data,
      error,
    } = await supabase
      .from('profiles')
      .select('*')
      .eq(
        'id',
        userId,
      )
      .maybeSingle()

    if (error) {
      console.error(
        'Could not load profile:',
        error,
      )

      setProfile(null)

      setProfileLoading(
        false,
      )

      return null
    }

    setProfile(data)

    if (data) {
      const hover =
        data
          .personalization_data
          ?.appearance
          ?.button_hover ||
        'accent'

      applyTheme(
        data
          .theme_background ||
          'midnight',

        data
          .theme_accent ||
          'lime',

        hover,
      )
    }

    setProfileLoading(
      false,
    )

    return data
  }

  useEffect(() => {
    let mounted =
      true

    async function loadSession() {
      const {
        data: {
          session,
        },
      } =
        await supabase
          .auth
          .getSession()

      if (!mounted) {
        return
      }

      setSession(
        session,
      )

      if (
        session
          ?.user
          ?.id
      ) {
        await loadProfile(
          session.user.id,
        )
      } else {
        setProfile(null)

        setProfileLoading(
          false,
        )
      }

      if (mounted) {
        setAuthLoading(
          false,
        )
      }
    }

    loadSession()

    const {
      data: {
        subscription,
      },
    } =
      supabase
        .auth
        .onAuthStateChange(
          async (
            _event,
            newSession,
          ) => {
            if (!mounted) {
              return
            }

            setSession(
              newSession,
            )

            if (
              newSession
                ?.user
                ?.id
            ) {
              await loadProfile(
                newSession
                  .user
                  .id,
              )
            } else {
              setProfile(
                null,
              )

              setProfileLoading(
                false,
              )
            }

            if (mounted) {
              setAuthLoading(
                false,
              )
            }
          },
        )

    return () => {
      mounted = false

      subscription
        .unsubscribe()
    }
  }, [])

  async function handleProfileUpdated() {
    if (
      !session
        ?.user
        ?.id
    ) {
      return
    }

    await loadProfile(
      session.user.id,
    )
  }

  if (authLoading) {
    return (
      <LoadingScreen />
    )
  }

  return (
    <Routes>

      <Route
        path="/login"

        element={
          <LoginRoute
            session={
              session
            }

            profileLoading={
              profileLoading
            }

            profile={
              profile
            }
          >
            <Login />
          </LoginRoute>
        }
      />

      <Route
        path="/signup"

        element={
          <Navigate
            to="/onboarding"
            replace
          />
        }
      />

      <Route
        path="/forgot-password"

        element={
          <ForgotPassword />
        }
      />

      <Route
        path="/reset-password"

        element={
          <ResetPassword />
        }
      />

      <Route
        path="/mfa"
        element={
          <MfaChallenge
            session={session}
          />
        }
      />

      <Route
        path="/onboarding"

        element={
          profileLoading &&
          session ? (
            <LoadingScreen />
          ) : profile
              ?.onboarding_completed &&
            session ? (
            <Navigate
              to="/home"
              replace
            />
          ) : (
            <Onboarding
              session={
                session
              }

              onOnboardingComplete={
                handleProfileUpdated
              }
            />
          )
        }
      />

      <Route
        path="/optimizing"

        element={
          !session ? (
            <Navigate
              to="/login"
              replace
            />
          ) : (
            <MfaGate session={session}>
              <Optimizing
                session={
                  session
                }

                onOptimized={
                  handleProfileUpdated
                }
              />
            </MfaGate>
          )
        }
      />

      <Route
        element={
          <ProtectedAppRoute
            session={
              session
            }

            profileLoading={
              profileLoading
            }

            profile={
              profile
            }
          >
            <AppLayout />
          </ProtectedAppRoute>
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

          element={
            <Home
              profile={
                profile
              }

              session={
                session
              }

              onProfileUpdated={
                handleProfileUpdated
              }
            />
          }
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

              subtitle="Your personalized weekly basketball development schedule."

              notice="The full workout-generation engine is the next development system."
            />
          }
        />

        <Route
          path="/analyze"

          element={
            <PlaceholderPage
              title="Analyze"

              subtitle="Computer-vision basketball performance analysis."

              notice="The SHOTDNA computer-vision engine will be connected in a later development phase."
            />
          }
        />

        <Route
          path="/progress"

          element={
            <PlaceholderPage
              title="Progress"

              subtitle="Track verified basketball, athletic and training development over time."
            />
          }
        />

        <Route
          path="/leaderboards"

          element={
            <PlaceholderPage
              title="Leaderboards"

              subtitle="Compare SHOTDNA progression through privacy-conscious competition."
            />
          }
        />

        <Route
          path="/challenges"

          element={
            <PlaceholderPage
              title="Challenges"

              subtitle="Structured basketball and athletic development challenges."
            />
          }
        />

        <Route
          path="/profile"

          element={
            <ProfileHub
              session={session}
              profile={profile}
              onProfileUpdated={
                handleProfileUpdated
              }
            />
          }
        />

        <Route
          path="/plans"
          element={
            <Navigate
              to="/profile?tab=plans"
              replace
            />
          }
        />

      </Route>

      <Route
        path="*"

        element={
          <Navigate
            to={
              session
                ? profile
                    ?.onboarding_completed
                  ? '/home'
                  : '/onboarding'
                : '/login'
            }

            replace
          />
        }
      />

    </Routes>
  )
}