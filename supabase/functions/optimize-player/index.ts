import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const PLAYER_DNA_SCHEMA = {
  type: 'object',

  properties: {
    development_archetype: {
      type: 'string',
    },

    primary_focus: {
      type: 'string',
    },

    secondary_focuses: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    strengths: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    weaknesses: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    basketball_priorities: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    strength_priorities: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    recovery_priorities: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    fuel_priorities: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    recommended_emphasis: {
      type: 'array',
      items: {
        type: 'string',
      },
    },

    reasoning_summary: {
      type: 'string',
    },

    confidence: {
      type: 'string',
      enum: [
        'low',
        'medium',
        'high',
      ],
    },
  },

  required: [
    'development_archetype',
    'primary_focus',
    'secondary_focuses',
    'strengths',
    'weaknesses',
    'basketball_priorities',
    'strength_priorities',
    'recovery_priorities',
    'fuel_priorities',
    'recommended_emphasis',
    'reasoning_summary',
    'confidence',
  ],

  additionalProperties: false,
}

const SYSTEM_PROMPT = `
You are SHOTDNA's basketball development optimization engine.

Your job is to analyze a player's complete structured Player DNA and produce a personalized basketball development profile.

You are NOT merely assigning an archetype from position.

You must reason across the player's information together, including:
- primary and secondary position
- positions they want to develop toward
- playstyles
- basketball experience
- dominant hand
- shooting
- ball handling
- finishing
- passing and playmaking
- defense
- basketball IQ
- stated strengths
- stated weaknesses
- goals
- top priorities
- training environment
- available basketball equipment
- schedule
- team practices
- games
- gym access
- strength equipment
- athletic goals and ratings
- recovery
- sleep
- soreness
- training limitations
- nutrition and dietary restrictions
- custom free-text Player DNA details

IMPORTANT PRINCIPLES:

1. Treat the player's current self-assessment as useful but unverified.
Do not present self-assessed ability as objective measurement.

2. Position matters, but do not stereotype the player.
For example, a Center with strong shooting and passing may reasonably be a Stretch Big, Playmaking Big, or another appropriate archetype.

3. If the player changes position, goals, weaknesses, environment, schedule, athletic profile, recovery, or other meaningful development information, the resulting optimization should actually change when appropriate.

4. Use the player's top priorities heavily, but do not blindly follow them if they conflict with equipment, schedule, recovery, or stated limitations.

5. Respect training constraints.
Never recommend training that requires equipment or facilities the player does not have.

6. Do not invent measurements, verified statistics, injuries, diagnoses, percentages, or performance data.

7. For young athletes:
- do not encourage crash dieting
- do not encourage extreme calorie restriction
- do not prescribe weight-loss targets
- do not promote unsafe supplements
- do not promote max-lift or one-rep-max testing
- prioritize skill development, healthy fueling, recovery, technique, and age-appropriate strength development

8. For pain, injury, or physical limitations:
- do not diagnose
- adapt recommendations conservatively
- describe training considerations, not medical treatment

9. Nutrition output should focus on healthy performance fueling, hydration, recovery, balanced meals, and respecting allergies/restrictions.
Do not output calorie targets.

10. This optimization is NOT the weekly workout plan.
You are defining what the future plan generator should prioritize.

OUTPUT QUALITY:

development_archetype:
A concise basketball identity based on the complete player profile.

primary_focus:
The single most important current development direction.

secondary_focuses:
2 to 5 complementary development areas.

strengths:
0 to 8 meaningful strengths supported by the Player DNA.

weaknesses:
0 to 8 meaningful development needs supported by the Player DNA.

basketball_priorities:
3 to 8 ordered basketball priorities.

strength_priorities:
0 to 5 athletic or strength priorities.

recovery_priorities:
0 to 4 recovery priorities.

fuel_priorities:
0 to 4 healthy fueling priorities.

recommended_emphasis:
3 to 10 concise areas the future SHOTDNA plan generator should emphasize.

reasoning_summary:
A concise user-facing explanation of why this optimization fits the player.
Do not expose hidden chain-of-thought.
Give only a short conclusion-level explanation.

confidence:
"low", "medium", or "high" based on how complete and internally consistent the Player DNA is.

Be specific to this player.
Avoid generic basketball coaching filler.
`

