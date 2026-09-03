import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import { supabase } from '../../lib/supabase'

import './Optimizing.css'

const STAGES = [
  'Reading your updated Player DNA',
  'Analyzing your basketball profile',
  'Recalculating your player identity',
  'Re-ranking development priorities',
  'Rebuilding your development direction',
]

const STAGE_PROGRESS = [
  15,
  30,
  50,
  70,
  85,
]

const STAGE_DURATION = 700

export default function Optimizing({
  session,
  onOptimized,
}) {
  const navigate =
    useNavigate()

  const [
    searchParams,
  ] = useSearchParams()

  const source =
    searchParams.get(
      'source',
    ) ||
    'preferences'

  const onOptimizedRef =
    useRef(onOptimized)

  const [
    stageIndex,
    setStageIndex,
  ] = useState(0)

  const [
    completedStages,
    setCompletedStages,
  ] = useState([])

  const [
    progress,
    setProgress,
  ] = useState(0)

  const [
    optimizationComplete,
    setOptimizationComplete,
  ] = useState(false)

  const [
    optimizationResult,
    setOptimizationResult,
  ] = useState(null)

  const [
    error,
    setError,
  ] = useState('')

  useEffect(() => {
    onOptimizedRef.current =
      onOptimized
  }, [
    onOptimized,
  ])

  useEffect(() => {
    if (
      !session?.user?.id
    ) {
      navigate(
        '/login',
        {
          replace: true,
        },
      )

      return
    }

    let cancelled = false

    async function run() {
      /*
        StrictMode protection.
      */
      await wait(100)

      if (cancelled) {
        return
      }

      setError('')
      setProgress(0)
      setStageIndex(0)
      setCompletedStages([])
      setOptimizationComplete(false)
      setOptimizationResult(null)

      /*
        ONE REAL AI CALL.

        Whether the user edited 1 section
        or 10 sections, this is still one
        Edge Function invocation.
      */
      const aiPromise =
        callAIOptimizer({
          source,
        })

      for (
        let index = 0;
        index <
        STAGES.length;
        index += 1
      ) {
        if (cancelled) {
          return
        }

        setStageIndex(index)

        animateProgress({
          from:
            index === 0
              ? 0
              : STAGE_PROGRESS[
                  index - 1
                ],

          to:
            STAGE_PROGRESS[
              index
            ],

          duration:
            STAGE_DURATION,

          cancelled: () =>
            cancelled,

          onProgress:
            setProgress,
        })

        await wait(
          STAGE_DURATION,
        )

        if (cancelled) {
          return
        }

        setCompletedStages(
          (current) => {
            if (
              current.includes(
                index,
              )
            ) {
              return current
            }

            return [
              ...current,
              index,
            ]
          },
        )
      }

      let result

      try {
        result =
          await aiPromise
      } catch (
        optimizationError
      ) {
        console.error(
          'SHOTDNA AI optimization failed:',
          optimizationError,
        )

        if (!cancelled) {
          setError(
            optimizationError
              ?.message ||
              'SHOTDNA AI could not re-optimize your Player DNA.',
          )
        }

        return
      }

      if (cancelled) {
        return
      }

      if (
        !result?.success
      ) {
        setError(
          result?.error ||
            'SHOTDNA AI returned an invalid optimization.',
        )

        return
      }

      /*
        AI succeeded.

        The Edge Function now owns:
        - tier enforcement
        - usage counting
        - optimization safety snapshots
        - pending batch cleanup

        This keeps paid limits and undo behavior
        server-authoritative.
      */

      if (cancelled) {
        return
      }

      setOptimizationResult(
        result.optimization ||
          null,
      )

      setCompletedStages(
        STAGES.map(
          (_, index) =>
            index,
        ),
      )

      await animateProgress({
        from: 85,
        to: 100,
        duration: 450,

        cancelled: () =>
          cancelled,

        onProgress:
          setProgress,
      })

      if (cancelled) {
        return
      }

      setProgress(100)

      setOptimizationComplete(
        true,
      )

      if (
        onOptimizedRef.current
      ) {
        try {
          await onOptimizedRef.current()
        } catch (
          refreshError
        ) {
          console.error(
            'Could not refresh profile after AI optimization:',
            refreshError,
          )
        }
      }

      if (cancelled) {
        return
      }

      await wait(1200)

      if (cancelled) {
        return
      }

      navigate(
        '/home',
        {
          replace: true,
        },
      )
    }

    run()

    return () => {
      cancelled = true
    }
  }, [
    session?.user?.id,
    source,
    navigate,
  ])

  return (
    <div className="optimizing-page">

      <div className="optimizing-shell">

        <div className="optimizing-logo">
          S
        </div>

        <p className="eyebrow">
          SHOTDNA AI
        </p>

        <h1>
          {optimizationComplete ? (
            <>
              OPTIMIZATION
              <br />
              COMPLETE
            </>
          ) : (
            <>
              RE-OPTIMIZING
              <br />
              YOUR PLAYER DNA
            </>
          )}
        </h1>

        <p className="optimizing-description">

          {optimizationComplete
            ? 'SHOTDNA AI has analyzed all of your saved changes and rebuilt your development direction.'
            : getOptimizationDescription(
                source,
              )}

        </p>

        {!error ? (
          <>
            <div className="optimizing-progress">

              <div
                className="optimizing-progress-fill"

                style={{
                  width:
                    `${Math.round(
                      progress,
                    )}%`,
                }}
              />

            </div>

            <div className="optimizing-percentage">

              {Math.round(
                progress,
              )}%

            </div>

            <div className="optimizing-stage-list">

              {STAGES.map(
                (
                  stage,
                  index,
                ) => {
                  const complete =
                    completedStages.includes(
                      index,
                    )

                  const active =
                    !complete &&
                    !optimizationComplete &&
                    index ===
                      stageIndex

                  return (
                    <div
                      key={stage}

                      className={
                        complete ||
                        optimizationComplete
                          ? 'optimizing-stage complete'
                          : active
                            ? 'optimizing-stage active'
                            : 'optimizing-stage'
                      }
                    >

                      <span className="optimizing-stage-icon">

                        {complete ||
                        optimizationComplete
                          ? '✓'
                          : active
                            ? '●'
                            : '○'}

                      </span>

                      <p>
                        {stage}
                      </p>

                    </div>
                  )
                },
              )}

            </div>

            {!optimizationComplete &&
              progress >= 85 && (
                <div className="optimization-waiting">

                  <span>
                    ✦
                  </span>

                  <div>

                    <strong>
                      SHOTDNA AI IS THINKING
                    </strong>

                    <p>
                      Combining all of
                      your saved Player
                      DNA changes...
                    </p>

                  </div>

                </div>
              )}

            {optimizationComplete && (
              <div className="optimization-success">

                <span>
                  ✓
                </span>

                <div>

                  <strong>
                    PLAYER DNA UPDATED
                  </strong>

                  {optimizationResult
                    ?.development_archetype && (
                    <p>
                      {
                        optimizationResult
                          .development_archetype
                      }
                    </p>
                  )}

                  <p>
                    All pending changes
                    have been applied.
                    Your previous
                    optimization is now
                    available from Home
                    during your plan&apos;s
                    undo window.
                  </p>

                </div>

              </div>
            )}

          </>
        ) : (
          <div className="optimizing-error">

            <strong>
              AI OPTIMIZATION FAILED
            </strong>

            <p>
              {error}
            </p>

            <p
              style={{
                fontSize:
                  '11px',
                opacity: 0.8,
              }}
            >
              Your saved changes are
              still pending. They have
              not been lost.
            </p>

            <button
              type="button"

              className="primary-button"

              onClick={() =>
                window.location.reload()
              }
            >
              TRY AGAIN
            </button>

            <button
              type="button"

              className="secondary-button"

              onClick={() =>
                navigate(
                  '/profile',
                )
              }
            >
              BACK TO PREFERENCES
            </button>

          </div>
        )}

      </div>

    </div>
  )
}

