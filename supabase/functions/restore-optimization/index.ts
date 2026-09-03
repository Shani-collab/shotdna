import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods':
    'POST, OPTIONS',
}

const RESTORE_PROFILE_FIELDS = [
  'age_range',
  'height_cm',
  'weight_kg',
  'dominant_hand',
  'basketball_experience',

  'primary_position',
  'secondary_position',
  'positions_to_train',
  'playstyles',
  'discover_playstyle',

  'shooting_assessment',
  'ball_handling_assessment',
  'finishing_assessment',
  'passing_assessment',
  'defense_assessment',
  'basketball_iq_assessment',
  'game_situations_confusing',

  'goals',
  'priorities',

  'training_locations',
  'basketball_equipment',
  'has_hoop',
  'has_wall',
  'has_partner',

  'training_days_per_week',
  'preferred_training_days',
  'session_duration',
  'training_commitment',
  'team_practices_per_week',
  'games_per_week',

  'gym_access',
  'lifting_experience',
  'strength_equipment',
  'athletic_goals',
  'athleticism_assessment',

  'diet_type',
  'food_allergies',
  'food_restrictions',
  'preferred_foods',
  'disliked_foods',
  'nutrition_goal',
  'hydration_habits',

  'sleep_range',
  'recovery_habits',
  'soreness_level',
  'has_training_limitation',
  'training_limitation_notes',
] as const

const PLAN_CUSTOM_DETAIL_KEYS = [
  'athlete_profile',
  'position_playstyle',
  'shooting_notes',
  'handling_notes',
  'finishing_notes',
  'passing_notes',
  'defense_notes',
  'basketball_iq_notes',
  'goal_notes',
  'training_setup',
  'schedule_notes',
  'strength_notes',
  'nutrition_notes',
  'recovery_notes',
]

const OPTIMIZATION_PERSONALIZATION_KEYS = [
  'ai_optimization',
  'recommended_emphasis',
  'optimization_engine',
  'optimization_model',
  'optimization_tier',
  'last_reoptimized_at',
  'last_reoptimized_source',
  'plan_status',
  'reoptimization_status',
]