const TIER_MODEL = {
  rookie: {
    model: 'gpt-5.6-luna',
    reasoningEffort: 'low',
  },

  pro: {
    model: 'gpt-5.6-terra',
    reasoningEffort: 'medium',
  },

  legendary: {
    model: 'gpt-5.6-sol',
    reasoningEffort: 'medium',
  },
} as const

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(
      'ok',
      {
        headers: corsHeaders,
      },
    )
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      {
        error:
          'Method not allowed',
      },
      405,
    )
  }

  try {
    const authorization =
      req.headers.get(
        'Authorization',
      )

    if (!authorization) {
      return jsonResponse(
        {
          error:
            'Missing authorization token.',
        },
        401,
      )
    }

    const supabaseUrl =
      Deno.env.get(
        'SUPABASE_URL',
      )

    if (!supabaseUrl) {
      throw new Error(
        'SUPABASE_URL is not configured.',
      )
    }

    const publishableKey =
      getSupabasePublishableKey()

    const serviceRoleKey =
      Deno.env.get(
        'SUPABASE_SERVICE_ROLE_KEY',
      )

    if (!serviceRoleKey) {
      throw new Error(
        'SUPABASE_SERVICE_ROLE_KEY is not configured.',
      )
    }

    const openAiApiKey =
      Deno.env.get(
        'OPENAI_API_KEY',
      )

    if (!openAiApiKey) {
      throw new Error(
        'OPENAI_API_KEY is not configured.',
      )
    }

    const supabase =
      createClient(
        supabaseUrl,
        publishableKey,
        {
          global: {
            headers: {
              Authorization:
                authorization,
            },
          },

          auth: {
            persistSession:
              false,

            autoRefreshToken:
              false,
          },
        },
      )

    const admin =
      createClient(
        supabaseUrl,
        serviceRoleKey,
        {
          auth: {
            persistSession:
              false,

            autoRefreshToken:
              false,
          },
        },
      )

    const token =
      authorization.replace(
        /^Bearer\s+/i,
        '',
      )

    const {
      data: {
        user,
      },

      error:
        userError,
    } =
      await supabase
        .auth
        .getUser(
          token,
        )

    if (
      userError ||
      !user
    ) {
      console.error(
        'Auth verification failed:',
        userError,
      )

      return jsonResponse(
        {
          error:
            'Invalid or expired session.',
        },
        401,
      )
    }

    let body: {
      source?: string
    } = {}

    try {
      body =
        await req.json()
    } catch {
      body = {}
    }

    const source =
      typeof body.source ===
        'string'
        ? body.source
        : 'preferences'

    const {
      data:
        access,
      error:
        accessError,
    } =
      await supabase
        .rpc(
          'get_my_shotdna_access',
        )

    if (
      accessError ||
      !access
    ) {
      console.error(
        'Access lookup failed:',
        accessError,
      )

      return jsonResponse(
        {
          error:
            'Could not verify your SHOTDNA plan.',
        },
        500,
      )
    }

    const effectiveTier =
      normalizeTier(
        access
          .effective_tier,
      )

    const reoptimizationLimit =
      toNullableNumber(
        access
          ?.limits
          ?.reoptimizations_per_month,
      )

    const reoptimizationsUsed =
      Number(
        access
          ?.usage
          ?.reoptimizations_used ||
        0,
      )

    if (
      reoptimizationLimit !==
        null &&
      reoptimizationsUsed >=
        reoptimizationLimit
    ) {
      return jsonResponse(
        {
          error:
            `Your ${effectiveTier.toUpperCase()} monthly AI re-optimization limit has been reached.`,

          code:
            'REOPTIMIZATION_LIMIT_REACHED',

          access,
        },
        429,
      )
    }

    const modelConfig =
      TIER_MODEL[
        effectiveTier
      ]

    const model =
      modelConfig.model

    const reasoningEffort =
      modelConfig
        .reasoningEffort

    const undoWindowSeconds =
      Number(
        access
          ?.limits
          ?.undo_window_seconds ||
        600,
      )

    const {
      data:
        profile,
      error:
        profileError,
    } =
      await supabase
        .from('profiles')
        .select('*')
        .eq(
          'id',
          user.id,
        )
        .single()

    if (
      profileError ||
      !profile
    ) {
      console.error(
        'Profile load failed:',
        profileError,
      )

      return jsonResponse(
        {
          error:
            'Could not load Player DNA.',
        },
        404,
      )
    }

    const {
      data:
        pendingBatch,
      error:
        pendingBatchError,
    } =
      await supabase
        .from(
          'pending_preference_batches',
        )
        .select('*')
        .eq(
          'user_id',
          user.id,
        )
        .maybeSingle()

    if (
      pendingBatchError
    ) {
      console.error(
        'Pending batch load failed:',
        pendingBatchError,
      )
    }

    const playerDNA =
      buildPlayerDNA(
        profile,
      )

    const openAiResponse =
      await fetch(
        'https://api.openai.com/v1/responses',
        {
          method: 'POST',

          headers: {
            Authorization:
              `Bearer ${openAiApiKey}`,

            'Content-Type':
              'application/json',
          },

          body:
            JSON.stringify({
              model,

              store: false,

              reasoning: {
                effort:
                  reasoningEffort,
              },

              text: {
                verbosity:
                  'low',

                format: {
                  type:
                    'json_schema',

                  name:
                    'shotdna_player_optimization',

                  strict: true,

                  schema:
                    PLAYER_DNA_SCHEMA,
                },
              },

              instructions:
                SYSTEM_PROMPT,

              input: [
                {
                  role: 'user',

                  content: [
                    {
                      type:
                        'input_text',

                      text:
                        JSON.stringify(
                          {
                            optimization_source:
                              source,

                            shotdna_tier:
                              effectiveTier,

                            player_dna:
                              playerDNA,
                          },
                          null,
                          2,
                        ),
                    },
                  ],
                },
              ],

              max_output_tokens:
                2200,
            }),
        },
      )

    const openAiData =
      await openAiResponse
        .json()

    if (
      !openAiResponse.ok
    ) {
      console.error(
        'OpenAI request failed:',
        openAiData,
      )

      const message =
        openAiData
          ?.error
          ?.message ||
        'OpenAI optimization request failed.'

      return jsonResponse(
        {
          error:
            message,
        },
        502,
      )
    }

    const outputText =
      extractOutputText(
        openAiData,
      )

    if (!outputText) {
      console.error(
        'OpenAI returned no structured text:',
        openAiData,
      )

      return jsonResponse(
        {
          error:
            'AI returned an empty optimization.',
        },
        502,
      )
    }

    let optimization:
      Record<
        string,
        unknown
      >

    try {
      optimization =
        JSON.parse(
          outputText,
        )
    } catch (
      parseError
    ) {
      console.error(
        'Could not parse AI response:',
        parseError,
        outputText,
      )

      return jsonResponse(
        {
          error:
            'AI returned invalid optimization data.',
        },
        502,
      )
    }

    const existingPersonalization =
      safeObject(
        profile
          .personalization_data,
      )

    const previousHistory =
      Array.isArray(
        existingPersonalization
          .ai_optimization_history,
      )
        ? existingPersonalization
            .ai_optimization_history
        : []

    const timestamp =
      new Date()
        .toISOString()

    const previousActiveSnapshotId =
      typeof existingPersonalization
        .previous_optimization_snapshot_id ===
        'string'
        ? existingPersonalization
            .previous_optimization_snapshot_id
        : null

    const baselineProfile =
      safeObject(
        pendingBatch
          ?.baseline_profile,
      )

    const snapshotProfile =
      Object.keys(
        baselineProfile,
      ).length > 0
        ? baselineProfile
        : profile

    const snapshotPersonalization =
      safeObject(
        snapshotProfile
          .personalization_data,
      )

    const hasPreviousOptimization =
      Boolean(
        snapshotProfile
          .development_archetype ||
        snapshotPersonalization
          .ai_optimization,
      )

    let snapshotId:
      string |
      null =
      null

    let freeRevertUntil:
      string |
      null =
      null

    if (
      hasPreviousOptimization
    ) {
      freeRevertUntil =
        new Date(
          Date.now() +
          undoWindowSeconds *
          1000,
        ).toISOString()

      const {
        data:
          snapshot,
        error:
          snapshotError,
      } =
        await admin
          .from(
            'optimization_snapshots',
          )
          .insert({
            user_id:
              user.id,

            tier_at_creation:
              effectiveTier,

            profile_snapshot:
              snapshotProfile,

            optimization_snapshot:
              buildOptimizationSnapshot(
                snapshotProfile,
              ),

            plan_snapshot:
              getPlanSnapshot(
                snapshotProfile,
              ),

            source,

            free_revert_until:
              freeRevertUntil,
          })
          .select(
            'id',
          )
          .single()

      if (
        snapshotError ||
        !snapshot
      ) {
        console.error(
          'Could not create optimization snapshot:',
          snapshotError,
        )

        return jsonResponse(
          {
            error:
              'SHOTDNA could not create your safety snapshot, so the re-optimization was stopped before replacing your current optimization.',
          },
          500,
        )
      }

      snapshotId =
        snapshot.id
    }

    const optimizationHistoryEntry =
      {
        source,

        timestamp,

        tier:
          effectiveTier,

        model,

        previous: {
          primary_position:
            snapshotProfile
              .primary_position ??
            null,

          development_archetype:
            snapshotProfile
              .development_archetype ??
            null,

          ai_focus_summary:
            snapshotProfile
              .ai_focus_summary ??
            null,
        },

        optimized: {
          development_archetype:
            optimization
              .development_archetype,

          primary_focus:
            optimization
              .primary_focus,

          confidence:
            optimization
              .confidence,
        },
      }

    const nextPersonalization = {
      ...existingPersonalization,

      plan_status:
        'needs_plan_generation',

      reoptimization_status:
        'complete',

      pending_reoptimization_sections:
        [],

      pending_reoptimization_started_at:
        null,

      optimization_engine:
        'openai',

      optimization_model:
        model,

      optimization_tier:
        effectiveTier,

      last_reoptimized_at:
        timestamp,

      last_reoptimized_source:
        source,

      ai_optimization:
        optimization,

      recommended_emphasis:
        optimization
          .recommended_emphasis,

      previous_optimization_snapshot_id:
        snapshotId,

      previous_optimization_free_revert_until:
        freeRevertUntil,

      ai_optimization_history:
        [
          ...previousHistory.slice(
            -9,
          ),

          optimizationHistoryEntry,
        ],
    }

    const {
      error:
        saveError,
    } =
      await admin
        .from('profiles')
        .update({
          development_archetype:
            optimization
              .development_archetype,

          ai_focus_summary:
            optimization
              .primary_focus,

          strengths:
            optimization
              .strengths,

          weaknesses:
            optimization
              .weaknesses,

          plan_generated:
            false,

          personalization_data:
            nextPersonalization,
        })
        .eq(
          'id',
          user.id,
        )

    if (
      saveError
    ) {
      console.error(
        'AI optimization save failed:',
        saveError,
      )

      if (
        snapshotId
      ) {
        await admin
          .from(
            'optimization_snapshots',
          )
          .delete()
          .eq(
            'id',
            snapshotId,
          )
      }

      return jsonResponse(
        {
          error:
            'AI optimization completed but could not be saved. No re-optimization credit was consumed.',
        },
        500,
      )
    }

    try {
      await incrementReoptimizationUsage(
        admin,
        user.id,
      )
    } catch (
      usageError
    ) {
      console.error(
        'CRITICAL: optimization saved but usage counter failed:',
        usageError,
      )
    }

    if (
      pendingBatch
    ) {
      const {
        error:
          batchDeleteError,
      } =
        await admin
          .from(
            'pending_preference_batches',
          )
          .delete()
          .eq(
            'user_id',
            user.id,
          )

      if (
        batchDeleteError
      ) {
        console.error(
          'Could not delete pending preference batch. Falling back to a clean baseline:',
          batchDeleteError,
        )

        const {
          data:
            refreshedProfile,
        } = await admin
          .from('profiles')
          .select('*')
          .eq(
            'id',
            user.id,
          )
          .single()

        if (
          refreshedProfile
        ) {
          await admin
            .from(
              'pending_preference_batches',
            )
            .update({
              baseline_profile:
                refreshedProfile,

              pending_sections:
                [],
            })
            .eq(
              'user_id',
              user.id,
            )
        }
      }
    }

    /*
      Keep exactly ONE active reset point.

      The reset table is the source of truth. We do not depend on a
      JSON pointer in profiles because a stale client/profile refresh
      should never make a valid reset disappear.
    */
    if (
      snapshotId
    ) {
      const {
        error:
          supersededDeleteError,
      } = await admin
        .from(
          'optimization_snapshots',
        )
        .delete()
        .eq(
          'user_id',
          user.id,
        )
        .is(
          'restored_at',
          null,
        )
        .neq(
          'id',
          snapshotId,
        )

      if (
        supersededDeleteError
      ) {
        console.error(
          'Could not delete superseded optimization reset snapshots:',
          supersededDeleteError,
        )
      }
    }

    return jsonResponse({
      success: true,

      source,

      tier:
        effectiveTier,

      model,

      optimization,

      usage: {
        reoptimizations_used:
          reoptimizationsUsed +
          1,

        reoptimizations_limit:
          reoptimizationLimit,
      },

      undo: {
        snapshot_id:
          snapshotId,

        free_revert_until:
          freeRevertUntil,

        undo_window_seconds:
          undoWindowSeconds,
      },
    })
  } catch (error) {
    console.error(
      'optimize-player function error:',
      error,
    )

    return jsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unexpected optimization error.',
      },
      500,
    )
  }
})