async function callAIOptimizer({
  source,
}) {
  const {
    data,
    error,
  } =
    await supabase
      .functions
      .invoke(
        'optimize-player',
        {
          body: {
            source,
          },
        },
      )

  if (error) {
    console.error(
      'Edge Function invocation failed:',
      error,
    )

    const detailedMessage =
      await getFunctionErrorMessage(
        error,
      )

    throw new Error(
      detailedMessage,
    )
  }

  if (!data) {
    throw new Error(
      'SHOTDNA AI returned no response.',
    )
  }

  if (
    data.error
  ) {
    throw new Error(
      data.error,
    )
  }

  if (
    !data.success
  ) {
    throw new Error(
      'SHOTDNA AI did not complete the optimization.',
    )
  }

  return data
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
    'SHOTDNA AI request failed.'
  )
}

function getOptimizationDescription(
  source,
) {
  if (
    source ===
    'batched_preferences'
  ) {
    return 'SHOTDNA AI is combining all of your saved Player DNA changes into one new development optimization.'
  }

  switch (source) {
    case 'athlete':
      return 'Your athlete profile changed. SHOTDNA AI is rebuilding your development context.'

    case 'position':
      return 'Your position or playstyle changed. SHOTDNA AI is analyzing how your complete skill profile fits your new basketball role.'

    case 'shooting':
      return 'Your shooting profile changed. SHOTDNA AI is reconsidering your scoring strengths and development needs.'

    case 'handling':
      return 'Your ball-handling profile changed. SHOTDNA AI is recalculating your creation, control and pressure-handling priorities.'

    case 'offense':
      return 'Your finishing or playmaking profile changed. SHOTDNA AI is rebuilding your offensive development direction.'

    case 'defense':
      return 'Your defense or Basketball IQ profile changed. SHOTDNA AI is reconsidering your two-way development priorities.'

    case 'goals':
      return 'Your development goals changed. SHOTDNA AI is re-ranking what your training should prioritize.'

    case 'environment':
      return 'Your training environment changed. SHOTDNA AI is adapting your development direction to the space and equipment you actually have.'

    case 'schedule':
      return 'Your schedule changed. SHOTDNA AI is rebalancing development priorities around your available training time, practices and games.'

    case 'strength':
      return 'Your athletic profile changed. SHOTDNA AI is recalculating your basketball-specific strength and athletic development priorities.'

    case 'fuel':
      return 'Your fueling preferences changed. SHOTDNA AI is updating performance and recovery priorities around your dietary needs.'

    case 'recovery':
      return 'Your recovery profile changed. SHOTDNA AI is reconsidering workload, recovery and development priorities.'

    default:
      return 'SHOTDNA AI is analyzing your updated Player DNA and rebuilding your development direction.'
  }
}

function animateProgress({
  from,
  to,
  duration,
  cancelled,
  onProgress,
}) {
  return new Promise(
    (resolve) => {
      const start =
        performance.now()

      function frame(
        currentTime,
      ) {
        if (
          cancelled()
        ) {
          resolve()
          return
        }

        const elapsed =
          currentTime -
          start

        const fraction =
          Math.min(
            elapsed /
              duration,
            1,
          )

        const eased =
          1 -
          Math.pow(
            1 - fraction,
            3,
          )

        const value =
          from +
          (
            to -
            from
          ) *
            eased

        onProgress(
          value,
        )

        if (
          fraction < 1
        ) {
          requestAnimationFrame(
            frame,
          )
        } else {
          onProgress(to)

          resolve()
        }
      }

      requestAnimationFrame(
        frame,
      )
    },
  )
}

function wait(
  milliseconds,
) {
  return new Promise(
    (resolve) => {
      window.setTimeout(
        resolve,
        milliseconds,
      )
    },
  )
}