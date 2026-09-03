import {
    useEffect,
    useMemo,
    useState,
  } from 'react'
  
  import {
    useNavigate,
  } from 'react-router-dom'
  
  import { supabase } from '../../lib/supabase'
  
  import {
    ACCENT_PRESETS,
    BACKGROUND_PRESETS,
    applyTheme,
    buildThemeStyle,
    isHexColor,
    resolveHoverColor,
    resolveThemeColor,
  } from '../../lib/theme'
  
  import './Preferences.css'
  
  const SECTIONS = [
    {
      id: 'athlete',
      number: '01',
      title: 'Athlete Profile',
      subtitle:
        'Body context, dominant hand and basketball experience.',
      reoptimize: true,
    },
  
    {
      id: 'position',
      number: '02',
      title: 'Position + Playstyle',
      subtitle:
        'Current position, future roles and how you play.',
      reoptimize: true,
    },
  
    {
      id: 'shooting',
      number: '03',
      title: 'Shooting DNA',
      subtitle:
        'Update your jumper strengths and weaknesses.',
      reoptimize: true,
    },
  
    {
      id: 'handling',
      number: '04',
      title: 'Ball Handling DNA',
      subtitle:
        'Control, creation and pressure handling.',
      reoptimize: true,
    },
  
    {
      id: 'offense',
      number: '05',
      title: 'Finishing + Playmaking',
      subtitle:
        'Scoring at the rim and creating for teammates.',
      reoptimize: true,
    },
  
    {
      id: 'defense',
      number: '06',
      title: 'Defense + Basketball IQ',
      subtitle:
        'Defense, reads and decision-making.',
      reoptimize: true,
    },
  
    {
      id: 'goals',
      number: '07',
      title: 'Development Goals',
      subtitle:
        'Change what SHOTDNA should prioritize.',
      reoptimize: true,
    },
  
    {
      id: 'environment',
      number: '08',
      title: 'Training Environment',
      subtitle:
        'Court access, space, equipment and partners.',
      reoptimize: true,
    },
  
    {
      id: 'schedule',
      number: '09',
      title: 'Training Schedule',
      subtitle:
        'Days, session length, practices and games.',
      reoptimize: true,
    },
  
    {
      id: 'strength',
      number: '10',
      title: 'Strength + Athleticism',
      subtitle:
        'Gym access, equipment and athletic goals.',
      reoptimize: true,
    },
  
    {
      id: 'fuel',
      number: '11',
      title: 'Fuel + Nutrition',
      subtitle:
        'Diet, restrictions and fueling preferences.',
      reoptimize: true,
    },
  
    {
      id: 'recovery',
      number: '12',
      title: 'Recovery',
      subtitle:
        'Sleep, soreness and recovery habits.',
      reoptimize: true,
    },
  
    {
      id: 'motivation',
      number: '13',
      title: 'Motivation + Privacy',
      subtitle:
        'Competition, leaderboards and visibility.',
      reoptimize: false,
    },
  
    {
      id: 'appearance',
      number: '14',
      title: 'Appearance',
      subtitle:
        'Background, accent and button hover colors.',
      reoptimize: false,
    },
  ]
  
  const POSITIONS = [
    'Point Guard',
    'Shooting Guard',
    'Small Forward',
    'Power Forward',
    'Center',
    'Positionless',
  ]
  
  const PLAYSTYLES = [
    'Floor General',
    'Pass-First Playmaker',
    'Shot Creator',
    'Sharpshooter',
    'Catch-and-Shoot Specialist',
    'Three-Level Scorer',
    'Slasher',
    'Athletic Finisher',
    'Isolation Scorer',
    'Pick-and-Roll Ball Handler',
    'Off-Ball Scorer',
    'Transition Scorer',
    'Post Scorer',
    'Point-of-Attack Defender',
    'Perimeter Defender',
    'Help Defender',
    'Rim Protector',
    'Rebounder',
    'Two-Way Player',
    'High-Energy / Hustle Player',
  ]
  
  const SHOOTING_SKILLS = [
    'Catch and shoot',
    'Spot-up shooting',
    'Midrange',
    'Three-point shooting',
    'Free throws',
    'Pull-up shooting',
    'Stepbacks',
    'Shooting off the dribble',
    'Shooting off movement',
    'Contested shooting',
    'Shot preparation',
    'Shot consistency',
    'Range',
    'Shooting under fatigue',
  ]
  
  const HANDLING_SKILLS = [
    'Weak-hand control',
    'Pound dribbles',
    'Crossovers',
    'Between-the-legs',
    'Behind-the-back',
    'Hesitations',
    'In-and-out',
    'Change of pace',
    'Change of direction',
    'Retreat dribbles',
    'Protecting the ball',
    'Handling pressure',
    'Creating separation',
    'Combo moves',
    'Dribbling while scanning',
  ]
  
  const FINISHING_SKILLS = [
    'Strong-hand layups',
    'Weak-hand layups',
    'Reverse finishes',
    'Floaters',
    'Euro steps',
    'Hop steps',
    'Contact finishing',
    'Finishing through traffic',
    'Wrong-foot finishes',
    'Inside-hand finishes',
    'Rim touch',
    'Dunking',
    'Finishing footwork',
  ]
  
  const PASSING_SKILLS = [
    'Passing accuracy',
    'Weak-hand passing',
    'Chest passes',
    'Bounce passes',
    'Overhead passes',
    'Pocket passes',
    'Skip passes',
    'One-hand passes',
    'Passing on the move',
    'Drive-and-kick reads',
    'Pick-and-roll reads',
    'Reading help defense',
    'Passing windows',
    'Decision speed',
    'Turnover control',
    'Court vision',
  ]
  
  const DEFENSE_SKILLS = [
    'Defensive stance',
    'Lateral movement',
    'Staying in front',
    'Closeouts',
    'Screen navigation',
    'Help defense',
    'Recoveries',
    'Contesting shots',
    'Shot blocking',
    'Steals',
    'Passing-lane anticipation',
    'Post defense',
    'Rebounding',
    'Defensive IQ',
  ]
  
  const IQ_SKILLS = [
    'Spacing',
    'Cutting',
    'Reading defenses',
    'Reading screens',
    'Pick-and-roll decisions',
    'Help-side recognition',
    'Transition decisions',
    'Shot selection',
    'Off-ball movement',
    'Knowing when to pass',
    'Tempo control',
    'Game awareness',
  ]
  
  const GOALS = [
    'Make school team',
    'Make club / AAU',
    'Become a starter',
    'Prepare for tryouts',
    'Improve handles',
    'Improve shooting',
    'Improve finishing',
    'Improve passing',
    'Improve basketball IQ',
    'Improve defense',
    'Become more athletic',
    'Jump higher',
    'Get faster',
    'Get stronger',
    'Improve conditioning',
    'Improve confidence',
    'Become a better Point Guard',
    'Become a better scorer',
    'Become a complete two-way player',
    'Play college basketball',
    'Train competitively',
  ]
  
  const TRAINING_LOCATIONS = [
    'Full court',
    'Half court',
    'Outdoor court',
    'Driveway',
    'Gym',
    'Garage',
    'Basement',
    'Bedroom / small space',
    'Open outdoor area',
  ]
  
  const BASKETBALL_EQUIPMENT = [
    'Basketball',
    'Hoop',
    'Wall',
    'Partner',
    'Cones',
    'Chairs',
    'Resistance bands',
    'Agility ladder',
    'Jump rope',
    'Medicine ball',
  ]
  
  const STRENGTH_EQUIPMENT = [
    'Dumbbells',
    'Barbell',
    'Bench',
    'Squat rack',
    'Cable machine',
    'Resistance bands',
    'Pull-up bar',
    'Medicine ball',
    'Full gym',
  ]
  
  const ATHLETIC_GOALS = [
    'Basketball strength',
    'Vertical jump',
    'Acceleration',
    'Top speed',
    'Agility',
    'Explosiveness',
    'Core strength',
    'Upper-body strength',
    'Lower-body strength',
    'Conditioning',
    'Mobility',
  ]
  
  const MOTIVATION = [
    'XP',
    'Levels',
    'Streaks',
    'Friends',
    'Leaderboards',
    'Challenges',
    'Personal bests',
    'Weekly goals',
  ]
  
  const DAYS = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ]


  const SECTION_CUSTOM_DETAIL_KEYS = {
    athlete: ['athlete_profile'],
    position: ['position_playstyle'],
    shooting: ['shooting_notes'],
    handling: ['handling_notes'],
    offense: ['finishing_notes', 'passing_notes'],
    defense: ['defense_notes', 'basketball_iq_notes'],
    goals: ['goal_notes'],
    environment: ['training_setup'],
    schedule: ['schedule_notes'],
    strength: ['strength_notes'],
    fuel: ['nutrition_notes'],
    recovery: ['recovery_notes'],
  }
  
  export default function Preferences({
    session,
    onProfileUpdated,
  }) {
    const navigate =
      useNavigate()
  
    const [
      profile,
      setProfile,
    ] = useState(null)
  
    const [
      draft,
      setDraft,
    ] = useState(null)
  
    const [
      selectedSection,
      setSelectedSection,
    ] = useState(null)
  
    const [
      loading,
      setLoading,
    ] = useState(true)
  
    const [
      saving,
      setSaving,
    ] = useState(false)
  
    const [
      reverting,
      setReverting,
    ] = useState(false)

    const [
      pendingBatch,
      setPendingBatch,
    ] = useState(null)

    const [
      access,
      setAccess,
    ] = useState(null)

    const [
      confirmReoptimization,
      setConfirmReoptimization,
    ] = useState(false)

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
        loadProfile()
      }
    }, [
      session?.user?.id,
    ])
  
    async function loadProfile() {
      setLoading(true)
      setError('')

      const [
        profileResult,
        batchResult,
        accessResult,
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq(
            'id',
            session.user.id,
          )
          .single(),

        supabase
          .from('pending_preference_batches')
          .select('*')
          .eq(
            'user_id',
            session.user.id,
          )
          .maybeSingle(),

        supabase
          .rpc(
            'get_my_shotdna_access',
          ),
      ])

      if (
        profileResult.error
      ) {
        console.error(
          profileResult.error,
        )

        setError(
          'Could not load your Player DNA.',
        )

        setLoading(false)
        return
      }

      if (
        batchResult.error
      ) {
        console.error(
          'Could not load pending preference batch:',
          batchResult.error,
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

      const prepared =
        prepareProfile(
          profileResult.data,
        )

      const batch =
        batchResult.data ||
        null

      if (batch) {
        prepared
          .personalization_data
          .pending_reoptimization_sections =
          safeArray(
            batch.pending_sections,
          )
      }

      setPendingBatch(
        batch,
      )

      setAccess(
        accessResult.data ||
        null,
      )

      setProfile(
        prepared,
      )

      setDraft(
        cloneProfile(
          prepared,
        ),
      )

      setLoading(false)
    }

    function openSection(
      sectionId,
    ) {
      setDraft(
        cloneProfile(
          profile,
        ),
      )
  
      setSelectedSection(
        sectionId,
      )
  
      setError('')
      setMessage('')
  
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  
    function cancelEditing() {
      setDraft(
        cloneProfile(
          profile,
        ),
      )
  
      setSelectedSection(
        null,
      )
  
      setError('')
    }
  
    function updateField(
      field,
      value,
    ) {
      setDraft(
        (current) => ({
          ...current,
          [field]: value,
        }),
      )
    }
  
    function toggleArray(
      field,
      value,
    ) {
      setDraft(
        (current) => {
          const values =
            safeArray(
              current[field],
            )
  
          return {
            ...current,
  
            [field]:
              values.includes(
                value,
              )
                ? values.filter(
                    (item) =>
                      item !==
                      value,
                  )
                : [
                    ...values,
                    value,
                  ],
          }
        },
      )
    }
  
    function updateAssessment(
      field,
      value,
    ) {
      updateField(
        field,
        value,
      )
    }
  
    function updateCustomDetail(
      key,
      value,
    ) {
      setDraft(
        (current) => ({
          ...current,
  
          personalization_data: {
            ...(
              current
                .personalization_data ||
              {}
            ),
  
            custom_details: {
              ...(
                current
                  .personalization_data
                  ?.custom_details ||
                {}
              ),
  
              [key]:
                value,
            },
          },
        }),
      )
    }
  
    function updateAppearanceSetting(
      key,
      value,
    ) {
      setDraft(
        (current) => ({
          ...current,
  
          personalization_data: {
            ...(
              current
                .personalization_data ||
              {}
            ),
  
            appearance: {
              ...(
                current
                  .personalization_data
                  ?.appearance ||
                {}
              ),
  
              [key]:
                value,
            },
          },
        }),
      )
    }
  
    async function saveSection() {
      const section =
        SECTIONS.find(
          (item) =>
            item.id ===
            selectedSection,
        )

      if (!section) {
        return
      }

      setSaving(true)
      setError('')
      setMessage('')

      const payload =
        buildSectionPayload(
          selectedSection,
          draft,
        )

      const personalizationData = {
        ...(
          draft
            .personalization_data ||
          {}
        ),
      }

      let batchRollback =
        null

      if (
        section.reoptimize
      ) {
        const currentPending =
          pendingBatch
            ? safeArray(
                pendingBatch
                  .pending_sections,
              )
            : []

        const nextPending =
          unique([
            ...currentPending,
            selectedSection,
          ])

        if (
          !pendingBatch
        ) {
          const baseline =
            makePendingBaseline(
              profile,
            )

          const {
            error:
              batchCreateError,
          } = await supabase
            .from(
              'pending_preference_batches',
            )
            .insert({
              user_id:
                session.user.id,

              baseline_profile:
                baseline,

              pending_sections:
                nextPending,
            })

          if (
            batchCreateError
          ) {
            console.error(
              'Could not create pending preference snapshot:',
              batchCreateError,
            )

            setSaving(false)

            setError(
              'Could not create a safe reset point, so SHOTDNA did not save this change.',
            )

            return
          }

          batchRollback = {
            type: 'delete',
          }
        } else {
          const {
            error:
              batchUpdateError,
          } = await supabase
            .from(
              'pending_preference_batches',
            )
            .update({
              pending_sections:
                nextPending,
            })
            .eq(
              'user_id',
              session.user.id,
            )

          if (
            batchUpdateError
          ) {
            console.error(
              'Could not update pending preference snapshot:',
              batchUpdateError,
            )

            setSaving(false)

            setError(
              'Could not update your reset point, so SHOTDNA did not save this change.',
            )

            return
          }

          batchRollback = {
            type: 'restore',
            pending_sections:
              currentPending,
          }
        }

        personalizationData
          .pending_reoptimization_sections =
          nextPending

        personalizationData
          .plan_status =
          'pending_reoptimization'

        personalizationData
          .reoptimization_status =
          'pending'

        personalizationData
          .last_preference_change_at =
          new Date().toISOString()

        personalizationData
          .pending_reoptimization_started_at =
          personalizationData
            .pending_reoptimization_started_at ||
          new Date().toISOString()

        payload.plan_generated =
          false
      }

      payload
        .personalization_data =
        personalizationData

      const {
        error:
          saveError,
      } = await supabase
        .from('profiles')
        .update(payload)
        .eq(
          'id',
          session.user.id,
        )

      if (
        saveError
      ) {
        console.error(
          saveError,
        )

        if (
          batchRollback
            ?.type ===
          'delete'
        ) {
          await supabase
            .from(
              'pending_preference_batches',
            )
            .delete()
            .eq(
              'user_id',
              session.user.id,
            )
        }

        if (
          batchRollback
            ?.type ===
          'restore'
        ) {
          await supabase
            .from(
              'pending_preference_batches',
            )
            .update({
              pending_sections:
                batchRollback
                  .pending_sections,
            })
            .eq(
              'user_id',
              session.user.id,
            )
        }

        setSaving(false)

        setError(
          'Could not save your changes.',
        )

        return
      }

      if (
        selectedSection ===
        'appearance'
      ) {
        const hover =
          personalizationData
            ?.appearance
            ?.button_hover ||
          'accent'

        applyTheme(
          draft
            .theme_background ||
            'midnight',

          draft
            .theme_accent ||
            'lime',

          hover,
        )
      }

      await loadProfile()

      if (
        onProfileUpdated
      ) {
        await onProfileUpdated()
      }

      setSaving(false)

      setSelectedSection(
        null,
      )

      if (
        section.reoptimize
      ) {
        setMessage(
          `${section.title} saved as pending. No AI generation used. You can keep editing, revert it for free, or re-optimize everything together.`,
        )
      } else {
        setMessage(
          `${section.title} updated. No AI generation needed.`,
        )
      }

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }

    async function revertPendingSection(
      sectionId,
    ) {
      if (
        !pendingBatch
      ) {
        setError(
          'This pending change was created before SHOTDNA started saving reset points. Use RESET OLD PENDING STATE instead.',
        )

        return
      }

      const pendingSections =
        safeArray(
          pendingBatch
            .pending_sections,
        )

      if (
        !pendingSections.includes(
          sectionId,
        )
      ) {
        return
      }

      setReverting(true)
      setError('')
      setMessage('')

      try {
        const baseline =
          prepareProfile(
            cloneProfile(
              pendingBatch
                .baseline_profile,
            ),
          )

        const sectionPayload =
          buildSectionPayload(
            sectionId,
            baseline,
          )

        const nextPending =
          pendingSections.filter(
            (value) =>
              value !==
              sectionId,
          )

        const currentPersonalization = {
          ...(
            profile
              .personalization_data ||
            {}
          ),
        }

        currentPersonalization
          .custom_details =
          restoreSectionCustomDetails(
            sectionId,

            currentPersonalization
              .custom_details,

            baseline
              .personalization_data
              ?.custom_details,
          )

        currentPersonalization
          .pending_reoptimization_sections =
          nextPending

        if (
          nextPending.length ===
          0
        ) {
          currentPersonalization
            .pending_reoptimization_started_at =
            null

          currentPersonalization
            .reoptimization_status =
            baseline
              .personalization_data
              ?.reoptimization_status ||
            'complete'

          currentPersonalization
            .plan_status =
            baseline
              .personalization_data
              ?.plan_status ||
            'needs_plan_generation'

          sectionPayload
            .plan_generated =
            Boolean(
              baseline
                .plan_generated,
            )
        } else {
          currentPersonalization
            .reoptimization_status =
            'pending'

          currentPersonalization
            .plan_status =
            'pending_reoptimization'

          sectionPayload
            .plan_generated =
            false
        }

        sectionPayload
          .personalization_data =
          currentPersonalization

        const {
          error:
            profileRevertError,
        } = await supabase
          .from('profiles')
          .update(
            sectionPayload,
          )
          .eq(
            'id',
            session.user.id,
          )

        if (
          profileRevertError
        ) {
          throw profileRevertError
        }

        if (
          nextPending.length ===
          0
        ) {
          const {
            error:
              batchDeleteError,
          } = await supabase
            .from(
              'pending_preference_batches',
            )
            .delete()
            .eq(
              'user_id',
              session.user.id,
            )

          if (
            batchDeleteError
          ) {
            throw batchDeleteError
          }
        } else {
          const {
            error:
              batchUpdateError,
          } = await supabase
            .from(
              'pending_preference_batches',
            )
            .update({
              pending_sections:
                nextPending,
            })
            .eq(
              'user_id',
              session.user.id,
            )

          if (
            batchUpdateError
          ) {
            throw batchUpdateError
          }
        }

        await loadProfile()

        if (
          onProfileUpdated
        ) {
          await onProfileUpdated()
        }

        setSelectedSection(
          null,
        )

        const section =
          SECTIONS.find(
            (item) =>
              item.id ===
              sectionId,
          )

        setMessage(
          `${section?.title || 'Section'} reverted to its pre-edit values. 0 AI generations used.`,
        )
      } catch (
        revertError
      ) {
        console.error(
          'Could not revert pending section:',
          revertError,
        )

        setError(
          'Could not revert that pending section.',
        )
      } finally {
        setReverting(false)
      }
    }

    async function revertAllPendingChanges() {
      if (
        !pendingBatch
      ) {
        return
      }

      const pendingSections =
        safeArray(
          pendingBatch
            .pending_sections,
        )

      if (
        pendingSections.length ===
        0
      ) {
        return
      }

      setReverting(true)
      setError('')
      setMessage('')

      try {
        const baseline =
          prepareProfile(
            cloneProfile(
              pendingBatch
                .baseline_profile,
            ),
          )

        const restorePayload =
          {}

        for (
          const sectionId
          of pendingSections
        ) {
          Object.assign(
            restorePayload,

            buildSectionPayload(
              sectionId,
              baseline,
            ),
          )
        }

        const currentPersonalization = {
          ...(
            profile
              .personalization_data ||
            {}
          ),
        }

        let restoredDetails =
          {
            ...(
              currentPersonalization
                .custom_details ||
              {}
            ),
          }

        for (
          const sectionId
          of pendingSections
        ) {
          restoredDetails =
            restoreSectionCustomDetails(
              sectionId,

              restoredDetails,

              baseline
                .personalization_data
                ?.custom_details,
            )
        }

        currentPersonalization
          .custom_details =
          restoredDetails

        currentPersonalization
          .pending_reoptimization_sections =
          []

        currentPersonalization
          .pending_reoptimization_started_at =
          null

        currentPersonalization
          .reoptimization_status =
          baseline
            .personalization_data
            ?.reoptimization_status ||
          'complete'

        currentPersonalization
          .plan_status =
          baseline
            .personalization_data
            ?.plan_status ||
          'needs_plan_generation'

        restorePayload
          .plan_generated =
          Boolean(
            baseline
              .plan_generated,
          )

        restorePayload
          .personalization_data =
          currentPersonalization

        const {
          error:
            profileRevertError,
        } = await supabase
          .from('profiles')
          .update(
            restorePayload,
          )
          .eq(
            'id',
            session.user.id,
          )

        if (
          profileRevertError
        ) {
          throw profileRevertError
        }

        const {
          error:
            batchDeleteError,
        } = await supabase
          .from(
            'pending_preference_batches',
          )
          .delete()
          .eq(
            'user_id',
            session.user.id,
          )

        if (
          batchDeleteError
        ) {
          throw batchDeleteError
        }

        await loadProfile()

        if (
          onProfileUpdated
        ) {
          await onProfileUpdated()
        }

        setMessage(
          'All pending Player DNA changes were reverted. 0 AI generations used.',
        )
      } catch (
        revertError
      ) {
        console.error(
          'Could not revert pending changes:',
          revertError,
        )

        setError(
          'Could not revert all pending changes.',
        )
      } finally {
        setReverting(false)
      }
    }

    async function resetLegacyPendingState() {
      if (
        pendingBatch
      ) {
        return
      }

      const legacyPending =
        getPendingSections(
          profile,
        )

      if (
        legacyPending.length ===
        0
      ) {
        return
      }

      setReverting(true)
      setError('')
      setMessage('')

      const personalization = {
        ...(
          profile
            .personalization_data ||
          {}
        ),

        pending_reoptimization_sections:
          [],

        pending_reoptimization_started_at:
          null,

        reoptimization_status:
          'complete',

        plan_status:
          'needs_plan_generation',
      }

      const {
        error:
          resetError,
      } = await supabase
        .from('profiles')
        .update({
          personalization_data:
            personalization,
        })
        .eq(
          'id',
          session.user.id,
        )

      setReverting(false)

      if (
        resetError
      ) {
        console.error(
          resetError,
        )

        setError(
          'Could not clear the old pending state.',
        )

        return
      }

      await loadProfile()

      if (
        onProfileUpdated
      ) {
        await onProfileUpdated()
      }

      setMessage(
        'Old pending status cleared for free. Your current preference values were kept.',
      )
    }

    function startPendingReoptimization() {
      const pending =
        getPendingSections(
          profile,
        )

      if (
        pending.length === 0
      ) {
        return
      }

      setConfirmReoptimization(
        true,
      )
    }

    function confirmPendingReoptimization() {
      setConfirmReoptimization(
        false,
      )

      navigate(
        '/optimizing?source=batched_preferences',
      )
    }

    const previewStyle =
      useMemo(
        () => {
          if (!draft) {
            return undefined
          }
  
          const hover =
            draft
              .personalization_data
              ?.appearance
              ?.button_hover ||
            'accent'
  
          return buildThemeStyle(
            draft
              .theme_background ||
              'midnight',
  
            draft
              .theme_accent ||
              'lime',
  
            hover,
          )
        },
        [
          draft,
        ],
      )
  
    if (loading) {
      return (
        <div className="preferences-page">
  
          <div className="preferences-loading">
            Loading Player DNA...
          </div>
  
        </div>
      )
    }
  
    if (!profile) {
      return (
        <div className="preferences-page">
  
          <div className="preferences-message error">
            {error ||
              'Player DNA unavailable.'}
          </div>
  
        </div>
      )
    }
  
    return (
      <div
        className="preferences-page"

        style={
          selectedSection ===
          'appearance'
            ? previewStyle
            : undefined
        }
      >
        {!selectedSection ? (
          <PreferencesHub
            profile={profile}

            pendingBatch={
              pendingBatch
            }

            access={access}

            message={message}

            error={error}

            reverting={
              reverting
            }

            openSection={
              openSection
            }

            startPendingReoptimization={
              startPendingReoptimization
            }

            revertAllPendingChanges={
              revertAllPendingChanges
            }

            resetLegacyPendingState={
              resetLegacyPendingState
            }

            openPlans={() =>
              navigate(
                '/plans',
              )
            }
          />
        ) : (
          <PreferenceEditor
            sectionId={
              selectedSection
            }

            profile={profile}

            pendingBatch={
              pendingBatch
            }

            draft={draft}

            updateField={
              updateField
            }

            toggleArray={
              toggleArray
            }

            updateAssessment={
              updateAssessment
            }

            updateCustomDetail={
              updateCustomDetail
            }

            updateAppearanceSetting={
              updateAppearanceSetting
            }

            cancelEditing={
              cancelEditing
            }

            saveSection={
              saveSection
            }

            revertPendingSection={
              revertPendingSection
            }

            saving={saving}

            reverting={
              reverting
            }

            error={error}
          />
        )}

        {confirmReoptimization && (
          <ReoptimizationWarning
            access={access}

            pendingCount={
              getPendingSections(
                profile,
              ).length
            }

            onCancel={() =>
              setConfirmReoptimization(
                false,
              )
            }

            onConfirm={
              confirmPendingReoptimization
            }
          />
        )}
      </div>
    )
  }

  function PreferencesHub({
    profile,
    pendingBatch,
    access,
    message,
    error,
    reverting,
    openSection,
    startPendingReoptimization,
    revertAllPendingChanges,
    resetLegacyPendingState,
    openPlans,
  }) {
    const pendingSections =
      getPendingSections(
        profile,
      )
  
    const pendingTitles =
      pendingSections
        .map(
          (sectionId) =>
            SECTIONS.find(
              (section) =>
                section.id ===
                sectionId,
            ),
        )
        .filter(Boolean)
  
    const hasPending =
      pendingTitles.length > 0
  
    return (
      <div className="preferences-shell">
  
        <div className="preferences-hero">
  
          <p className="eyebrow">
            PLAYER DNA
          </p>
  
          <h1>
            Preferences
          </h1>
  
          <p>
            Change as many sections as
            you want. SHOTDNA only uses
            one AI generation when you
            choose to re-optimize.
          </p>
  
          <button
            type="button"

            className="secondary-button"

            onClick={
              openPlans
            }

            style={{
              marginTop: '14px',
            }}
          >
            VIEW ROOKIE / PRO / LEGENDARY
          </button>

        </div>
  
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
  
        {hasPending && (
          <div
            style={{
              marginBottom: '24px',
              padding: '18px',
              border:
                '1px solid var(--accent-border)',
              borderRadius: '15px',
              background:
                'var(--accent-soft)',
            }}
          >
  
            <div
              style={{
                display: 'flex',
                justifyContent:
                  'space-between',
                gap: '16px',
                alignItems:
                  'flex-start',
                flexWrap: 'wrap',
                marginBottom: '14px',
              }}
            >
  
              <div>
  
                <p
                  className="eyebrow"
                  style={{
                    marginBottom:
                      '6px',
                  }}
                >
                  AI UPDATE PENDING
                </p>
  
                <h2
                  style={{
                    margin: 0,
                    fontSize: '21px',
                  }}
                >
                  {pendingTitles.length}{' '}
                  {pendingTitles.length ===
                  1
                    ? 'section'
                    : 'sections'}{' '}
                  changed
                </h2>
  
                <p
                  style={{
                    margin:
                      '7px 0 0',
                    color:
                      'var(--text-secondary)',
                    fontSize:
                      '12px',
                    lineHeight: 1.6,
                  }}
                >
                  Keep editing if you
                  want. No AI generation
                  has been used yet.
                </p>
  
              </div>
  
              <div
                style={{
                  padding:
                    '7px 10px',
                  border:
                    '1px solid var(--accent-border)',
                  borderRadius:
                    '999px',
                  color:
                    'var(--accent)',
                  fontSize:
                    '9px',
                  fontWeight: 900,
                  letterSpacing:
                    '0.08em',
                }}
              >
                0 GENERATIONS USED
              </div>
  
            </div>
  
            <div
              className="preference-custom-tags"
              style={{
                marginBottom:
                  '16px',
              }}
            >
  
              {pendingTitles.map(
                (section) => (
                  <span
                    key={
                      section.id
                    }
  
                    style={{
                      padding:
                        '8px 10px',
                      border:
                        '1px solid var(--accent-border)',
                      borderRadius:
                        '999px',
                      color:
                        'var(--accent)',
                      fontSize:
                        '10px',
                      fontWeight:
                        750,
                    }}
                  >
                    {section.title}
                  </span>
                ),
              )}
  
            </div>
  
            <button
              type="button"
  
              className="primary-button"
  
              onClick={
                startPendingReoptimization
              }
  
              style={{
                width: '100%',
              }}
            >
              RE-OPTIMIZE WITH ALL CHANGES
            </button>

            {pendingBatch ? (
              <button
                type="button"

                className="secondary-button"

                onClick={
                  revertAllPendingChanges
                }

                disabled={
                  reverting
                }

                style={{
                  width: '100%',
                  marginTop: '9px',
                }}
              >
                {reverting
                  ? 'REVERTING...'
                  : 'REVERT ALL PENDING CHANGES'}
              </button>
            ) : (
              <button
                type="button"

                className="secondary-button"

                onClick={
                  resetLegacyPendingState
                }

                disabled={
                  reverting
                }

                style={{
                  width: '100%',
                  marginTop: '9px',
                }}
              >
                {reverting
                  ? 'RESETTING...'
                  : 'RESET OLD PENDING STATE'}
              </button>
            )}

            <div
              style={{
                marginTop: '12px',
                padding: '11px',
                borderRadius: '10px',
                background:
                  'rgba(0,0,0,0.18)',
              }}
            >
              <strong
                style={{
                  display: 'block',
                  marginBottom: '4px',
                  fontSize: '10px',
                }}
              >
                {String(
                  access
                    ?.effective_tier ||
                  'rookie',
                ).toUpperCase()} UNDO WINDOW
              </strong>

              <span
                style={{
                  color:
                    'var(--text-secondary)',
                  fontSize: '10px',
                  lineHeight: 1.5,
                }}
              >
                After a successful re-optimization,
                your previous optimization can be
                restored for free for{' '}
                {formatUndoWindow(
                  access
                    ?.limits
                    ?.undo_window_seconds,
                )}.
              </span>
            </div>

  
            <p
              style={{
                margin:
                  '10px 0 0',
                textAlign:
                  'center',
                color:
                  'var(--text-muted)',
                fontSize:
                  '9px',
              }}
            >
              This uses one AI
              re-optimization.
            </p>
  
          </div>
        )}
  
        <div className="preferences-player-summary">
  
          <div>
  
            <span>
              PLAYER
            </span>
  
            <strong>
              {profile
                .display_name ||
                profile.username ||
                'SHOTDNA Player'}
            </strong>
  
          </div>
  
          <div>
  
            <span>
              POSITION
            </span>
  
            <strong>
              {profile
                .primary_position ||
                'Not set'}
            </strong>
  
          </div>
  
          <div>
  
            <span>
              DEVELOPMENT PATH
            </span>
  
            <strong>
              {hasPending
                ? 'AI update pending'
                : profile
                    .development_archetype ||
                  'Building'}
            </strong>
  
          </div>
  
        </div>
  
        <div className="preference-section-grid">
  
          {SECTIONS.map(
            (section) => {
              const pending =
                pendingSections.includes(
                  section.id,
                )
  
              return (
                <button
                  key={
                    section.id
                  }
  
                  type="button"
  
                  className="preference-section-card"
  
                  onClick={() =>
                    openSection(
                      section.id,
                    )
                  }
                >
  
                  <div className="preference-card-number">
                    {section.number}
                  </div>
  
                  <div className="preference-card-content">
  
                    <div
                      style={{
                        display:
                          'flex',
                        alignItems:
                          'center',
                        gap: '8px',
                        flexWrap:
                          'wrap',
                      }}
                    >
  
                      <h2>
                        {section.title}
                      </h2>
  
                      {pending && (
                        <span
                          style={{
                            padding:
                              '4px 7px',
                            border:
                              '1px solid var(--accent-border)',
                            borderRadius:
                              '999px',
                            background:
                              'var(--accent-soft)',
                            color:
                              'var(--accent)',
                            fontSize:
                              '7px',
                            fontWeight:
                              900,
                            letterSpacing:
                              '0.08em',
                          }}
                        >
                          PENDING
                        </span>
                      )}
  
                    </div>
  
                    <p>
                      {section.subtitle}
                    </p>
  
                  </div>
  
                  <span className="preference-card-arrow">
                    ›
                  </span>
  
                </button>
              )
            },
          )}
  
        </div>
  
      </div>
    )
  }
  
  function PreferenceEditor({
    sectionId,
    profile,
    pendingBatch,
    draft,
    updateField,
    toggleArray,
    updateAssessment,
    updateCustomDetail,
    updateAppearanceSetting,
    cancelEditing,
    saveSection,
    revertPendingSection,
    saving,
    reverting,
    error,
  }) {
    const section =
      SECTIONS.find(
        (item) =>
          item.id ===
          sectionId,
      )
  
    return (
      <div className="preferences-shell">
  
        <button
          type="button"
  
          className="preferences-back-link"
  
          onClick={
            cancelEditing
          }
        >
          ← ALL PREFERENCES
        </button>
  
        <div className="preference-editor-header">
  
          <p className="eyebrow">
            PLAYER DNA
          </p>
  
          <h1>
            {section.title}
          </h1>
  
          <p>
            {section.subtitle}
          </p>
  
        </div>
  
        {section.reoptimize && (
          <div
            className="preferences-message success"
          >
            Saving this page does not
            use an AI generation. You
            can edit other sections
            before re-optimizing.
          </div>
        )}
  
        {!section.reoptimize && (
          <div
            className="preferences-message success"
          >
            This setting never uses an
            AI generation.
          </div>
        )}
  
        {section.reoptimize &&
        getPendingSections(
          profile,
        ).includes(
          sectionId,
        ) &&
        pendingBatch && (
          <button
            type="button"

            className="secondary-button"

            onClick={() =>
              revertPendingSection(
                sectionId,
              )
            }

            disabled={
              saving ||
              reverting
            }

            style={{
              width: '100%',
              marginBottom: '16px',
            }}
          >
            {reverting
              ? 'REVERTING...'
              : 'REVERT THIS SECTION'}
          </button>
        )}

      {error && (
          <div className="preferences-message error">
            {error}
          </div>
        )}
  
        <div className="preference-editor-card">
  
          {sectionId ===
            'athlete' && (
            <AthleteEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'position' && (
            <PositionEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'shooting' && (
            <SkillEditor
              title="Shooting DNA"
  
              field="shooting_assessment"
  
              skills={
                SHOOTING_SKILLS
              }
  
              assessment={
                draft
                  .shooting_assessment
              }
  
              updateAssessment={
                updateAssessment
              }
  
              notes={
                draft
                  .personalization_data
                  ?.custom_details
                  ?.shooting_notes ||
                ''
              }
  
              onNotesChange={(
                value,
              ) =>
                updateCustomDetail(
                  'shooting_notes',
                  value,
                )
              }
            />
          )}
  
          {sectionId ===
            'handling' && (
            <SkillEditor
              title="Ball Handling DNA"
  
              field="ball_handling_assessment"
  
              skills={
                HANDLING_SKILLS
              }
  
              assessment={
                draft
                  .ball_handling_assessment
              }
  
              updateAssessment={
                updateAssessment
              }
  
              notes={
                draft
                  .personalization_data
                  ?.custom_details
                  ?.handling_notes ||
                ''
              }
  
              onNotesChange={(
                value,
              ) =>
                updateCustomDetail(
                  'handling_notes',
                  value,
                )
              }
            />
          )}
  
          {sectionId ===
            'offense' && (
            <>
              <SkillEditor
                title="Finishing"
  
                field="finishing_assessment"
  
                skills={
                  FINISHING_SKILLS
                }
  
                assessment={
                  draft
                    .finishing_assessment
                }
  
                updateAssessment={
                  updateAssessment
                }
  
                notes={
                  draft
                    .personalization_data
                    ?.custom_details
                    ?.finishing_notes ||
                  ''
                }
  
                onNotesChange={(
                  value,
                ) =>
                  updateCustomDetail(
                    'finishing_notes',
                    value,
                  )
                }
              />
  
              <div className="preference-divider" />
  
              <SkillEditor
                title="Passing + Playmaking"
  
                field="passing_assessment"
  
                skills={
                  PASSING_SKILLS
                }
  
                assessment={
                  draft
                    .passing_assessment
                }
  
                updateAssessment={
                  updateAssessment
                }
  
                notes={
                  draft
                    .personalization_data
                    ?.custom_details
                    ?.passing_notes ||
                  ''
                }
  
                onNotesChange={(
                  value,
                ) =>
                  updateCustomDetail(
                    'passing_notes',
                    value,
                  )
                }
              />
            </>
          )}
  
          {sectionId ===
            'defense' && (
            <>
              <SkillEditor
                title="Defense"
  
                field="defense_assessment"
  
                skills={
                  DEFENSE_SKILLS
                }
  
                assessment={
                  draft
                    .defense_assessment
                }
  
                updateAssessment={
                  updateAssessment
                }
  
                notes={
                  draft
                    .personalization_data
                    ?.custom_details
                    ?.defense_notes ||
                  ''
                }
  
                onNotesChange={(
                  value,
                ) =>
                  updateCustomDetail(
                    'defense_notes',
                    value,
                  )
                }
              />
  
              <div className="preference-divider" />
  
              <SkillEditor
                title="Basketball IQ"
  
                field="basketball_iq_assessment"
  
                skills={
                  IQ_SKILLS
                }
  
                assessment={
                  draft
                    .basketball_iq_assessment
                }
  
                updateAssessment={
                  updateAssessment
                }
  
                notes={
                  draft
                    .personalization_data
                    ?.custom_details
                    ?.basketball_iq_notes ||
                  ''
                }
  
                onNotesChange={(
                  value,
                ) =>
                  updateCustomDetail(
                    'basketball_iq_notes',
                    value,
                  )
                }
              />
  
              <PreferenceField label="Game situations that confuse you">
  
                <textarea
                  value={
                    draft
                      .game_situations_confusing ||
                    ''
                  }
  
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'game_situations_confusing',
  
                      event.target
                        .value,
                    )
                  }
                />
  
              </PreferenceField>
            </>
          )}
  
          {sectionId ===
            'goals' && (
            <GoalsEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'environment' && (
            <EnvironmentEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'schedule' && (
            <ScheduleEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'strength' && (
            <StrengthEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'fuel' && (
            <FuelEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'recovery' && (
            <RecoveryEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'motivation' && (
            <MotivationEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {sectionId ===
            'appearance' && (
            <AppearanceEditor
              draft={draft}
  
              updateField={
                updateField
              }
  
              updateAppearanceSetting={
                updateAppearanceSetting
              }
            />
          )}
  
        </div>
  
        <div className="preference-save-bar">
  
          <button
            type="button"
  
            className="secondary-button"
  
            onClick={
              cancelEditing
            }
  
            disabled={saving}
          >
            CANCEL
          </button>
  
          <button
            type="button"
  
            className="primary-button"
  
            onClick={
              saveSection
            }
  
            disabled={saving}
          >
            {saving
              ? 'SAVING...'
              : section.reoptimize
                ? 'SAVE CHANGE'
                : 'SAVE CHANGES'}
          </button>
  
        </div>
  
      </div>
    )
  }
  
  function AthleteEditor({
    draft,
    updateField,
    updateCustomDetail,
  }) {
    return (
      <>
        <EditorTitle
          title="Athlete Profile"
  
          description="Update your physical and basketball context."
        />
  
        <PreferenceField label="Age range">
  
          <SingleChoice
            options={[
              'Under 13',
              '13-15',
              '16-18',
              '19+',
            ]}
  
            value={
              draft.age_range
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'age_range',
                value,
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Height">
  
          <MeasurementHeight
            draft={draft}
  
            updateField={
              updateField
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Weight — optional">
  
          <MeasurementWeight
            draft={draft}
  
            updateField={
              updateField
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Dominant hand">
  
          <SingleChoice
            options={[
              'right',
              'left',
              'both',
            ]}
  
            value={
              draft
                .dominant_hand
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'dominant_hand',
                value,
              )
            }
  
            renderLabel={
              pretty
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Basketball experience">
  
          <SingleChoiceWithOther
            options={[
              'Beginner',
              'Recreational',
              'School',
              'Competitive',
              'Club / AAU',
              'Elite',
            ]}
  
            value={
              draft
                .basketball_experience
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'basketball_experience',
                value,
              )
            }
  
            placeholder="Other experience"
          />
  
        </PreferenceField>
  
        <Notes
          label="Other athlete details"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.athlete_profile ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'athlete_profile',
              value,
            )
          }
        />
      </>
    )
  }
  
  function PositionEditor({
    draft,
    updateField,
    updateCustomDetail,
  }) {
    return (
      <>
        <EditorTitle
          title="Position + Playstyle"
  
          description="Change your role as your game develops."
        />
  
        <PreferenceField label="Primary position">
  
          <SingleChoiceWithOther
            options={POSITIONS}
  
            value={
              draft
                .primary_position
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'primary_position',
                value,
              )
            }
  
            placeholder="Other primary role"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Secondary position">
  
          <SingleChoiceWithOther
            options={POSITIONS}
  
            value={
              draft
                .secondary_position
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'secondary_position',
                value,
              )
            }
  
            placeholder="Other secondary role"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Positions you want to develop for">
  
          <MultiChoiceWithOther
            options={POSITIONS}
  
            values={
              draft
                .positions_to_train
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'positions_to_train',
                values,
              )
            }
  
            placeholder="Other position or role"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Playstyles">
  
          <MultiChoiceWithOther
            options={
              PLAYSTYLES
            }
  
            values={
              draft.playstyles
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'playstyles',
                values,
              )
            }
  
            placeholder="Other playstyle"
          />
  
        </PreferenceField>
  
        <Toggle
          label="Let SHOTDNA help discover my playstyle"
  
          value={
            draft
              .discover_playstyle
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'discover_playstyle',
              value,
            )
          }
        />
  
        <Notes
          label="Other playstyle details"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.position_playstyle ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'position_playstyle',
              value,
            )
          }
        />
      </>
    )
  }
  
  function SkillEditor({
    title,
    field,
    skills,
    assessment,
    updateAssessment,
    notes,
    onNotesChange,
  }) {
    const safe =
      normalizeAssessment(
        assessment,
      )
  
    function setOverall(
      value,
    ) {
      updateAssessment(
        field,
        {
          ...safe,
  
          overall:
            Number(value),
        },
      )
    }
  
    function setStrengths(
      values,
    ) {
      updateAssessment(
        field,
        {
          ...safe,
  
          strengths:
            values,
  
          needs_work:
            safe
              .needs_work
              .filter(
                (value) =>
                  !values.includes(
                    value,
                  ),
              ),
        },
      )
    }
  
    function setWeaknesses(
      values,
    ) {
      updateAssessment(
        field,
        {
          ...safe,
  
          needs_work:
            values,
  
          strengths:
            safe
              .strengths
              .filter(
                (value) =>
                  !values.includes(
                    value,
                  ),
              ),
        },
      )
    }
  
    return (
      <section className="preference-skill-editor">
  
        <EditorTitle
          title={title}
        />
  
        <PreferenceField
          label={`Overall self-assessment — ${safe.overall}/10`}
        >
  
          <input
            className="preference-slider"
  
            type="range"
  
            min="1"
            max="10"
  
            value={
              safe.overall
            }
  
            onChange={(
              event,
            ) =>
              setOverall(
                event.target
                  .value,
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Current strengths">
  
          <MultiChoiceWithOther
            options={skills}
  
            values={
              safe.strengths
            }
  
            onChange={
              setStrengths
            }
  
            placeholder="Other strength"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Needs work">
  
          <MultiChoiceWithOther
            options={skills}
  
            values={
              safe.needs_work
            }
  
            onChange={
              setWeaknesses
            }
  
            placeholder="Other weakness"
          />
  
        </PreferenceField>
  
        <Notes
          label="Other details"
          value={notes}
  
          onChange={
            onNotesChange
          }
        />
  
      </section>
    )
  }
  
  function GoalsEditor({
    draft,
    updateField,
    updateCustomDetail,
  }) {
    const goals =
      safeArray(
        draft.goals,
      )
  
    const priorities =
      safeArray(
        draft.priorities,
      )
  
    function setGoals(
      values,
    ) {
      updateField(
        'goals',
        values,
      )
  
      updateField(
        'priorities',
  
        priorities.filter(
          (priority) =>
            values.includes(
              priority,
            ),
        ),
      )
    }
  
    function togglePriority(
      value,
    ) {
      if (
        priorities.includes(
          value,
        )
      ) {
        updateField(
          'priorities',
  
          priorities.filter(
            (item) =>
              item !== value,
          ),
        )
  
        return
      }
  
      if (
        priorities.length >=
        3
      ) {
        return
      }
  
      updateField(
        'priorities',
  
        [
          ...priorities,
          value,
        ],
      )
    }
  
    return (
      <>
        <EditorTitle
          title="Development Goals"
  
          description="Choose what SHOTDNA should prioritize."
        />
  
        <PreferenceField label="Goals">
  
          <MultiChoiceWithOther
            options={GOALS}
  
            values={goals}
  
            onChange={
              setGoals
            }
  
            placeholder="Other basketball goal"
          />
  
        </PreferenceField>
  
        <PreferenceField
          label={`Top priorities — ${priorities.length}/3`}
        >
  
          <div className="preference-choice-grid">
  
            {goals.map(
              (goal) => (
                <button
                  key={goal}
  
                  type="button"
  
                  className={
                    priorities.includes(
                      goal,
                    )
                      ? 'preference-choice selected'
                      : 'preference-choice'
                  }
  
                  onClick={() =>
                    togglePriority(
                      goal,
                    )
                  }
                >
                  {goal}
                </button>
              ),
            )}
  
          </div>
  
        </PreferenceField>
  
        <Notes
          label="Other goal details"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.goal_notes ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'goal_notes',
              value,
            )
          }
        />
      </>
    )
  }
  
  function EnvironmentEditor({
    draft,
    updateField,
    updateCustomDetail,
  }) {
    return (
      <>
        <EditorTitle
          title="Training Environment"
  
          description="Update this whenever your access or equipment changes."
        />
  
        <PreferenceField label="Training locations">
  
          <MultiChoiceWithOther
            options={
              TRAINING_LOCATIONS
            }
  
            values={
              draft
                .training_locations
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'training_locations',
                values,
              )
            }
  
            placeholder="Other training location"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Basketball equipment">
  
          <MultiChoiceWithOther
            options={
              BASKETBALL_EQUIPMENT
            }
  
            values={
              draft
                .basketball_equipment
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'basketball_equipment',
                values,
              )
            }
  
            placeholder="Other equipment"
          />
  
        </PreferenceField>
  
        <Toggle
          label="I have hoop access"
  
          value={
            draft.has_hoop
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'has_hoop',
              value,
            )
          }
        />
  
        <Toggle
          label="I have a usable wall"
  
          value={
            draft.has_wall
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'has_wall',
              value,
            )
          }
        />
  
        <Toggle
          label="I have a training partner"
  
          value={
            draft.has_partner
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'has_partner',
              value,
            )
          }
        />
  
        <Notes
          label="Describe your setup"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.training_setup ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'training_setup',
              value,
            )
          }
        />
      </>
    )
  }
  
  function ScheduleEditor({
    draft,
    updateField,
    toggleArray,
    updateCustomDetail,
  }) {
    return (
      <>
        <EditorTitle
          title="Training Schedule"
  
          description="SHOTDNA should fit basketball around your real life."
        />
  
        <PreferenceField
          label={`Individual training days — ${draft.training_days_per_week}/week`}
        >
  
          <input
            className="preference-slider"
  
            type="range"
  
            min="1"
            max="7"
  
            value={
              draft
                .training_days_per_week
            }
  
            onChange={(
              event,
            ) =>
              updateField(
                'training_days_per_week',
  
                Number(
                  event.target
                    .value,
                ),
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Preferred days">
  
          <MultiChoice
            options={DAYS}
  
            values={
              draft
                .preferred_training_days
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'preferred_training_days',
                value,
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Session duration">
  
          <input
            type="number"
  
            inputMode="numeric"
  
            min="5"
            max="240"
  
            value={
              draft
                .session_duration
            }
  
            onChange={(
              event,
            ) =>
              updateField(
                'session_duration',
  
                Number(
                  event.target
                    .value,
                ),
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Training commitment">
  
          <SingleChoiceWithOther
            options={[
              'light',
              'balanced',
              'serious',
              'high-performance',
            ]}
  
            value={
              draft
                .training_commitment
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'training_commitment',
                value,
              )
            }
  
            placeholder="Other training commitment"
          />
  
        </PreferenceField>
  
        <div className="preference-two-column">
  
          <PreferenceField label="Team practices / week">
  
            <input
              type="number"
  
              min="0"
              max="14"
  
              value={
                draft
                  .team_practices_per_week
              }
  
              onChange={(
                event,
              ) =>
                updateField(
                  'team_practices_per_week',
  
                  Number(
                    event.target
                      .value,
                  ),
                )
              }
            />
  
          </PreferenceField>
  
          <PreferenceField label="Games / week">
  
            <input
              type="number"
  
              min="0"
              max="14"
  
              value={
                draft
                  .games_per_week
              }
  
              onChange={(
                event,
              ) =>
                updateField(
                  'games_per_week',
  
                  Number(
                    event.target
                      .value,
                  ),
                )
              }
            />
  
          </PreferenceField>
  
        </div>
  
        <Notes
          label="Other schedule details"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.schedule_notes ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'schedule_notes',
              value,
            )
          }
        />
      </>
    )
  }
  
  function StrengthEditor({
    draft,
    updateField,
    updateCustomDetail,
  }) {
    const athletic = {
      speed: 5,
      strength: 5,
      vertical: 5,
      explosiveness: 5,
      agility: 5,
      conditioning: 5,
      mobility: 5,
  
      ...(
        draft
          .athleticism_assessment ||
        {}
      ),
    }
  
    function updateMetric(
      key,
      value,
    ) {
      updateField(
        'athleticism_assessment',
  
        {
          ...athletic,
  
          [key]:
            Number(value),
        },
      )
    }
  
    return (
      <>
        <EditorTitle
          title="Strength + Athleticism"
        />
  
        <Toggle
          label="I have gym access"
  
          value={
            draft.gym_access
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'gym_access',
              value,
            )
          }
        />
  
        <PreferenceField label="Lifting experience">
  
          <SingleChoiceWithOther
            options={[
              'Never lifted',
              'Beginner',
              'Intermediate',
              'Experienced',
            ]}
  
            value={
              draft
                .lifting_experience
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'lifting_experience',
                value,
              )
            }
  
            placeholder="Other experience"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Strength equipment">
  
          <MultiChoiceWithOther
            options={
              STRENGTH_EQUIPMENT
            }
  
            values={
              draft
                .strength_equipment
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'strength_equipment',
                values,
              )
            }
  
            placeholder="Other strength equipment"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Athletic goals">
  
          <MultiChoiceWithOther
            options={
              ATHLETIC_GOALS
            }
  
            values={
              draft
                .athletic_goals
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'athletic_goals',
                values,
              )
            }
  
            placeholder="Other athletic goal"
          />
  
        </PreferenceField>
  
        {Object.entries(
          athletic,
        ).map(
          ([
            metric,
            value,
          ]) => (
            <PreferenceField
              key={metric}
  
              label={`${pretty(metric)} — ${value}/10`}
            >
  
              <input
                className="preference-slider"
  
                type="range"
  
                min="1"
                max="10"
  
                value={value}
  
                onChange={(
                  event,
                ) =>
                  updateMetric(
                    metric,
  
                    event.target
                      .value,
                  )
                }
              />
  
            </PreferenceField>
          ),
        )}
  
        <Notes
          label="Other strength details"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.strength_notes ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'strength_notes',
              value,
            )
          }
        />
      </>
    )
  }
  
  function FuelEditor({
    draft,
    updateField,
    updateCustomDetail,
  }) {
    return (
      <>
        <EditorTitle
          title="Fuel + Nutrition"
        />
  
        <PreferenceField label="Diet type">
  
          <SingleChoiceWithOther
            options={[
              'Vegetarian',
              'Vegan',
              'Pescatarian',
              'Omnivore',
            ]}
  
            value={
              draft.diet_type
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'diet_type',
                value,
              )
            }
  
            placeholder="Other diet type"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Food allergies">
  
          <MultiChoiceWithOther
            options={[
              'Dairy',
              'Eggs',
              'Peanuts',
              'Tree nuts',
              'Gluten',
              'Soy',
              'Fish',
              'Shellfish',
            ]}
  
            values={
              draft
                .food_allergies
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'food_allergies',
                values,
              )
            }
  
            placeholder="Other allergy"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Food restrictions">
  
          <MultiChoiceWithOther
            options={[
              'No pork',
              'No beef',
              'No eggs',
              'Lactose-free',
              'Gluten-free',
              'Halal',
              'Kosher',
            ]}
  
            values={
              draft
                .food_restrictions
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'food_restrictions',
                values,
              )
            }
  
            placeholder="Other restriction"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Foods you enjoy">
  
          <CommaInput
            values={
              draft
                .preferred_foods
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'preferred_foods',
                values,
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Foods you dislike">
  
          <CommaInput
            values={
              draft
                .disliked_foods
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'disliked_foods',
                values,
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Nutrition goal">
  
          <SingleChoiceWithOther
            options={[
              'Fuel basketball performance',
              'Improve recovery',
              'Support strength training',
              'Maintain healthy energy',
              'Improve meal quality',
              'Build better eating habits',
            ]}
  
            value={
              draft
                .nutrition_goal
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'nutrition_goal',
                value,
              )
            }
  
            placeholder="Other fueling goal"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Hydration habits">
  
          <SingleChoiceWithOther
            options={[
              'Poor',
              'Inconsistent',
              'Good',
              'Very good',
            ]}
  
            value={
              draft
                .hydration_habits
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'hydration_habits',
                value,
              )
            }
  
            placeholder="Other hydration pattern"
          />
  
        </PreferenceField>
  
        <Notes
          label="Other food or fueling details"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.nutrition_notes ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'nutrition_notes',
              value,
            )
          }
        />
      </>
    )
  }
  
  function RecoveryEditor({
    draft,
    updateField,
    updateCustomDetail,
  }) {
    return (
      <>
        <EditorTitle
          title="Recovery"
        />
  
        <PreferenceField label="Typical sleep">
  
          <SingleChoiceWithOther
            options={[
              'Under 6 hours',
              '6-7 hours',
              '7-8 hours',
              '8-9 hours',
              '9+ hours',
            ]}
  
            value={
              draft
                .sleep_range
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'sleep_range',
                value,
              )
            }
  
            placeholder="Other sleep pattern"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Recovery habits">
  
          <MultiChoiceWithOther
            options={[
              'Stretching',
              'Mobility',
              'Foam rolling',
              'Light recovery activity',
              'None currently',
            ]}
  
            values={
              draft
                .recovery_habits
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'recovery_habits',
                values,
              )
            }
  
            placeholder="Other recovery habit"
          />
  
        </PreferenceField>
  
        <PreferenceField
          label={`General soreness — ${draft.soreness_level}/5`}
        >
  
          <input
            className="preference-slider"
  
            type="range"
  
            min="1"
            max="5"
  
            value={
              draft
                .soreness_level
            }
  
            onChange={(
              event,
            ) =>
              updateField(
                'soreness_level',
  
                Number(
                  event.target
                    .value,
                ),
              )
            }
          />
  
        </PreferenceField>
  
        <Toggle
          label="I currently have a training limitation"
  
          value={
            draft
              .has_training_limitation
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'has_training_limitation',
              value,
            )
          }
        />
  
        {draft
          .has_training_limitation && (
          <PreferenceField label="Movements to avoid">
  
            <textarea
              value={
                draft
                  .training_limitation_notes ||
                ''
              }
  
              onChange={(
                event,
              ) =>
                updateField(
                  'training_limitation_notes',
  
                  event.target
                    .value,
                )
              }
            />
  
          </PreferenceField>
        )}
  
        <Notes
          label="Other recovery details"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.recovery_notes ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'recovery_notes',
              value,
            )
          }
        />
      </>
    )
  }
  
  function MotivationEditor({
    draft,
    updateField,
    toggleArray,
    updateCustomDetail,
  }) {
    return (
      <>
        <EditorTitle
          title="Motivation + Privacy"
  
          description="These settings do not consume an AI generation."
        />
  
        <PreferenceField label="Motivation">
  
          <MultiChoiceWithOther
            options={MOTIVATION}
  
            values={
              draft
                .motivation_preferences
            }
  
            onChange={(
              values,
            ) =>
              updateField(
                'motivation_preferences',
                values,
              )
            }
  
            placeholder="Other motivation"
          />
  
        </PreferenceField>
  
        <PreferenceField label="Leaderboard scopes">
  
          <MultiChoice
            options={[
              'Friends',
              'Region',
              'Country',
              'Global',
            ]}
  
            values={
              draft
                .leaderboard_scopes
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'leaderboard_scopes',
                value,
              )
            }
          />
  
        </PreferenceField>
  
        <Toggle
          label="Appear on leaderboards"
  
          value={
            draft
              .leaderboard_visible
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'leaderboard_visible',
              value,
            )
          }
        />
  
        <Toggle
          label="Public Player DNA profile"
  
          value={
            draft
              .public_profile
          }
  
          onChange={(
            value,
          ) =>
            updateField(
              'public_profile',
              value,
            )
          }
        />
  
        <div className="preference-two-column">
  
          <PreferenceField label="Country">
  
            <input
              value={
                draft.country ||
                ''
              }
  
              onChange={(
                event,
              ) =>
                updateField(
                  'country',
  
                  event.target
                    .value,
                )
              }
            />
  
          </PreferenceField>
  
          <PreferenceField label="Region">
  
            <input
              value={
                draft.region ||
                ''
              }
  
              onChange={(
                event,
              ) =>
                updateField(
                  'region',
  
                  event.target
                    .value,
                )
              }
            />
  
          </PreferenceField>
  
        </div>
  
        <Notes
          label="Other preferences"
  
          value={
            draft
              .personalization_data
              ?.custom_details
              ?.general_preferences ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              'general_preferences',
              value,
            )
          }
        />
      </>
    )
  }
  
  function AppearanceEditor({
    draft,
    updateField,
    updateAppearanceSetting,
  }) {
    const background =
      resolveThemeColor(
        draft
          .theme_background,
  
        BACKGROUND_PRESETS,
  
        '#090b09',
      )
  
    const accent =
      resolveThemeColor(
        draft.theme_accent,
  
        ACCENT_PRESETS,
  
        '#c7ff45',
      )
  
    const hoverValue =
      draft
        .personalization_data
        ?.appearance
        ?.button_hover ||
      'accent'
  
    const hoverColor =
      resolveHoverColor(
        hoverValue,
        accent,
      )
  
    return (
      <>
        <EditorTitle
          title="Appearance"
  
          description="Appearance changes are free and never trigger AI re-optimization."
        />
  
        <PreferenceField label="Background">
  
          <ThemePresetGrid
            presets={
              BACKGROUND_PRESETS
            }
  
            value={
              draft
                .theme_background
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'theme_background',
                value,
              )
            }
          />
  
          <CustomColor
            label="Custom background"
  
            value={
              background
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'theme_background',
                value,
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Accent">
  
          <ThemePresetGrid
            presets={
              ACCENT_PRESETS
            }
  
            value={
              draft
                .theme_accent
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'theme_accent',
                value,
              )
            }
          />
  
          <CustomColor
            label="Custom accent"
  
            value={
              accent
            }
  
            onChange={(
              value,
            ) =>
              updateField(
                'theme_accent',
                value,
              )
            }
          />
  
        </PreferenceField>
  
        <PreferenceField label="Button hover / tap color">
  
          <div className="preference-theme-grid">
  
            <button
              type="button"
  
              className={
                hoverValue ===
                'accent'
                  ? 'preference-theme-choice selected'
                  : 'preference-theme-choice'
              }
  
              onClick={() =>
                updateAppearanceSetting(
                  'button_hover',
                  'accent',
                )
              }
            >
  
              <span
                style={{
                  background:
                    accent,
                }}
              />
  
              Use Accent
  
            </button>
  
            {Object.entries(
              ACCENT_PRESETS,
            ).map(
              ([
                key,
                color,
              ]) => (
                <button
                  key={key}
  
                  type="button"
  
                  className={
                    hoverValue ===
                    key
                      ? 'preference-theme-choice selected'
                      : 'preference-theme-choice'
                  }
  
                  onClick={() =>
                    updateAppearanceSetting(
                      'button_hover',
                      key,
                    )
                  }
                >
  
                  <span
                    style={{
                      background:
                        color,
                    }}
                  />
  
                  {pretty(key)}
  
                </button>
              ),
            )}
  
          </div>
  
          <CustomColor
            label="Custom hover color"
  
            value={
              hoverColor
            }
  
            onChange={(
              value,
            ) =>
              updateAppearanceSetting(
                'button_hover',
                value,
              )
            }
          />
  
        </PreferenceField>
  
        <div className="appearance-preview">
  
          <p className="eyebrow">
            LIVE INTERACTION PREVIEW
          </p>
  
          <h2>
            Today&apos;s Training
          </h2>
  
          <p>
            Hover over this button on
            desktop or press it on
            mobile.
          </p>
  
          <button
            type="button"
  
            className="primary-button"
          >
            START WORKOUT
          </button>
  
        </div>
      </>
    )
  }
  
  function ThemePresetGrid({
    presets,
    value,
    onChange,
  }) {
    return (
      <div className="preference-theme-grid">
  
        {Object.entries(
          presets,
        ).map(
          ([
            key,
            color,
          ]) => (
            <button
              key={key}
  
              type="button"
  
              className={
                value === key
                  ? 'preference-theme-choice selected'
                  : 'preference-theme-choice'
              }
  
              onClick={() =>
                onChange(
                  key,
                )
              }
            >
  
              <span
                style={{
                  background:
                    color,
                }}
              />
  
              {pretty(key)}
  
            </button>
          ),
        )}
  
      </div>
    )
  }
  
  function EditorTitle({
    title,
    description,
  }) {
    return (
      <div className="editor-title">
  
        <h2>
          {title}
        </h2>
  
        {description && (
          <p>
            {description}
          </p>
        )}
  
      </div>
    )
  }
  
  function PreferenceField({
    label,
    children,
  }) {
    return (
      <div className="preference-field">
  
        <label>
          {label}
        </label>
  
        {children}
  
      </div>
    )
  }
  
  function Notes({
    label,
    value,
    onChange,
  }) {
    return (
      <PreferenceField
        label={label}
      >
  
        <textarea
          value={
            value || ''
          }
  
          onChange={(
            event,
          ) =>
            onChange(
              event.target
                .value,
            )
          }
  
          placeholder="Add anything the preset options do not cover..."
        />
  
      </PreferenceField>
    )
  }
  
  function SingleChoice({
    options,
    value,
    onChange,
    renderLabel,
  }) {
    return (
      <div className="preference-choice-grid">
  
        {options.map(
          (option) => (
            <button
              key={option}
  
              type="button"
  
              className={
                value === option
                  ? 'preference-choice selected'
                  : 'preference-choice'
              }
  
              onClick={() =>
                onChange(
                  option,
                )
              }
            >
              {renderLabel
                ? renderLabel(
                    option,
                  )
                : option}
            </button>
          ),
        )}
  
      </div>
    )
  }
  
  function SingleChoiceWithOther({
    options,
    value,
    onChange,
    placeholder,
  }) {
    const isPreset =
      options.includes(
        value,
      )
  
    return (
      <>
        <SingleChoice
          options={options}
  
          value={value}
  
          onChange={
            onChange
          }
        />
  
        <input
          className="preference-other-input"
  
          value={
            isPreset
              ? ''
              : value || ''
          }
  
          onChange={(
            event,
          ) =>
            onChange(
              event.target
                .value,
            )
          }
  
          placeholder={
            placeholder
          }
        />
      </>
    )
  }
  
  function MultiChoice({
    options,
    values,
    onToggle,
  }) {
    const selected =
      safeArray(values)
  
    return (
      <div className="preference-choice-grid">
  
        {options.map(
          (option) => (
            <button
              key={option}
  
              type="button"
  
              className={
                selected.includes(
                  option,
                )
                  ? 'preference-choice selected'
                  : 'preference-choice'
              }
  
              onClick={() =>
                onToggle(
                  option,
                )
              }
            >
              {option}
            </button>
          ),
        )}
  
      </div>
    )
  }
  
  function MultiChoiceWithOther({
    options,
    values,
    onChange,
    placeholder,
  }) {
    const selected =
      safeArray(values)
  
    const [
      customValue,
      setCustomValue,
    ] = useState('')
  
    function toggle(
      option,
    ) {
      if (
        selected.includes(
          option,
        )
      ) {
        onChange(
          selected.filter(
            (value) =>
              value !== option,
          ),
        )
  
        return
      }
  
      onChange([
        ...selected,
        option,
      ])
    }
  
    function addCustom() {
      const value =
        customValue.trim()
  
      if (!value) {
        return
      }
  
      if (
        !selected.includes(
          value,
        )
      ) {
        onChange([
          ...selected,
          value,
        ])
      }
  
      setCustomValue('')
    }
  
    const customSelected =
      selected.filter(
        (value) =>
          !options.includes(
            value,
          ),
      )
  
    return (
      <>
        <MultiChoice
          options={options}
  
          values={selected}
  
          onToggle={toggle}
        />
  
        <div className="preference-other-row">
  
          <input
            value={
              customValue
            }
  
            onChange={(
              event,
            ) =>
              setCustomValue(
                event.target
                  .value,
              )
            }
  
            onKeyDown={(
              event,
            ) => {
              if (
                event.key ===
                'Enter'
              ) {
                event.preventDefault()
  
                addCustom()
              }
            }}
  
            placeholder={
              placeholder
            }
          />
  
          <button
            type="button"
  
            className="secondary-button"
  
            onClick={
              addCustom
            }
          >
            ADD
          </button>
  
        </div>
  
        {customSelected.length >
          0 && (
          <div className="preference-custom-tags">
  
            {customSelected.map(
              (value) => (
                <button
                  key={value}
  
                  type="button"
  
                  onClick={() =>
                    onChange(
                      selected.filter(
                        (item) =>
                          item !==
                          value,
                      ),
                    )
                  }
                >
                  {value}
  
                  <span>
                    ×
                  </span>
  
                </button>
              ),
            )}
  
          </div>
        )}
      </>
    )
  }
  
  function Toggle({
    label,
    value,
    onChange,
  }) {
    return (
      <button
        type="button"
  
        className={
          value
            ? 'preference-toggle enabled'
            : 'preference-toggle'
        }
  
        onClick={() =>
          onChange(!value)
        }
      >
  
        <span>
          {label}
        </span>
  
        <strong>
          {value
            ? 'YES'
            : 'NO'}
        </strong>
  
      </button>
    )
  }
  
  function MeasurementHeight({
    draft,
    updateField,
  }) {
    return (
      <div className="preference-measurements">
  
        <div className="preference-unit-toggle">
  
          <button
            type="button"
  
            className={
              draft
                ._heightUnit ===
              'ft'
                ? 'selected'
                : ''
            }
  
            onClick={() => {
              const feetData =
                cmToFeet(
                  draft.height_cm,
                )
  
              updateField(
                '_heightUnit',
                'ft',
              )
  
              updateField(
                '_heightFeet',
                feetData.feet,
              )
  
              updateField(
                '_heightInches',
                feetData.inches,
              )
            }}
          >
            FT / IN
          </button>
  
          <button
            type="button"
  
            className={
              draft
                ._heightUnit ===
              'cm'
                ? 'selected'
                : ''
            }
  
            onClick={() =>
              updateField(
                '_heightUnit',
                'cm',
              )
            }
          >
            CM
          </button>
  
        </div>
  
        {draft._heightUnit ===
        'ft' ? (
          <div className="preference-measurement-row">
  
            <input
              type="number"
  
              value={
                draft
                  ._heightFeet
              }
  
              onChange={(
                event,
              ) => {
                const feet =
                  Number(
                    event.target
                      .value,
                  )
  
                updateField(
                  '_heightFeet',
                  feet,
                )
  
                updateField(
                  'height_cm',
  
                  roundOne(
                    (
                      feet * 12 +
                      Number(
                        draft
                          ._heightInches ||
                          0,
                      )
                    ) *
                      2.54,
                  ),
                )
              }}
            />
  
            <span>
              FT
            </span>
  
            <input
              type="number"
  
              value={
                draft
                  ._heightInches
              }
  
              onChange={(
                event,
              ) => {
                const inches =
                  Number(
                    event.target
                      .value,
                  )
  
                updateField(
                  '_heightInches',
                  inches,
                )
  
                updateField(
                  'height_cm',
  
                  roundOne(
                    (
                      Number(
                        draft
                          ._heightFeet ||
                          0,
                      ) *
                        12 +
                      inches
                    ) *
                      2.54,
                  ),
                )
              }}
            />
  
            <span>
              IN
            </span>
  
          </div>
        ) : (
          <div className="preference-measurement-row">
  
            <input
              type="number"
  
              value={
                draft.height_cm ||
                ''
              }
  
              onChange={(
                event,
              ) =>
                updateField(
                  'height_cm',
  
                  Number(
                    event.target
                      .value,
                  ),
                )
              }
            />
  
            <span>
              CM
            </span>
  
          </div>
        )}
  
      </div>
    )
  }
  
  function MeasurementWeight({
    draft,
    updateField,
  }) {
    const displayWeight =
      draft._weightUnit ===
      'lb'
        ? roundOne(
            Number(
              draft.weight_kg ||
                0,
            ) *
              2.2046226218,
          )
        : draft.weight_kg
  
    return (
      <div className="preference-measurements">
  
        <div className="preference-unit-toggle">
  
          <button
            type="button"
  
            className={
              draft
                ._weightUnit ===
              'lb'
                ? 'selected'
                : ''
            }
  
            onClick={() =>
              updateField(
                '_weightUnit',
                'lb',
              )
            }
          >
            LB
          </button>
  
          <button
            type="button"
  
            className={
              draft
                ._weightUnit ===
              'kg'
                ? 'selected'
                : ''
            }
  
            onClick={() =>
              updateField(
                '_weightUnit',
                'kg',
              )
            }
          >
            KG
          </button>
  
        </div>
  
        <div className="preference-measurement-row">
  
          <input
            type="number"
  
            value={
              displayWeight ||
              ''
            }
  
            onChange={(
              event,
            ) => {
              const value =
                Number(
                  event.target
                    .value,
                )
  
              updateField(
                'weight_kg',
  
                draft._weightUnit ===
                  'lb'
                  ? roundOne(
                      value /
                        2.2046226218,
                    )
                  : value,
              )
            }}
          />
  
          <span>
            {draft
              ._weightUnit
              .toUpperCase()}
          </span>
  
        </div>
  
      </div>
    )
  }
  
  function CommaInput({
    values,
    onChange,
  }) {
    return (
      <input
        value={
          safeArray(
            values,
          ).join(', ')
        }
  
        onChange={(
          event,
        ) =>
          onChange(
            event.target.value
              .split(',')
              .map(
                (item) =>
                  item.trim(),
              )
              .filter(Boolean),
          )
        }
  
        placeholder="Separate items with commas"
      />
    )
  }
  
  function CustomColor({
    label,
    value,
    onChange,
  }) {
    const safeValue =
      isHexColor(value)
        ? value
        : '#000000'
  
    const [
      hexText,
      setHexText,
    ] = useState(
      safeValue.toUpperCase(),
    )
  
    useEffect(() => {
      setHexText(
        safeValue.toUpperCase(),
      )
    }, [safeValue])
  
    return (
      <div className="preference-custom-color">
  
        <div>
  
          <strong>
            {label}
          </strong>
  
          <span>
            Any color
          </span>
  
        </div>
  
        <div className="preference-color-controls">
  
          <input
            type="color"
  
            value={
              safeValue
            }
  
            onChange={(
              event,
            ) => {
              const value =
                event.target
                  .value
  
              setHexText(
                value.toUpperCase(),
              )
  
              onChange(value)
            }}
          />
  
          <input
            value={
              hexText
            }
  
            onChange={(
              event,
            ) => {
              const value =
                event.target
                  .value
                  .toUpperCase()
  
              setHexText(value)
  
              if (
                isHexColor(
                  value,
                )
              ) {
                onChange(value)
              }
            }}
          />
  
        </div>
  
      </div>
    )
  }
  

  function ReoptimizationWarning({
    access,
    pendingCount,
    onCancel,
    onConfirm,
  }) {
    const tier =
      String(
        access
          ?.effective_tier ||
        'rookie',
      )

    const undoText =
      formatUndoWindow(
        access
          ?.limits
          ?.undo_window_seconds,
      )

    const limit =
      access
        ?.limits
        ?.reoptimizations_per_month

    const used =
      Number(
        access
          ?.usage
          ?.reoptimizations_used ||
        0,
      )

    const remaining =
      typeof limit ===
        'number'
        ? Math.max(
            limit - used,
            0,
          )
        : null

    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          display: 'grid',
          placeItems: 'center',
          padding: '20px',
          background:
            'rgba(0,0,0,0.76)',
          backdropFilter:
            'blur(8px)',
        }}
      >
        <div
          style={{
            width:
              'min(520px, 100%)',
            border:
              '1px solid var(--accent-border)',
            borderRadius:
              '18px',
            background:
              'var(--surface-strong, #111)',
            padding:
              '22px',
            boxShadow:
              '0 24px 80px rgba(0,0,0,0.45)',
          }}
        >
          <p className="eyebrow">
            CONFIRM AI RE-OPTIMIZATION
          </p>

          <h2
            style={{
              margin:
                '6px 0 10px',
            }}
          >
            Replace your current
            Player DNA optimization?
          </h2>

          <p
            style={{
              color:
                'var(--text-secondary)',
              lineHeight: 1.65,
              fontSize: '13px',
            }}
          >
            SHOTDNA will combine all{' '}
            {pendingCount}{' '}
            pending{' '}
            {pendingCount === 1
              ? 'section'
              : 'sections'}{' '}
            into one new AI
            optimization.
          </p>

          <div
            style={{
              margin:
                '16px 0',
              padding: '14px',
              border:
                '1px solid var(--accent-border)',
              borderRadius:
                '12px',
              background:
                'var(--accent-soft)',
            }}
          >
            <strong>
              {tier.toUpperCase()}:
              {' '}
              {undoText} free undo
            </strong>

            <p
              style={{
                margin:
                  '7px 0 0',
                color:
                  'var(--text-secondary)',
                fontSize:
                  '11px',
                lineHeight: 1.55,
              }}
            >
              Once the new optimization
              succeeds, your old
              optimization can be
              restored for free only
              during that window.
              After it expires, restoring
              the exact old snapshot uses
              1 re-optimization credit.
            </p>
          </div>

          <p
            style={{
              color:
                'var(--text-muted)',
              fontSize:
                '10px',
              lineHeight: 1.5,
            }}
          >
            If the AI request fails,
            SHOTDNA does not consume a
            re-optimization.
            {remaining !== null
              ? ` You currently have ${remaining} of ${limit} monthly re-optimizations remaining.`
              : ''}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                '1fr 1fr',
              gap: '10px',
              marginTop: '18px',
            }}
          >
            <button
              type="button"

              className="secondary-button"

              onClick={
                onCancel
              }
            >
              CANCEL
            </button>

            <button
              type="button"

              className="primary-button"

              onClick={
                onConfirm
              }

              disabled={
                remaining === 0
              }
            >
              {remaining === 0
                ? 'LIMIT REACHED'
                : 'USE 1 RE-OPTIMIZATION'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  function makePendingBaseline(
    profile,
  ) {
    return cloneProfile(
      profile,
    )
  }

  function restoreSectionCustomDetails(
    sectionId,
    currentDetails,
    baselineDetails,
  ) {
    const next = {
      ...(
        currentDetails ||
        {}
      ),
    }

    const baseline = {
      ...(
        baselineDetails ||
        {}
      ),
    }

    const keys =
      SECTION_CUSTOM_DETAIL_KEYS[
        sectionId
      ] ||
      []

    for (
      const key of keys
    ) {
      if (
        Object.prototype
          .hasOwnProperty
          .call(
            baseline,
            key,
          )
      ) {
        next[key] =
          baseline[key]
      } else {
        delete next[key]
      }
    }

    return next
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

  function buildSectionPayload(
    sectionId,
    draft,
  ) {
    switch (
      sectionId
    ) {
      case 'athlete':
        return {
          age_range:
            draft.age_range,
  
          height_cm:
            draft.height_cm ||
            null,
  
          weight_kg:
            draft.weight_kg ||
            null,
  
          dominant_hand:
            draft.dominant_hand,
  
          basketball_experience:
            draft
              .basketball_experience,
        }
  
      case 'position':
        return {
          primary_position:
            draft
              .primary_position,
  
          secondary_position:
            draft
              .secondary_position ||
            null,
  
          positions_to_train:
            draft
              .positions_to_train,
  
          playstyles:
            draft.playstyles,
  
          discover_playstyle:
            draft
              .discover_playstyle,
        }
  
      case 'shooting':
        return {
          shooting_assessment:
            draft
              .shooting_assessment,
        }
  
      case 'handling':
        return {
          ball_handling_assessment:
            draft
              .ball_handling_assessment,
        }
  
      case 'offense':
        return {
          finishing_assessment:
            draft
              .finishing_assessment,
  
          passing_assessment:
            draft
              .passing_assessment,
        }
  
      case 'defense':
        return {
          defense_assessment:
            draft
              .defense_assessment,
  
          basketball_iq_assessment:
            draft
              .basketball_iq_assessment,
  
          game_situations_confusing:
            draft
              .game_situations_confusing ||
            null,
        }
  
      case 'goals':
        return {
          goals:
            draft.goals,
  
          priorities:
            draft.priorities,
        }
  
      case 'environment':
        return {
          training_locations:
            draft
              .training_locations,
  
          basketball_equipment:
            draft
              .basketball_equipment,
  
          has_hoop:
            draft.has_hoop,
  
          has_wall:
            draft.has_wall,
  
          has_partner:
            draft.has_partner,
        }
  
      case 'schedule':
        return {
          training_days_per_week:
            Number(
              draft
                .training_days_per_week,
            ),
  
          preferred_training_days:
            draft
              .preferred_training_days,
  
          session_duration:
            Number(
              draft
                .session_duration,
            ),
  
          training_commitment:
            draft
              .training_commitment,
  
          team_practices_per_week:
            Number(
              draft
                .team_practices_per_week,
            ),
  
          games_per_week:
            Number(
              draft
                .games_per_week,
            ),
        }
  
      case 'strength':
        return {
          gym_access:
            draft.gym_access,
  
          lifting_experience:
            draft
              .lifting_experience ||
            null,
  
          strength_equipment:
            draft
              .strength_equipment,
  
          athletic_goals:
            draft
              .athletic_goals,
  
          athleticism_assessment:
            draft
              .athleticism_assessment,
        }
  
      case 'fuel':
        return {
          diet_type:
            draft.diet_type ||
            null,
  
          food_allergies:
            draft
              .food_allergies,
  
          food_restrictions:
            draft
              .food_restrictions,
  
          preferred_foods:
            draft
              .preferred_foods,
  
          disliked_foods:
            draft
              .disliked_foods,
  
          nutrition_goal:
            draft
              .nutrition_goal ||
            null,
  
          hydration_habits:
            draft
              .hydration_habits ||
            null,
        }
  
      case 'recovery':
        return {
          sleep_range:
            draft.sleep_range ||
            null,
  
          recovery_habits:
            draft
              .recovery_habits,
  
          soreness_level:
            Number(
              draft
                .soreness_level,
            ),
  
          has_training_limitation:
            draft
              .has_training_limitation,
  
          training_limitation_notes:
            draft
              .has_training_limitation
              ? draft
                  .training_limitation_notes ||
                null
              : null,
        }
  
      case 'motivation':
        return {
          motivation_preferences:
            draft
              .motivation_preferences,
  
          leaderboard_visible:
            draft
              .leaderboard_visible,
  
          public_profile:
            draft
              .public_profile,
  
          leaderboard_scopes:
            draft
              .leaderboard_scopes,
  
          country:
            draft.country ||
            null,
  
          region:
            draft.region ||
            null,
        }
  
      case 'appearance':
        return {
          theme_background:
            draft
              .theme_background,
  
          theme_accent:
            draft
              .theme_accent,
        }
  
      default:
        return {}
    }
  }
  
  function prepareProfile(
    data,
  ) {
    const height =
      cmToFeet(
        data.height_cm,
      )
  
    const personalization =
      data
        .personalization_data &&
      typeof data
        .personalization_data ===
        'object'
        ? data
            .personalization_data
        : {}
  
    return {
      ...data,
  
      positions_to_train:
        safeArray(
          data
            .positions_to_train,
        ),
  
      playstyles:
        safeArray(
          data.playstyles,
        ),
  
      goals:
        safeArray(
          data.goals,
        ),
  
      priorities:
        safeArray(
          data.priorities,
        ),
  
      training_locations:
        safeArray(
          data
            .training_locations,
        ),
  
      basketball_equipment:
        safeArray(
          data
            .basketball_equipment,
        ),
  
      preferred_training_days:
        safeArray(
          data
            .preferred_training_days,
        ),
  
      strength_equipment:
        safeArray(
          data
            .strength_equipment,
        ),
  
      athletic_goals:
        safeArray(
          data
            .athletic_goals,
        ),
  
      food_allergies:
        safeArray(
          data
            .food_allergies,
        ),
  
      food_restrictions:
        safeArray(
          data
            .food_restrictions,
        ),
  
      preferred_foods:
        safeArray(
          data
            .preferred_foods,
        ),
  
      disliked_foods:
        safeArray(
          data
            .disliked_foods,
        ),
  
      recovery_habits:
        safeArray(
          data
            .recovery_habits,
        ),
  
      motivation_preferences:
        safeArray(
          data
            .motivation_preferences,
        ),
  
      leaderboard_scopes:
        safeArray(
          data
            .leaderboard_scopes,
        ),
  
      shooting_assessment:
        normalizeAssessment(
          data
            .shooting_assessment,
        ),
  
      ball_handling_assessment:
        normalizeAssessment(
          data
            .ball_handling_assessment,
        ),
  
      finishing_assessment:
        normalizeAssessment(
          data
            .finishing_assessment,
        ),
  
      passing_assessment:
        normalizeAssessment(
          data
            .passing_assessment,
        ),
  
      defense_assessment:
        normalizeAssessment(
          data
            .defense_assessment,
        ),
  
      basketball_iq_assessment:
        normalizeAssessment(
          data
            .basketball_iq_assessment,
        ),
  
      personalization_data: {
        ...personalization,
  
        pending_reoptimization_sections:
          safeArray(
            personalization
              .pending_reoptimization_sections,
          ),
  
        appearance: {
          ...(
            personalization
              ?.appearance ||
            {}
          ),
  
          button_hover:
            personalization
              ?.appearance
              ?.button_hover ||
            'accent',
        },
      },
  
      _heightUnit: 'ft',
  
      _heightFeet:
        height.feet,
  
      _heightInches:
        height.inches,
  
      _weightUnit: 'lb',
    }
  }
  
  function getPendingSections(
    profile,
  ) {
    return safeArray(
      profile
        ?.personalization_data
        ?.pending_reoptimization_sections,
    )
  }
  
  function normalizeAssessment(
    value,
  ) {
    return {
      overall:
        Number(
          value?.overall,
        ) || 5,
  
      strengths:
        safeArray(
          value?.strengths,
        ),
  
      needs_work:
        safeArray(
          value?.needs_work,
        ),
    }
  }
  
  function cloneProfile(
    profile,
  ) {
    return JSON.parse(
      JSON.stringify(
        profile,
      ),
    )
  }
  
  function cmToFeet(
    cm,
  ) {
    const value =
      Number(cm)
  
    if (
      !Number.isFinite(
        value,
      ) ||
      value <= 0
    ) {
      return {
        feet: '',
        inches: '',
      }
    }
  
    const totalInches =
      value / 2.54
  
    let feet =
      Math.floor(
        totalInches / 12,
      )
  
    let inches =
      Math.round(
        totalInches -
          feet * 12,
      )
  
    if (
      inches === 12
    ) {
      feet += 1
      inches = 0
    }
  
    return {
      feet,
      inches,
    }
  }
  
  function safeArray(
    value,
  ) {
    return Array.isArray(
      value,
    )
      ? value
      : []
  }
  
  function unique(
    values,
  ) {
    return [
      ...new Set(
        values.filter(
          Boolean,
        ),
      ),
    ]
  }
  
  function roundOne(
    value,
  ) {
    return (
      Math.round(
        value * 10,
      ) / 10
    )
  }
  
  function pretty(
    value,
  ) {
    return String(value)
      .replaceAll(
        '_',
        ' ',
      )
      .replaceAll(
        '-',
        ' ',
      )
      .replace(
        /\b\w/g,
        (letter) =>
          letter.toUpperCase(),
      )
  }