async function incrementReoptimizationUsage(
  admin: ReturnType<
    typeof createClient
  >,
  userId: string,
) {
  const periodStart =
    getCurrentPeriodStart()

  const {
    data:
      existing,
    error:
      existingError,
  } =
    await admin
      .from(
        'monthly_usage',
      )
      .select(
        'reoptimizations_used, recorded_analyses_used, live_ai_seconds_used',
      )
      .eq(
        'user_id',
        userId,
      )
      .eq(
        'period_start',
        periodStart,
      )
      .maybeSingle()

  if (
    existingError
  ) {
    throw existingError
  }

  const {
    error:
      usageError,
  } =
    await admin
      .from(
        'monthly_usage',
      )
      .upsert(
        {
          user_id:
            userId,

          period_start:
            periodStart,

          reoptimizations_used:
            Number(
              existing
                ?.reoptimizations_used ||
              0,
            ) +
            1,

          recorded_analyses_used:
            Number(
              existing
                ?.recorded_analyses_used ||
              0,
            ),

          live_ai_seconds_used:
            Number(
              existing
                ?.live_ai_seconds_used ||
              0,
            ),
        },
        {
          onConflict:
            'user_id,period_start',
        },
      )

  if (
    usageError
  ) {
    throw usageError
  }
}

function getCurrentPeriodStart() {
  const now =
    new Date()

  const year =
    now.getUTCFullYear()

  const month =
    String(
      now.getUTCMonth() +
      1,
    ).padStart(
      2,
      '0',
    )

  return `${year}-${month}-01`
}