Deno.serve(async (req) => {
  if (
    req.method ===
    'OPTIONS'
  ) {
    return new Response(
      'ok',
      {
        headers:
          corsHeaders,
      },
    )
  }

  if (
    req.method !==
    'POST'
  ) {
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

    if (
      !authorization
    ) {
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

    const serviceRoleKey =
      Deno.env.get(
        'SUPABASE_SERVICE_ROLE_KEY',
      )

    if (
      !supabaseUrl ||
      !serviceRoleKey
    ) {
      throw new Error(
        'Supabase server configuration is unavailable.',
      )
    }

    const publishableKey =
      getSupabasePublishableKey()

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
      return jsonResponse(
        {
          error:
            'Invalid or expired session.',
        },
        401,
      )
    }

    let body: {
      snapshot_id?: string
    } = {}

    try {
      body =
        await req.json()
    } catch {
      body = {}
    }

    const snapshotId =
      typeof body
        .snapshot_id ===
        'string'
        ? body.snapshot_id
        : ''

    if (
      !snapshotId
    ) {
      return jsonResponse(
        {
          error:
            'Missing optimization snapshot.',
        },
        400,
      )
    }

    const {
      data:
        snapshot,
      error:
        snapshotError,
    } =
      await supabase
        .from(
          'optimization_snapshots',
        )
        .select('*')
        .eq(
          'id',
          snapshotId,
        )
        .eq(
          'user_id',
          user.id,
        )
        .single()

    if (
      snapshotError ||
      !snapshot
    ) {
      return jsonResponse(
        {
          error:
            'Previous optimization snapshot was not found.',
        },
        404,
      )
    }

    if (
      snapshot.restored_at
    ) {
      return jsonResponse(
        {
          error:
            'This optimization snapshot has already been restored.',
        },
        409,
      )
    }

    const {
      data:
        pendingBatch,
      error:
        pendingError,
    } =
      await supabase
        .from(
          'pending_preference_batches',
        )
        .select(
          'user_id',
        )
        .eq(
          'user_id',
          user.id,
        )
        .maybeSingle()

    if (
      pendingError
    ) {
      console.error(
        'Pending preference lookup failed:',
        pendingError,
      )
    }

    if (
      pendingBatch
    ) {
      return jsonResponse(
        {
          error:
            'You currently have new pending Player DNA edits. Revert or apply those changes before restoring an older optimization.',
        },
        409,
      )
    }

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
      return jsonResponse(
        {
          error:
            'Could not verify your SHOTDNA plan.',
        },
        500,
      )
    }

    const now =
      Date.now()

    const freeUntil =
      new Date(
        snapshot
          .free_revert_until,
      ).getTime()

    const freeRestore =
      Number.isFinite(
        freeUntil,
      ) &&
      now <= freeUntil

    const limit =
      toNullableNumber(
        access
          ?.limits
          ?.reoptimizations_per_month,
      )

    const used =
      Number(
        access
          ?.usage
          ?.reoptimizations_used ||
        0,
      )

    if (
      !freeRestore &&
      limit !== null &&
      used >= limit
    ) {
      return jsonResponse(
        {
          error:
            'Your monthly AI re-optimization limit has been reached, so this expired snapshot cannot be restored yet.',

          code:
            'REOPTIMIZATION_LIMIT_REACHED',
        },
        429,
      )
    }

    const {
      data:
        currentProfile,
      error:
        currentProfileError,
    } =
      await admin
        .from('profiles')
        .select('*')
        .eq(
          'id',
          user.id,
        )
        .single()

    if (
      currentProfileError ||
      !currentProfile
    ) {
      return jsonResponse(
        {
          error:
            'Could not load your current Player DNA.',
        },
        404,
      )
    }

    const {
      data:
        latestActiveSnapshot,
      error:
        latestActiveSnapshotError,
    } = await admin
      .from(
        'optimization_snapshots',
      )
      .select(
        'id',
      )
      .eq(
        'user_id',
        user.id,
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
      .maybeSingle()

    if (
      latestActiveSnapshotError
    ) {
      console.error(
        'Could not verify active reset point:',
        latestActiveSnapshotError,
      )

      return jsonResponse(
        {
          error:
            'Could not verify your active reset point.',
        },
        500,
      )
    }

    if (
      !latestActiveSnapshot ||
      latestActiveSnapshot.id !==
        snapshotId
    ) {
      return jsonResponse(
        {
          error:
            'That reset point has been replaced by a newer optimization and can no longer be restored.',

          code:
            'RESET_POINT_SUPERSEDED',
        },
        409,
      )
    }

    const baseline =
      safeObject(
        snapshot
          .profile_snapshot,
      )

    const optimization =
      safeObject(
        snapshot
          .optimization_snapshot,
      )

    const planSnapshot =
      safeObject(
        snapshot
          .plan_snapshot,
      )

    const restorePayload:
      Record<
        string,
        unknown
      > =
      {}

    for (
      const field
      of RESTORE_PROFILE_FIELDS
    ) {
      if (
        Object.prototype
          .hasOwnProperty
          .call(
            baseline,
            field,
          )
      ) {
        restorePayload[
          field
        ] =
          baseline[field]
      }
    }

    restorePayload
      .development_archetype =
      optimization
        .development_archetype ??
      baseline
        .development_archetype ??
      null

    restorePayload
      .ai_focus_summary =
      optimization
        .ai_focus_summary ??
      baseline
        .ai_focus_summary ??
      null

    restorePayload
      .strengths =
      Array.isArray(
        optimization
          .strengths,
      )
        ? optimization
            .strengths
        : safeArray(
            baseline
              .strengths,
          )

    restorePayload
      .weaknesses =
      Array.isArray(
        optimization
          .weaknesses,
      )
        ? optimization
            .weaknesses
        : safeArray(
            baseline
              .weaknesses,
          )

    restorePayload
      .plan_generated =
      Boolean(
        optimization
          .plan_generated ??
        baseline
          .plan_generated,
      )

    const currentPersonalization =
      safeObject(
        currentProfile
          .personalization_data,
      )

    const baselinePersonalization =
      safeObject(
        baseline
          .personalization_data,
      )

    const restoredPersonalization = {
      ...currentPersonalization,
    }

    for (
      const key
      of OPTIMIZATION_PERSONALIZATION_KEYS
    ) {
      if (
        Object.prototype
          .hasOwnProperty
          .call(
            optimization,
            key,
          )
      ) {
        restoredPersonalization[
          key
        ] =
          optimization[key]
      } else if (
        Object.prototype
          .hasOwnProperty
          .call(
            baselinePersonalization,
            key,
          )
      ) {
        restoredPersonalization[
          key
        ] =
          baselinePersonalization[
            key
          ]
      } else {
        delete restoredPersonalization[
          key
        ]
      }
    }

    const currentDetails =
      safeObject(
        currentPersonalization
          .custom_details,
      )

    const baselineDetails =
      safeObject(
        baselinePersonalization
          .custom_details,
      )

    const restoredDetails = {
      ...currentDetails,
    }

    for (
      const key
      of PLAN_CUSTOM_DETAIL_KEYS
    ) {
      if (
        Object.prototype
          .hasOwnProperty
          .call(
            baselineDetails,
            key,
          )
      ) {
        restoredDetails[
          key
        ] =
          baselineDetails[
            key
          ]
      } else {
        delete restoredDetails[
          key
        ]
      }
    }

    restoredPersonalization
      .custom_details =
      restoredDetails

    restoredPersonalization
      .pending_reoptimization_sections =
      []

    restoredPersonalization
      .pending_reoptimization_started_at =
      null

    restoredPersonalization
      .previous_optimization_snapshot_id =
      null

    restoredPersonalization
      .previous_optimization_free_revert_until =
      null

    restoredPersonalization
      .last_optimization_restore_at =
      new Date()
        .toISOString()

    restoredPersonalization
      .last_optimization_restore_was_free =
      freeRestore

    if (
      Object.keys(
        planSnapshot,
      ).length > 0
    ) {
      restoredPersonalization
        .current_plan =
        planSnapshot
    }

    restorePayload
      .personalization_data =
      restoredPersonalization

    const {
      error:
        restoreError,
    } =
      await admin
        .from('profiles')
        .update(
          restorePayload,
        )
        .eq(
          'id',
          user.id,
        )

    if (
      restoreError
    ) {
      console.error(
        'Optimization restore failed:',
        restoreError,
      )

      return jsonResponse(
        {
          error:
            'Could not restore the previous optimization. No credit was consumed.',
        },
        500,
      )
    }

    let consumedCredit =
      false

    if (
      !freeRestore
    ) {
      try {
        await incrementReoptimizationUsage(
          admin,
          user.id,
        )

        consumedCredit =
          true
      } catch (
        usageError
      ) {
        console.error(
          'CRITICAL: restore succeeded but usage counter failed:',
          usageError,
        )
      }
    }

    const {
      error:
        snapshotUpdateError,
    } =
      await admin
        .from(
          'optimization_snapshots',
        )
        .update({
          restored_at:
            new Date()
              .toISOString(),

          restore_consumed_credit:
            consumedCredit,
        })
        .eq(
          'id',
          snapshotId,
        )

    if (
      snapshotUpdateError
    ) {
      console.error(
        'Could not mark snapshot restored:',
        snapshotUpdateError,
      )
    }

    return jsonResponse({
      success: true,

      free_restore:
        freeRestore,

      consumed_credit:
        consumedCredit,

      restored_snapshot_id:
        snapshotId,
    })
  } catch (
    error
  ) {
    console.error(
      'restore-optimization error:',
      error,
    )

    return jsonResponse(
      {
        error:
          error instanceof
          Error
            ? error.message
            : 'Unexpected optimization restore error.',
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
    now
      .getUTCFullYear()

  const month =
    String(
      now
        .getUTCMonth() +
      1,
    ).padStart(
      2,
      '0',
    )

  return `${year}-${month}-01`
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
):
  Record<
    string,
    any
  >
{
  return (
    value &&
    typeof value ===
      'object' &&
    !Array.isArray(
      value,
    )
  )
    ? value as Record<
        string,
        any
      >
    : {}
}

function getSupabasePublishableKey() {
  const legacyAnonKey =
    Deno.env.get(
      'SUPABASE_ANON_KEY',
    )

  if (
    legacyAnonKey
  ) {
    return legacyAnonKey
  }

  const rawKeys =
    Deno.env.get(
      'SUPABASE_PUBLISHABLE_KEYS',
    )

  if (
    !rawKeys
  ) {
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
      defaultKey.length >
        0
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
          value.length >
            0,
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

function jsonResponse(
  data: unknown,
  status = 200,
) {
  return new Response(
    JSON.stringify(
      data,
    ),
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
