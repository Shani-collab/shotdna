import {
    useEffect,
    useMemo,
    useState,
  } from 'react'
  
  import {
    useNavigate,
  } from 'react-router-dom'
  
  import {
    Check,
    Crown,
    ShieldCheck,
    Sparkles,
    Zap,
  } from 'lucide-react'
  
  import { supabase } from '../../lib/supabase'
  
  const PLAN_ORDER = [
    'rookie',
    'pro',
    'legendary',
  ]
  
  const PLAN_MARKETING = {
    rookie: {
      icon: Zap,
      label: 'ROOKIE',
      tagline:
        'Real SHOTDNA AI with fair monthly limits.',
      price: 'FREE',
  
      highlights: [
        '60 active Live AI minutes every month',
        'Per-shot live form callouts',
        'Text-only Live AI session summary',
        '1 recorded video analysis per month',
        '2 Player DNA re-optimizations per month',
        '10-minute free optimization undo',
        'Basic progress, strength, fuel and recovery features',
      ],
    },
  
    pro: {
      icon: Sparkles,
      label: 'PRO',
      tagline:
        'Built for players training consistently.',
      price: 'PAID',
  
      highlights: [
        'Effectively unlimited Live AI Form Fixer',
        'Per-shot live form callouts',
        'Standard post-session AI breakdown',
        'Important best / worst shot snapshots',
        '10 recorded video analyses per month',
        '20 Player DNA re-optimizations per month',
        '24-hour free optimization undo',
        'Advanced progress and session comparisons',
        'Full strength, fuel and recovery integration',
      ],
    },
  
    legendary: {
      icon: Crown,
      label: 'LEGENDARY',
      tagline:
        'Deepest SHOTDNA analysis for serious development.',
      price: 'PAID',
  
      highlights: [
        'Unlimited Live AI Form Fixer',
        'Per-shot live form callouts',
        'Deep post-session biomechanics report',
        'Every relevant shot retained for analysis',
        'Set-point, load, release, follow-through and landing snapshots',
        'Per-shot joint-angle history',
        'Shot-to-shot and session-to-session comparisons',
        'Best shots and shots needing review',
        '40 recorded video analyses per month',
        '100 Player DNA re-optimizations per month',
        '7-day free optimization undo',
        'Deepest AI interpretation and advanced progress insights',
      ],
    },
  }
  
  export default function Plans({
    session,
  }) {
    const navigate =
      useNavigate()
  
    const [
      access,
      setAccess,
    ] = useState(null)
  
    const [
      catalog,
      setCatalog,
    ] = useState([])
  
    const [
      loading,
      setLoading,
    ] = useState(true)
  
    const [
      switching,
      setSwitching,
    ] = useState('')
  
    const [
      error,
      setError,
    ] = useState('')
  
    const [
      message,
      setMessage,
    ] = useState('')
  
    useEffect(() => {
      if (
        session?.user?.id
      ) {
        loadPlans()
      }
    }, [
      session?.user?.id,
    ])
  
    async function loadPlans() {
      setLoading(true)
      setError('')
  
      const [
        catalogResult,
        accessResult,
      ] = await Promise.all([
        supabase
          .from('plan_catalog')
          .select('*')
          .order(
            'sort_order',
            {
              ascending: true,
            },
          ),
  
        supabase
          .rpc(
            'get_my_shotdna_access',
          ),
      ])
  
      if (
        catalogResult.error
      ) {
        console.error(
          catalogResult.error,
        )
  
        setError(
          'Could not load SHOTDNA plans.',
        )
      }
  
      if (
        accessResult.error
      ) {
        console.error(
          accessResult.error,
        )
  
        setError(
          'Could not load your SHOTDNA access.',
        )
      }
  
      setCatalog(
        catalogResult.data ||
        [],
      )
  
      setAccess(
        accessResult.data ||
        null,
      )
  
      setLoading(false)
    }
  
    async function switchDeveloperTier(
      tier,
    ) {
      setSwitching(
        tier ||
        'real',
      )
  
      setError('')
      setMessage('')
  
      const {
        error:
          switchError,
      } = await supabase
        .rpc(
          'set_my_developer_test_tier',
          {
            p_tier:
              tier,
          },
        )
  
      if (
        switchError
      ) {
        console.error(
          switchError,
        )
  
        setError(
          'Developer tier simulation failed.',
        )
  
        setSwitching('')
        return
      }
  
      await loadPlans()
  
      setSwitching('')
  
      setMessage(
        tier
          ? `Developer simulation switched to ${tier.toUpperCase()}. Payment is bypassed, but every ${tier.toUpperCase()} restriction still applies.`
          : 'Developer simulation disabled. Your real subscription tier is active again.',
      )
    }
  
    const plans =
      useMemo(
        () => {
          const byTier =
            Object.fromEntries(
              catalog.map(
                (plan) => [
                  plan.tier,
                  plan,
                ],
              ),
            )
  
          return PLAN_ORDER.map(
            (tier) => ({
              ...(
                byTier[tier] ||
                {}
              ),
  
              tier,
            }),
          )
        },
        [
          catalog,
        ],
      )
  
    if (loading) {
      return (
        <div className="page">
  
          <p className="eyebrow">
            SHOTDNA MEMBERSHIP
          </p>
  
          <h1>
            Loading plans...
          </h1>
  
        </div>
      )
    }
  
    return (
      <div className="page">
  
        <button
          type="button"
  
          className="secondary-button"
  
          onClick={() =>
            navigate(
              '/profile',
            )
          }
  
          style={{
            marginBottom:
              '18px',
          }}
        >
          ← BACK TO PROFILE
        </button>
  
        <section
          style={{
            marginBottom:
              '24px',
          }}
        >
  
          <p className="eyebrow">
            SHOTDNA MEMBERSHIP
          </p>
  
          <h1>
            Choose how deep
            you want SHOTDNA
            to go.
          </h1>
  
          <p
            className="page-subtitle"
            style={{
              maxWidth:
                '720px',
            }}
          >
            Live AI stays useful
            on every tier.
            Higher tiers increase
            access, analysis depth
            and how long you can
            freely undo an AI
            re-optimization.
          </p>
  
        </section>
  
        {message && (
          <div className="preferences-message success">
            {message}
          </div>
        )}
  
        {error && (
          <div className="preferences-message error">
            {error}
          </div>
        )}
  
        <section
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '14px',
            alignItems:
              'stretch',
          }}
        >
  
          {plans.map(
            (plan) => (
              <PlanCard
                key={
                  plan.tier
                }
  
                plan={plan}
  
                active={
                  access
                    ?.effective_tier ===
                  plan.tier
                }
  
                actual={
                  access
                    ?.actual_tier ===
                  plan.tier
                }
              />
            ),
          )}
  
        </section>
  
        <UsagePanel
          access={access}
        />
  
        {access
          ?.is_developer && (
          <DeveloperPanel
            access={access}
  
            switching={
              switching
            }
  
            onSwitch={
              switchDeveloperTier
            }
          />
        )}
  
      </div>
    )
  }
  
  function PlanCard({
    plan,
    active,
    actual,
  }) {
    const marketing =
      PLAN_MARKETING[
        plan.tier
      ]
  
    const Icon =
      marketing.icon
  
    return (
      <article
        className="card"
  
        style={{
          display: 'flex',
          flexDirection:
            'column',
          gap: '14px',
          minHeight:
            '100%',
          border:
            active
              ? '1px solid var(--accent)'
              : undefined,
          boxShadow:
            active
              ? '0 0 0 1px var(--accent-soft)'
              : undefined,
        }}
      >
  
        <div
          style={{
            display: 'flex',
            alignItems:
              'center',
            justifyContent:
              'space-between',
            gap: '10px',
          }}
        >
  
          <div
            style={{
              display: 'flex',
              alignItems:
                'center',
              gap: '9px',
            }}
          >
  
            <Icon
              size={20}
            />
  
            <strong>
              {marketing.label}
            </strong>
  
          </div>
  
          {active && (
            <span
              style={{
                padding:
                  '5px 8px',
                border:
                  '1px solid var(--accent-border)',
                borderRadius:
                  '999px',
                color:
                  'var(--accent)',
                fontSize:
                  '8px',
                fontWeight:
                  900,
                letterSpacing:
                  '0.08em',
              }}
            >
              ACTIVE
            </span>
          )}
  
        </div>
  
        <div>
  
          <h2
            style={{
              margin:
                '0 0 5px',
            }}
          >
            {marketing.price}
          </h2>
  
          <p
            style={{
              margin: 0,
              color:
                'var(--text-secondary)',
              lineHeight:
                1.55,
              fontSize:
                '12px',
            }}
          >
            {marketing.tagline}
          </p>
  
        </div>
  
        <div
          style={{
            display:
              'grid',
            gap: '9px',
            flex: 1,
          }}
        >
  
          {marketing
            .highlights
            .map(
              (feature) => (
                <div
                  key={
                    feature
                  }
  
                  style={{
                    display:
                      'flex',
                    gap: '8px',
                    alignItems:
                      'flex-start',
                  }}
                >
  
                  <Check
                    size={15}
  
                    style={{
                      flex:
                        '0 0 auto',
                      marginTop:
                        '1px',
                    }}
                  />
  
                  <span
                    style={{
                      color:
                        'var(--text-secondary)',
                      fontSize:
                        '11px',
                      lineHeight:
                        1.45,
                    }}
                  >
                    {feature}
                  </span>
  
                </div>
              ),
            )}
  
        </div>
  
        {actual && !active && (
          <p
            style={{
              margin: 0,
              color:
                'var(--text-muted)',
              fontSize:
                '9px',
            }}
          >
            This is your real
            billing tier. A
            developer simulation
            is currently active.
          </p>
        )}
  
        {!active && (
          <button
            type="button"
  
            className="secondary-button"
  
            disabled
          >
            UPGRADES COMING NEXT
          </button>
        )}
  
        {active && (
          <button
            type="button"
  
            className="primary-button"
  
            disabled
          >
            CURRENT PLAN
          </button>
        )}
  
      </article>
    )
  }
  
  function UsagePanel({
    access,
  }) {
    const limits =
      access?.limits ||
      {}
  
    const usage =
      access?.usage ||
      {}
  
    const liveLimit =
      limits
        .live_ai_seconds_per_month
  
    const liveUsedMinutes =
      Math.floor(
        Number(
          usage
            .live_ai_seconds_used ||
          0,
        ) / 60,
      )
  
    const liveLimitMinutes =
      typeof liveLimit ===
        'number'
        ? Math.floor(
            liveLimit / 60,
          )
        : null
  
    return (
      <section
        className="card"
  
        style={{
          marginTop:
            '18px',
        }}
      >
  
        <p className="card-label">
          CURRENT ACCESS
        </p>
  
        <h2>
          {String(
            access
              ?.effective_tier ||
            'rookie',
          ).toUpperCase()}
        </h2>
  
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '10px',
            marginTop:
              '14px',
          }}
        >
  
          <UsageStat
            label="AI Re-optimizations"
  
            value={
              formatUsage(
                usage
                  .reoptimizations_used,
                limits
                  .reoptimizations_per_month,
              )
            }
          />
  
          <UsageStat
            label="Recorded Analyses"
  
            value={
              formatUsage(
                usage
                  .recorded_analyses_used,
                limits
                  .recorded_analyses_per_month,
              )
            }
          />
  
          <UsageStat
            label="Live AI"
  
            value={
              liveLimitMinutes ===
              null
                ? 'Unlimited'
                : `${liveUsedMinutes} / ${liveLimitMinutes} min`
            }
          />
  
          <UsageStat
            label="Free Optimization Undo"
  
            value={
              formatUndoWindow(
                limits
                  .undo_window_seconds,
              )
            }
          />
  
        </div>
  
      </section>
    )
  }
  
  function UsageStat({
    label,
    value,
  }) {
    return (
      <div
        style={{
          padding:
            '12px',
          border:
            '1px solid var(--border)',
          borderRadius:
            '12px',
        }}
      >
  
        <span
          style={{
            display: 'block',
            color:
              'var(--text-muted)',
            fontSize:
              '9px',
            marginBottom:
              '5px',
          }}
        >
          {label}
        </span>
  
        <strong>
          {value}
        </strong>
  
      </div>
    )
  }
  
  function DeveloperPanel({
    access,
    switching,
    onSwitch,
  }) {
    return (
      <section
        className="card"
  
        style={{
          marginTop:
            '18px',
          border:
            '1px solid var(--accent-border)',
        }}
      >
  
        <div
          style={{
            display: 'flex',
            alignItems:
              'center',
            gap: '9px',
          }}
        >
  
          <ShieldCheck
            size={20}
          />
  
          <div>
  
            <p className="card-label">
              DEVELOPER TESTING
            </p>
  
            <h2
              style={{
                margin: 0,
              }}
            >
              Tier simulator
            </h2>
  
          </div>
  
        </div>
  
        <p
          style={{
            color:
              'var(--text-secondary)',
            fontSize:
              '11px',
            lineHeight:
              1.55,
          }}
        >
          Payment is bypassed
          only for this approved
          developer account.
          The selected tier&apos;s
          real limits and feature
          restrictions remain
          active so you can test
          them properly.
        </p>
  
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
  
          {PLAN_ORDER.map(
            (tier) => (
              <button
                key={
                  tier
                }
  
                type="button"
  
                className={
                  access
                    ?.developer_test_tier ===
                  tier
                    ? 'primary-button'
                    : 'secondary-button'
                }
  
                disabled={
                  Boolean(
                    switching,
                  )
                }
  
                onClick={() =>
                  onSwitch(
                    tier,
                  )
                }
              >
                {switching ===
                tier
                  ? 'SWITCHING...'
                  : tier.toUpperCase()}
              </button>
            ),
          )}
  
          <button
            type="button"
  
            className="secondary-button"
  
            disabled={
              Boolean(
                switching,
              )
            }
  
            onClick={() =>
              onSwitch(null)
            }
          >
            {switching ===
            'real'
              ? 'SWITCHING...'
              : 'USE REAL PLAN'}
          </button>
  
        </div>
  
      </section>
    )
  }
  
  function formatUsage(
    used,
    limit,
  ) {
    if (
      typeof limit !==
      'number'
    ) {
      return 'Unlimited'
    }
  
    return `${Number(
      used || 0,
    )} / ${limit}`
  }
  
  function formatUndoWindow(
    seconds,
  ) {
    const value =
      Number(seconds)
  
    if (
      value >=
      604800
    ) {
      return '7 days'
    }
  
    if (
      value >=
      86400
    ) {
      return '24 hours'
    }
  
    return '10 minutes'
  }
  