function buildOptimizationSnapshot(
  profile: Record<
    string,
    any
  >,
) {
  const personalization =
    safeObject(
      profile
        .personalization_data,
    )

  return {
    development_archetype:
      profile
        .development_archetype ??
      null,

    ai_focus_summary:
      profile
        .ai_focus_summary ??
      null,

    strengths:
      safeArray(
        profile.strengths,
      ),

    weaknesses:
      safeArray(
        profile.weaknesses,
      ),

    plan_generated:
      Boolean(
        profile
          .plan_generated,
      ),

    ai_optimization:
      personalization
        .ai_optimization ??
      null,

    recommended_emphasis:
      personalization
        .recommended_emphasis ??
      [],

    optimization_engine:
      personalization
        .optimization_engine ??
      null,

    optimization_model:
      personalization
        .optimization_model ??
      null,

    optimization_tier:
      personalization
        .optimization_tier ??
      null,

    plan_status:
      personalization
        .plan_status ??
      null,

    reoptimization_status:
      personalization
        .reoptimization_status ??
      null,

    last_reoptimized_at:
      personalization
        .last_reoptimized_at ??
      null,

    last_reoptimized_source:
      personalization
        .last_reoptimized_source ??
      null,
  }
}

function getPlanSnapshot(
  profile: Record<
    string,
    any
  >,
) {
  const personalization =
    safeObject(
      profile
        .personalization_data,
    )

  return safeObject(
    personalization
      .generated_plan ??
    personalization
      .current_plan ??
    personalization
      .plan_snapshot ??
    {},
  )
}

function normalizeTier(
  value: unknown,
):
  | 'rookie'
  | 'pro'
  | 'legendary'
{
  if (
    value === 'pro' ||
    value ===
      'legendary'
  ) {
    return value
  }

  return 'rookie'
}

function toNullableNumber(
  value: unknown,
) {
  if (
    value === null ||
    value === undefined
  ) {
    return null
  }

  const number =
    Number(value)

  return Number.isFinite(
    number,
  )
    ? number
    : null
}

function buildPlayerDNA(
  profile: Record<
    string,
    any
  >,
) {
  return {
    athlete: {
      age_range:
        profile.age_range ??
        null,

      height_cm:
        profile.height_cm ??
        null,

      weight_kg:
        profile.weight_kg ??
        null,

      dominant_hand:
        profile.dominant_hand ??
        null,

      basketball_experience:
        profile
          .basketball_experience ??
        null,
    },

    basketball_identity: {
      primary_position:
        profile
          .primary_position ??
        null,

      secondary_position:
        profile
          .secondary_position ??
        null,

      positions_to_train:
        safeArray(
          profile
            .positions_to_train,
        ),

      playstyles:
        safeArray(
          profile.playstyles,
        ),

      desired_roles:
        safeArray(
          profile
            .desired_roles,
        ),

      discover_playstyle:
        Boolean(
          profile
            .discover_playstyle,
        ),
    },

    skill_assessments: {
      shooting:
        safeObject(
          profile
            .shooting_assessment,
        ),

      ball_handling:
        safeObject(
          profile
            .ball_handling_assessment,
        ),

      finishing:
        safeObject(
          profile
            .finishing_assessment,
        ),

      passing:
        safeObject(
          profile
            .passing_assessment,
        ),

      defense:
        safeObject(
          profile
            .defense_assessment,
        ),

      basketball_iq:
        safeObject(
          profile
            .basketball_iq_assessment,
        ),
    },

    development: {
      current_strengths:
        safeArray(
          profile.strengths,
        ),

      current_weaknesses:
        safeArray(
          profile.weaknesses,
        ),

      goals:
        safeArray(
          profile.goals,
        ),

      priorities:
        safeArray(
          profile.priorities,
        ),

      short_term_goals:
        safeArrayOrText(
          profile
            .short_term_goals,
        ),

      long_term_goals:
        safeArrayOrText(
          profile
            .long_term_goals,
        ),

      game_problems:
        safeArrayOrText(
          profile
            .game_problems,
        ),

      confusing_game_situations:
        safeArrayOrText(
          profile
            .game_situations_confusing,
        ),

      target_team_level:
        profile
          .target_team_level ??
        null,

      tryout_date:
        profile.tryout_date ??
        null,
    },

    training_environment: {
      training_locations:
        safeArray(
          profile
            .training_locations,
        ),

      basketball_equipment:
        safeArray(
          profile
            .basketball_equipment,
        ),

      space_level:
        profile.space_level ??
        null,

      court_access:
        profile.court_access ??
        null,

      has_hoop:
        Boolean(
          profile.has_hoop,
        ),

      has_wall:
        Boolean(
          profile.has_wall,
        ),

      has_partner:
        Boolean(
          profile.has_partner,
        ),

      gym_access:
        Boolean(
          profile.gym_access,
        ),
    },

    schedule: {
      training_days_per_week:
        profile
          .training_days_per_week ??
        null,

      preferred_training_days:
        safeArray(
          profile
            .preferred_training_days,
        ),

      session_duration:
        profile
          .session_duration ??
        null,

      training_commitment:
        profile
          .training_commitment ??
        null,

      team_practices_per_week:
        profile
          .team_practices_per_week ??
        null,

      games_per_week:
        profile
          .games_per_week ??
        null,

      desired_basketball_sessions:
        profile
          .desired_basketball_sessions ??
        null,

      desired_strength_sessions:
        profile
          .desired_strength_sessions ??
        null,
    },

    strength_and_athleticism:
      {
        lifting_experience:
          profile
            .lifting_experience ??
          null,

        strength_equipment:
          safeArray(
            profile
              .strength_equipment,
          ),

        athletic_goals:
          safeArray(
            profile
              .athletic_goals,
          ),

        athleticism_assessment:
          safeObject(
            profile
              .athleticism_assessment,
          ),

        athletic_metrics:
          safeObject(
            profile
              .athletic_metrics,
          ),

        strength_metrics:
          safeObject(
            profile
              .strength_metrics,
          ),
      },

    recovery: {
      sleep_range:
        profile.sleep_range ??
        null,

      recovery_habits:
        safeArray(
          profile
            .recovery_habits,
        ),

      soreness_level:
        profile
          .soreness_level ??
        null,

      has_training_limitation:
        Boolean(
          profile
            .has_training_limitation,
        ),

      training_limitation_notes:
        profile
          .training_limitation_notes ??
        null,
    },

    fuel_and_nutrition: {
      diet_type:
        profile.diet_type ??
        null,

      allergies:
        safeArray(
          profile
            .food_allergies ??
            profile.allergies,
        ),

      restrictions:
        safeArray(
          profile
            .food_restrictions ??
            profile.restrictions,
        ),

      disliked_foods:
        safeArray(
          profile
            .disliked_foods,
        ),

      preferred_foods:
        safeArray(
          profile
            .preferred_foods,
        ),

      meals_per_day:
        profile
          .meals_per_day ??
        null,

      hydration_habits:
        profile
          .hydration_habits ??
        null,

      nutrition_goal:
        profile
          .nutrition_goal ??
        null,

      nutrition_preferences:
        safeObject(
          profile
            .nutrition_preferences,
        ),
    },

    custom_player_details:
      safeObject(
        profile
          .personalization_data
          ?.custom_details,
      ),
  }
}

function getSupabasePublishableKey() {
  const legacyAnonKey =
    Deno.env.get(
      'SUPABASE_ANON_KEY',
    )

  if (legacyAnonKey) {
    return legacyAnonKey
  }

  const rawKeys =
    Deno.env.get(
      'SUPABASE_PUBLISHABLE_KEYS',
    )

  if (!rawKeys) {
    throw new Error(
      'Supabase publishable key is unavailable.',
    )
  }

  try {
    const parsed =
      JSON.parse(
        rawKeys,
      )

    const defaultKey =
      parsed.default

    if (
      typeof defaultKey ===
        'string' &&
      defaultKey.length > 0
    ) {
      return defaultKey
    }

    const firstKey =
      Object.values(
        parsed,
      ).find(
        (value) =>
          typeof value ===
            'string' &&
          value.length > 0,
      )

    if (
      typeof firstKey ===
      'string'
    ) {
      return firstKey
    }
  } catch (
    error
  ) {
    console.error(
      'Could not parse Supabase publishable keys:',
      error,
    )
  }

  throw new Error(
    'Could not resolve Supabase publishable key.',
  )
}

function extractOutputText(
  response: any,
) {
  if (
    typeof response
      ?.output_text ===
      'string' &&
    response.output_text
  ) {
    return response.output_text
  }

  const output =
    Array.isArray(
      response?.output,
    )
      ? response.output
      : []

  for (
    const item of output
  ) {
    const content =
      Array.isArray(
        item?.content,
      )
        ? item.content
        : []

    for (
      const part of content
    ) {
      if (
        part?.type ===
          'output_text' &&
        typeof part.text ===
          'string'
      ) {
        return part.text
      }
    }
  }

  return null
}

function safeArray(
  value: unknown,
) {
  return Array.isArray(
    value,
  )
    ? value
    : []
}

function safeObject(
  value: unknown,
) {
  return (
    value &&
    typeof value ===
      'object' &&
    !Array.isArray(value)
  )
    ? value
    : {}
}

function safeArrayOrText(
  value: unknown,
) {
  if (
    Array.isArray(value)
  ) {
    return value
  }

  if (
    typeof value ===
    'string'
  ) {
    return value
  }

  return null
}

function jsonResponse(
  data: unknown,
  status = 200,
) {
  return new Response(
    JSON.stringify(data),
    {
      status,

      headers: {
        ...corsHeaders,

        'Content-Type':
          'application/json',
      },
    },
  )
}