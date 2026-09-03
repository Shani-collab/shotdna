import {
    useEffect,
    useMemo,
    useState,
  } from 'react'
  
  import {
    Link,
    useNavigate,
  } from 'react-router-dom'
  
  import { supabase } from '../../lib/supabase'
  
  import './Onboarding.css'
  
  const POSITIONS = [
    'Point Guard',
    'Shooting Guard',
    'Small Forward',
    'Power Forward',
    'Center',
    'Positionless',
    'Other / Custom',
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
  
  const BACKGROUND_PRESETS = {
    midnight: '#090b09',
    graphite: '#141414',
    navy: '#071323',
    forest: '#07170f',
    purple: '#140b20',
    'court-dark': '#1c0f08',
  }
  
  const ACCENT_PRESETS = {
    lime: '#c7ff45',
    blue: '#4d9fff',
    cyan: '#35d8ff',
    purple: '#a970ff',
    orange: '#ff8a3d',
    red: '#ff5d64',
  }
  
  const TOTAL_STEPS = 14
  
  function createAssessment() {
    return {
      overall: 5,
      strengths: [],
      needs_work: [],
    }
  }
  
  function createAthleticismAssessment() {
    return {
      speed: 5,
      strength: 5,
      vertical: 5,
      explosiveness: 5,
      agility: 5,
      conditioning: 5,
      mobility: 5,
    }
  }
  
  function createInitialForm() {
    return {
      username: '',
      display_name: '',
  
      age_range: '',
  
      height_unit: 'ft',
      height_feet: '',
      height_inches: '',
      height_cm_input: '',
  
      weight_unit: 'lb',
      weight_value: '',
  
      dominant_hand: '',
      basketball_experience: '',
  
      primary_position: '',
      secondary_position: '',
  
      positions_to_train: [],
      playstyles: [],
      discover_playstyle: false,
  
      shooting_assessment: createAssessment(),
      ball_handling_assessment: createAssessment(),
      finishing_assessment: createAssessment(),
      passing_assessment: createAssessment(),
      defense_assessment: createAssessment(),
      basketball_iq_assessment: createAssessment(),
  
      goals: [],
      priorities: [],
  
      game_situations_confusing: '',
  
      training_locations: [],
      basketball_equipment: [],
  
      has_hoop: false,
      has_wall: false,
      has_partner: false,
  
      training_days_per_week: 4,
      preferred_training_days: [],
      session_duration: 45,
      training_commitment: 'balanced',
  
      team_practices_per_week: 0,
      games_per_week: 0,
  
      gym_access: false,
      lifting_experience: '',
  
      strength_equipment: [],
      athletic_goals: [],
  
      athleticism_assessment:
        createAthleticismAssessment(),
  
      diet_type: '',
      food_allergies: [],
      food_restrictions: [],
      disliked_foods: [],
      preferred_foods: [],
  
      nutrition_goal: '',
      hydration_habits: '',
  
      sleep_range: '',
      recovery_habits: [],
      soreness_level: 1,
  
      has_training_limitation: false,
      training_limitation_notes: '',
  
      motivation_preferences: [],
  
      leaderboard_visible: true,
      public_profile: false,
  
      leaderboard_scopes: [
        'Friends',
      ],
  
      country: '',
      region: '',
  
      theme_background: 'midnight',
      theme_accent: 'lime',
  
      /*
        Temporary "Other" input text is saved
        in the local draft so refreshes do not
        erase what the player is typing.
      */
      other_inputs: {},
  
      /*
        Long-form details that the optimizer
        can eventually use.
      */
      custom_details: {},
  
      personalization_data: {},
    }
  }
  
  export default function Onboarding({
    session,
    onOnboardingComplete,
  }) {
    const navigate = useNavigate()
  
    const [step, setStep] =
      useState(1)
  
    const [form, setForm] =
      useState(createInitialForm)
  
    const [email, setEmail] =
      useState('')
  
    const [password, setPassword] =
      useState('')
  
    const [
      confirmPassword,
      setConfirmPassword,
    ] = useState('')
  
    const [loading, setLoading] =
      useState(false)
  
    const [
      profileLoading,
      setProfileLoading,
    ] = useState(
      Boolean(session),
    )
  
    const [error, setError] =
      useState('')
  
    const [message, setMessage] =
      useState('')
  
    const draftKey =
      session?.user?.id
        ? `shotdna-onboarding-draft-${session.user.id}`
        : null
  
    const themeStyle =
      useMemo(
        () =>
          buildThemeStyle(
            form.theme_background,
            form.theme_accent,
          ),
        [
          form.theme_background,
          form.theme_accent,
        ],
      )
  
    useEffect(() => {
      if (!session?.user?.id) {
        setProfileLoading(false)
        return
      }
  
      let cancelled = false
  
      async function loadProfile() {
        setProfileLoading(true)
  
        const {
          data,
          error: profileError,
        } = await supabase
          .from('profiles')
          .select('*')
          .eq(
            'id',
            session.user.id,
          )
          .single()
  
        if (cancelled) {
          return
        }
  
        if (profileError) {
          console.error(
            'Profile load error:',
            profileError,
          )
  
          setError(
            'Could not load your Player DNA.',
          )
  
          setProfileLoading(false)
  
          return
        }
  
        if (
          data?.onboarding_completed
        ) {
          navigate(
            '/home',
            {
              replace: true,
            },
          )
  
          return
        }
  
        const databaseForm =
          createFormFromDatabase(
            data,
          )
  
        let savedDraft = null
  
        if (draftKey) {
          try {
            const rawDraft =
              localStorage.getItem(
                draftKey,
              )
  
            if (rawDraft) {
              savedDraft =
                JSON.parse(
                  rawDraft,
                )
            }
          } catch (
            draftError
          ) {
            console.error(
              'Could not restore onboarding draft:',
              draftError,
            )
          }
        }
  
        if (
          savedDraft?.form &&
          typeof savedDraft.form ===
            'object'
        ) {
          setForm({
            ...databaseForm,
            ...savedDraft.form,
  
            other_inputs: {
              ...databaseForm.other_inputs,
              ...(
                savedDraft.form
                  .other_inputs ||
                {}
              ),
            },
  
            custom_details: {
              ...databaseForm.custom_details,
              ...(
                savedDraft.form
                  .custom_details ||
                {}
              ),
            },
          })
        } else {
          setForm(databaseForm)
        }
  
        const restoredStep =
          Number(
            savedDraft?.step ||
              data?.onboarding_step ||
              1,
          )
  
        setStep(
          clamp(
            restoredStep,
            1,
            TOTAL_STEPS,
          ),
        )
  
        setProfileLoading(false)
      }
  
      loadProfile()
  
      return () => {
        cancelled = true
      }
    }, [
      session?.user?.id,
      navigate,
      draftKey,
    ])
  
    /*
      Save EVERY interaction locally.
  
      Supabase is still the real backend
      checkpoint when Continue is pressed.
    */
    useEffect(() => {
      if (
        !draftKey ||
        profileLoading
      ) {
        return
      }
  
      try {
        localStorage.setItem(
          draftKey,
  
          JSON.stringify({
            step,
            form,
  
            saved_at:
              new Date().toISOString(),
          }),
        )
      } catch (
        storageError
      ) {
        console.error(
          'Could not save onboarding draft:',
          storageError,
        )
      }
    }, [
      draftKey,
      form,
      step,
      profileLoading,
    ])
  
    const progress =
      useMemo(
        () =>
          `${(
            step /
            TOTAL_STEPS
          ) * 100}%`,
        [step],
      )
  
    function updateField(
      field,
      value,
    ) {
      setForm(
        (current) => ({
          ...current,
          [field]: value,
        }),
      )
    }
  
    function updateFields(
      values,
    ) {
      setForm(
        (current) => ({
          ...current,
          ...values,
        }),
      )
    }
  
    function updateOtherInput(
      key,
      value,
    ) {
      setForm(
        (current) => ({
          ...current,
  
          other_inputs: {
            ...current.other_inputs,
  
            [key]: value,
          },
        }),
      )
    }
  
    function updateCustomDetail(
      key,
      value,
    ) {
      setForm(
        (current) => ({
          ...current,
  
          custom_details: {
            ...current.custom_details,
  
            [key]: value,
          },
        }),
      )
    }
  
    function toggleArray(
      field,
      value,
    ) {
      setForm(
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
                      item !== value,
                  )
                : [
                    ...values,
                    value,
                  ],
          }
        },
      )
    }
  
    function addOtherArrayItem(
      field,
      inputKey,
    ) {
      setForm(
        (current) => {
          const text =
            (
              current
                .other_inputs?.[
                inputKey
              ] || ''
            ).trim()
  
          if (!text) {
            return current
          }
  
          const values =
            safeArray(
              current[field],
            )
  
          return {
            ...current,
  
            [field]:
              values.includes(text)
                ? values
                : [
                    ...values,
                    text,
                  ],
  
            other_inputs: {
              ...current.other_inputs,
  
              [inputKey]: '',
            },
          }
        },
      )
    }
  
    function removeArrayItem(
      field,
      value,
    ) {
      setForm(
        (current) => ({
          ...current,
  
          [field]:
            safeArray(
              current[field],
            ).filter(
              (item) =>
                item !== value,
            ),
        }),
      )
    }
  
    function toggleAssessment(
      field,
      group,
      value,
    ) {
      setForm(
        (current) => {
          const assessment =
            normalizeAssessment(
              current[field],
            )
  
          const otherGroup =
            group ===
            'strengths'
              ? 'needs_work'
              : 'strengths'
  
          const currentValues =
            assessment[group]
  
          const removing =
            currentValues.includes(
              value,
            )
  
          return {
            ...current,
  
            [field]: {
              ...assessment,
  
              [group]:
                removing
                  ? currentValues.filter(
                      (item) =>
                        item !== value,
                    )
                  : [
                      ...currentValues,
                      value,
                    ],
  
              [otherGroup]:
                removing
                  ? assessment[
                      otherGroup
                    ]
                  : assessment[
                      otherGroup
                    ].filter(
                      (item) =>
                        item !== value,
                    ),
            },
          }
        },
      )
    }
  
    function addOtherAssessment(
      field,
      group,
      inputKey,
    ) {
      setForm(
        (current) => {
          const text =
            (
              current
                .other_inputs?.[
                inputKey
              ] || ''
            ).trim()
  
          if (!text) {
            return current
          }
  
          const assessment =
            normalizeAssessment(
              current[field],
            )
  
          const otherGroup =
            group ===
            'strengths'
              ? 'needs_work'
              : 'strengths'
  
          return {
            ...current,
  
            [field]: {
              ...assessment,
  
              [group]: unique([
                ...assessment[group],
                text,
              ]),
  
              [otherGroup]:
                assessment[
                  otherGroup
                ].filter(
                  (item) =>
                    item !== text,
                ),
            },
  
            other_inputs: {
              ...current.other_inputs,
  
              [inputKey]: '',
            },
          }
        },
      )
    }
  
    function setAssessmentOverall(
      field,
      value,
    ) {
      setForm(
        (current) => ({
          ...current,
  
          [field]: {
            ...normalizeAssessment(
              current[field],
            ),
  
            overall:
              Number(value),
          },
        }),
      )
    }
  
    function toggleGoal(
      value,
    ) {
      setForm(
        (current) => {
          const goals =
            safeArray(
              current.goals,
            )
  
          const priorities =
            safeArray(
              current.priorities,
            )
  
          const removing =
            goals.includes(value)
  
          if (removing) {
            return {
              ...current,
  
              goals:
                goals.filter(
                  (item) =>
                    item !== value,
                ),
  
              priorities:
                priorities.filter(
                  (item) =>
                    item !== value,
                ),
            }
          }
  
          return {
            ...current,
  
            goals: [
              ...goals,
              value,
            ],
          }
        },
      )
    }
  
    function addOtherGoal() {
      setForm(
        (current) => {
          const text =
            (
              current
                .other_inputs
                ?.custom_goal ||
              ''
            ).trim()
  
          if (!text) {
            return current
          }
  
          return {
            ...current,
  
            goals: unique([
              ...safeArray(
                current.goals,
              ),
              text,
            ]),
  
            other_inputs: {
              ...current.other_inputs,
  
              custom_goal: '',
            },
          }
        },
      )
    }
  
    function togglePriority(
      value,
    ) {
      setForm(
        (current) => {
          const goals =
            safeArray(
              current.goals,
            )
  
          const priorities =
            safeArray(
              current.priorities,
            )
  
          if (
            !goals.includes(
              value,
            )
          ) {
            return current
          }
  
          if (
            priorities.includes(
              value,
            )
          ) {
            return {
              ...current,
  
              priorities:
                priorities.filter(
                  (item) =>
                    item !== value,
                ),
            }
          }
  
          if (
            priorities.length >= 3
          ) {
            return current
          }
  
          return {
            ...current,
  
            priorities: [
              ...priorities,
              value,
            ],
          }
        },
      )
    }
  
    async function createAccount(
      event,
    ) {
      event.preventDefault()
  
      setError('')
      setMessage('')
  
      const cleanEmail =
        email.trim()
  
      if (!cleanEmail) {
        setError(
          'Enter your email.',
        )
        return
      }
  
      if (
        password.length < 8
      ) {
        setError(
          'Password must be at least 8 characters.',
        )
        return
      }
  
      if (
        password !==
        confirmPassword
      ) {
        setError(
          'Passwords do not match.',
        )
        return
      }
  
      setLoading(true)
  
      const {
        data,
        error: signupError,
      } =
        await supabase.auth.signUp({
          email: cleanEmail,
          password,
  
          options: {
            emailRedirectTo:
              `${window.location.origin}/onboarding`,
          },
        })
  
      setLoading(false)
  
      if (signupError) {
        setError(
          signupError.message,
        )
  
        return
      }
  
      if (!data.session) {
        setMessage(
          'Account created. Check your email and verify your account. After verification, SHOTDNA will continue your Player DNA setup.',
        )
  
        return
      }
  
      setMessage(
        'Account created. Loading your Player DNA...',
      )
    }
  
    function validateCurrentStep() {
      if (step === 1) {
        const username =
          form.username.trim()
  
        if (
          !/^[A-Za-z0-9_]{3,20}$/.test(
            username,
          )
        ) {
          return 'Username must be 3–20 characters using only letters, numbers, or underscores.'
        }
  
        if (
          !form.display_name.trim()
        ) {
          return 'Enter a display name.'
        }
  
        if (!form.age_range) {
          return 'Choose your age range.'
        }
  
        const heightCm =
          calculateHeightCm(
            form,
          )
  
        if (!heightCm) {
          return 'Enter your height.'
        }
  
        if (
          heightCm < 80 ||
          heightCm > 250
        ) {
          return 'Enter a valid height.'
        }
  
        if (
          form.height_unit ===
          'ft'
        ) {
          const inches =
            Number(
              form.height_inches ||
                0,
            )
  
          if (
            inches < 0 ||
            inches > 11
          ) {
            return 'Inches must be between 0 and 11.'
          }
        }
  
        if (
          !form.dominant_hand
        ) {
          return 'Choose your dominant hand.'
        }
  
        if (
          !form.basketball_experience
        ) {
          return 'Choose your basketball experience.'
        }
      }
  
      if (step === 2) {
        if (
          !resolvedPrimaryPosition(
            form,
          )
        ) {
          return 'Choose your primary position.'
        }
  
        if (
          form
            .positions_to_train
            .length === 0
        ) {
          return 'Choose at least one position you want to develop for.'
        }
      }
  
      if (step === 7) {
        const goals =
          safeArray(
            form.goals,
          )
  
        const validPriorities =
          safeArray(
            form.priorities,
          ).filter(
            (priority) =>
              goals.includes(
                priority,
              ),
          )
  
        if (
          goals.length === 0
        ) {
          return 'Choose at least one basketball goal.'
        }
  
        if (
          validPriorities.length <
          1
        ) {
          return 'Choose at least one top development priority.'
        }
  
        if (
          validPriorities.length >
          3
        ) {
          return 'Choose no more than three development priorities.'
        }
      }
  
      if (step === 8) {
        if (
          form
            .training_locations
            .length === 0
        ) {
          return 'Choose at least one place you can train.'
        }
      }
  
      if (step === 9) {
        if (
          form
            .preferred_training_days
            .length === 0
        ) {
          return 'Choose at least one training day.'
        }
      }
  
      return ''
    }
  
    function buildPayload(
      nextStep,
    ) {
      return {
        username:
          form.username.trim(),
  
        display_name:
          form.display_name.trim(),
  
        age_range:
          form.age_range ||
          null,
  
        height_cm:
          calculateHeightCm(
            form,
          ),
  
        weight_kg:
          calculateWeightKg(
            form,
          ),
  
        dominant_hand:
          form.dominant_hand,
  
        basketball_experience:
          form
            .basketball_experience,
  
        primary_position:
          resolvedPrimaryPosition(
            form,
          ),
  
        secondary_position:
          resolvedSecondaryPosition(
            form,
          ) ||
          null,
  
        positions_to_train:
          form
            .positions_to_train,
  
        playstyles:
          form.playstyles,
  
        discover_playstyle:
          form
            .discover_playstyle,
  
        shooting_assessment:
          form
            .shooting_assessment,
  
        ball_handling_assessment:
          form
            .ball_handling_assessment,
  
        finishing_assessment:
          form
            .finishing_assessment,
  
        passing_assessment:
          form
            .passing_assessment,
  
        defense_assessment:
          form
            .defense_assessment,
  
        basketball_iq_assessment:
          form
            .basketball_iq_assessment,
  
        goals:
          form.goals,
  
        priorities:
          form.priorities,
  
        game_situations_confusing:
          (
            form
              .game_situations_confusing ||
            ''
          ).trim() ||
          null,
  
        training_locations:
          form
            .training_locations,
  
        basketball_equipment:
          form
            .basketball_equipment,
  
        has_hoop:
          form.has_hoop,
  
        has_wall:
          form.has_wall,
  
        has_partner:
          form.has_partner,
  
        training_days_per_week:
          Number(
            form
              .training_days_per_week,
          ),
  
        preferred_training_days:
          form
            .preferred_training_days,
  
        session_duration:
          Number(
            form.session_duration,
          ),
  
        training_commitment:
          form
            .training_commitment,
  
        team_practices_per_week:
          Number(
            form
              .team_practices_per_week,
          ),
  
        games_per_week:
          Number(
            form.games_per_week,
          ),
  
        gym_access:
          form.gym_access,
  
        lifting_experience:
          form.lifting_experience ||
          null,
  
        strength_equipment:
          form
            .strength_equipment,
  
        athletic_goals:
          form.athletic_goals,
  
        athleticism_assessment:
          form
            .athleticism_assessment,
  
        diet_type:
          resolvedDietType(
            form,
          ) ||
          null,
  
        food_allergies:
          form.food_allergies,
  
        food_restrictions:
          form
            .food_restrictions,
  
        disliked_foods:
          form.disliked_foods,
  
        preferred_foods:
          form.preferred_foods,
  
        nutrition_goal:
          form.nutrition_goal ||
          null,
  
        hydration_habits:
          form
            .hydration_habits ||
          null,
  
        sleep_range:
          form.sleep_range ||
          null,
  
        recovery_habits:
          form
            .recovery_habits,
  
        soreness_level:
          Number(
            form.soreness_level,
          ),
  
        has_training_limitation:
          form
            .has_training_limitation,
  
        training_limitation_notes:
          form
            .has_training_limitation
            ? (
                form
                  .training_limitation_notes ||
                ''
              ).trim() ||
              null
            : null,
  
        motivation_preferences:
          form
            .motivation_preferences,
  
        leaderboard_visible:
          form
            .leaderboard_visible,
  
        public_profile:
          form.public_profile,
  
        leaderboard_scopes:
          form
            .leaderboard_scopes,
  
        country:
          (
            form.country ||
            ''
          ).trim() ||
          null,
  
        region:
          (
            form.region ||
            ''
          ).trim() ||
          null,
  
        theme_background:
          form
            .theme_background,
  
        theme_accent:
          form.theme_accent,
  
        personalization_data: {
          ...(
            form
              .personalization_data ||
            {}
          ),
  
          custom_details:
            form.custom_details,
        },
  
        onboarding_step:
          nextStep,
      }
    }
  
    async function continueStep() {
      setError('')
  
      const validationError =
        validateCurrentStep()
  
      if (
        validationError
      ) {
        setError(
          validationError,
        )
  
        window.scrollTo({
          top: 0,
          behavior: 'smooth',
        })
  
        return
      }
  
      if (
        !session?.user?.id
      ) {
        setError(
          'Your account session is missing. Please log in again.',
        )
  
        return
      }
  
      const nextStep =
        Math.min(
          step + 1,
          TOTAL_STEPS,
        )
  
      setLoading(true)
  
      const {
        error: saveError,
      } =
        await supabase
          .from('profiles')
          .update(
            buildPayload(
              nextStep,
            ),
          )
          .eq(
            'id',
            session.user.id,
          )
  
      setLoading(false)
  
      if (saveError) {
        console.error(
          'Onboarding save error:',
          saveError,
        )
  
        if (
          saveError.code ===
          '23505'
        ) {
          setError(
            'That username is already taken. Choose another one.',
          )
  
          return
        }
  
        setError(
          'SHOTDNA could not save this step. Try again.',
        )
  
        return
      }
  
      setStep(nextStep)
  
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  
    function previousStep() {
      setError('')
  
      setStep(
        (current) =>
          Math.max(
            1,
            current - 1,
          ),
      )
  
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
  
    function generatePlayerDNA() {
      const assessments = [
        form
          .shooting_assessment,
  
        form
          .ball_handling_assessment,
  
        form
          .finishing_assessment,
  
        form
          .passing_assessment,
  
        form
          .defense_assessment,
  
        form
          .basketball_iq_assessment,
      ].map(
        normalizeAssessment,
      )
  
      const weaknesses =
        assessments.flatMap(
          (assessment) =>
            assessment.needs_work,
        )
  
      const strengths =
        assessments.flatMap(
          (assessment) =>
            assessment.strengths,
        )
  
      let archetype =
        'Complete Basketball Development'
  
      if (
        form
          .positions_to_train
          .includes(
            'Point Guard',
          ) &&
        form
          .passing_assessment
          .overall >= 6
      ) {
        archetype =
          'Guard Creator'
      } else if (
        form
          .shooting_assessment
          .overall >= 7
      ) {
        archetype =
          'Perimeter Scorer'
      } else if (
        form
          .finishing_assessment
          .overall >= 7
      ) {
        archetype =
          'Rim Pressure Finisher'
      } else if (
        form
          .defense_assessment
          .overall >= 7
      ) {
        archetype =
          'Two-Way Defender'
      }
  
      const focus =
        form.priorities
          .slice(0, 3)
          .join(', ') ||
        weaknesses
          .slice(0, 3)
          .join(', ') ||
        'Complete basketball development'
  
      return {
        archetype,
        focus,
  
        weaknesses:
          unique(
            weaknesses,
          ),
  
        strengths:
          unique(
            strengths,
          ),
      }
    }
  
    async function finishOnboarding() {
      if (
        !session?.user?.id
      ) {
        setError(
          'Your account session is missing.',
        )
  
        return
      }
  
      setLoading(true)
      setError('')
  
      const dna =
        generatePlayerDNA()
  
      const {
        error: finishError,
      } =
        await supabase
          .from('profiles')
          .update({
            ...buildPayload(
              TOTAL_STEPS,
            ),
  
            development_archetype:
              dna.archetype,
  
            ai_focus_summary:
              dna.focus,
  
            strengths:
              dna.strengths,
  
            weaknesses:
              dna.weaknesses,
  
            personalization_data: {
              ...(
                form
                  .personalization_data ||
                {}
              ),
  
              custom_details:
                form.custom_details,
  
              top_priorities:
                form.priorities.slice(
                  0,
                  3,
                ),
  
              positions_to_train:
                form
                  .positions_to_train,
  
              playstyles:
                form.playstyles,
  
              equipment: {
                basketball:
                  form
                    .basketball_equipment,
  
                strength:
                  form
                    .strength_equipment,
              },
  
              athletic_goals:
                form
                  .athletic_goals,
  
              schedule: {
                training_days_per_week:
                  form
                    .training_days_per_week,
  
                session_duration:
                  form
                    .session_duration,
  
                practices_per_week:
                  form
                    .team_practices_per_week,
  
                games_per_week:
                  form
                    .games_per_week,
              },
  
              dietary_profile: {
                diet_type:
                  resolvedDietType(
                    form,
                  ),
  
                allergies:
                  form
                    .food_allergies,
  
                restrictions:
                  form
                    .food_restrictions,
  
                nutrition_goal:
                  form
                    .nutrition_goal,
              },
            },
  
            onboarding_completed:
              true,
  
            /*
              Once the real optimizer exists,
              this false value tells SHOTDNA
              that a plan still needs to be built.
            */
            plan_generated:
              false,
          })
          .eq(
            'id',
            session.user.id,
          )
  
      setLoading(false)
  
      if (finishError) {
        console.error(
          'Finish onboarding error:',
          finishError,
        )
  
        setError(
          'Could not finish your Player DNA setup.',
        )
  
        return
      }
  
      if (draftKey) {
        localStorage.removeItem(
          draftKey,
        )
      }
  
      if (
        onOnboardingComplete
      ) {
        await onOnboardingComplete()
      }
  
      /*
        TEMPORARY:
        Goes directly home until we build
        the /optimizing experience.
      */
      navigate(
        '/home',
        {
          replace: true,
        },
      )
    }
  
    if (!session) {
      return (
        <AccountStep
          email={email}
          setEmail={setEmail}
  
          password={password}
          setPassword={setPassword}
  
          confirmPassword={
            confirmPassword
          }
  
          setConfirmPassword={
            setConfirmPassword
          }
  
          createAccount={
            createAccount
          }
  
          loading={loading}
          error={error}
          message={message}
        />
      )
    }
  
    if (profileLoading) {
      return (
        <div
          className="onboarding-page"
          style={themeStyle}
        >
          <div className="onboarding-shell">
            <div className="onboarding-card onboarding-loading-card">
              <div className="brand-mark">
                S
              </div>
  
              <p>
                Loading your Player DNA...
              </p>
            </div>
          </div>
        </div>
      )
    }
  
    return (
      <div
        className="onboarding-page"
        style={themeStyle}
      >
        <div className="onboarding-shell">
  
          <div className="onboarding-progress">
            <div className="onboarding-progress-header">
              <span>
                PLAYER DNA
              </span>
  
              <span>
                STEP {step} OF{' '}
                {TOTAL_STEPS}
              </span>
            </div>
  
            <div className="onboarding-progress-track">
              <div
                className="onboarding-progress-fill"
  
                style={{
                  width:
                    progress,
                }}
              />
            </div>
          </div>
  
          {error && (
            <div className="auth-error onboarding-error">
              {error}
            </div>
          )}
  
          {step === 1 && (
            <IdentityStep
              form={form}
  
              updateField={
                updateField
              }
  
              updateFields={
                updateFields
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 2 && (
            <PositionStep
              form={form}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              addOtherArrayItem={
                addOtherArrayItem
              }
  
              removeArrayItem={
                removeArrayItem
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 3 && (
            <SkillAssessment
              title="Shooting DNA"
  
              description="Tell SHOTDNA what your jumper currently looks like."
  
              field="shooting_assessment"
  
              detailKey="shooting_notes"
  
              assessment={
                form
                  .shooting_assessment
              }
  
              skills={
                SHOOTING_SKILLS
              }
  
              form={form}
  
              setOverall={
                setAssessmentOverall
              }
  
              toggle={
                toggleAssessment
              }
  
              addOtherAssessment={
                addOtherAssessment
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 4 && (
            <SkillAssessment
              title="Ball Handling DNA"
  
              description="Evaluate your control, creation and ability to handle pressure."
  
              field="ball_handling_assessment"
  
              detailKey="handling_notes"
  
              assessment={
                form
                  .ball_handling_assessment
              }
  
              skills={
                HANDLING_SKILLS
              }
  
              form={form}
  
              setOverall={
                setAssessmentOverall
              }
  
              toggle={
                toggleAssessment
              }
  
              addOtherAssessment={
                addOtherAssessment
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 5 && (
            <div className="onboarding-card">
  
              <p className="eyebrow">
                SCORING + PLAYMAKING
              </p>
  
              <h1>
                How complete is your offensive game?
              </h1>
  
              <SkillAssessmentInner
                title="Finishing"
  
                field="finishing_assessment"
  
                detailKey="finishing_notes"
  
                assessment={
                  form
                    .finishing_assessment
                }
  
                skills={
                  FINISHING_SKILLS
                }
  
                form={form}
  
                setOverall={
                  setAssessmentOverall
                }
  
                toggle={
                  toggleAssessment
                }
  
                addOtherAssessment={
                  addOtherAssessment
                }
  
                updateOtherInput={
                  updateOtherInput
                }
  
                updateCustomDetail={
                  updateCustomDetail
                }
              />
  
              <SkillAssessmentInner
                title="Passing & Playmaking"
  
                field="passing_assessment"
  
                detailKey="passing_notes"
  
                assessment={
                  form
                    .passing_assessment
                }
  
                skills={
                  PASSING_SKILLS
                }
  
                form={form}
  
                setOverall={
                  setAssessmentOverall
                }
  
                toggle={
                  toggleAssessment
                }
  
                addOtherAssessment={
                  addOtherAssessment
                }
  
                updateOtherInput={
                  updateOtherInput
                }
  
                updateCustomDetail={
                  updateCustomDetail
                }
              />
            </div>
          )}
  
          {step === 6 && (
            <div className="onboarding-card">
  
              <p className="eyebrow">
                DEFENSE + IQ
              </p>
  
              <h1>
                How do you impact winning?
              </h1>
  
              <SkillAssessmentInner
                title="Defense"
  
                field="defense_assessment"
  
                detailKey="defense_notes"
  
                assessment={
                  form
                    .defense_assessment
                }
  
                skills={
                  DEFENSE_SKILLS
                }
  
                form={form}
  
                setOverall={
                  setAssessmentOverall
                }
  
                toggle={
                  toggleAssessment
                }
  
                addOtherAssessment={
                  addOtherAssessment
                }
  
                updateOtherInput={
                  updateOtherInput
                }
  
                updateCustomDetail={
                  updateCustomDetail
                }
              />
  
              <SkillAssessmentInner
                title="Basketball IQ"
  
                field="basketball_iq_assessment"
  
                detailKey="basketball_iq_notes"
  
                assessment={
                  form
                    .basketball_iq_assessment
                }
  
                skills={IQ_SKILLS}
  
                form={form}
  
                setOverall={
                  setAssessmentOverall
                }
  
                toggle={
                  toggleAssessment
                }
  
                addOtherAssessment={
                  addOtherAssessment
                }
  
                updateOtherInput={
                  updateOtherInput
                }
  
                updateCustomDetail={
                  updateCustomDetail
                }
              />
  
              <Field label="What game situations confuse you most?">
                <textarea
                  value={
                    form
                      .game_situations_confusing ??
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
  
                  placeholder="Example: reading help defense, pick-and-roll coverages, knowing when to attack..."
                />
              </Field>
            </div>
          )}
  
          {step === 7 && (
            <GoalsStep
              form={form}
  
              toggleGoal={
                toggleGoal
              }
  
              togglePriority={
                togglePriority
              }
  
              addOtherGoal={
                addOtherGoal
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 8 && (
            <EnvironmentStep
              form={form}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              addOtherArrayItem={
                addOtherArrayItem
              }
  
              removeArrayItem={
                removeArrayItem
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 9 && (
            <ScheduleStep
              form={form}
  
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
  
          {step === 10 && (
            <StrengthStep
              form={form}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              addOtherArrayItem={
                addOtherArrayItem
              }
  
              removeArrayItem={
                removeArrayItem
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 11 && (
            <NutritionStep
              form={form}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              addOtherArrayItem={
                addOtherArrayItem
              }
  
              removeArrayItem={
                removeArrayItem
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 12 && (
            <RecoveryStep
              form={form}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              addOtherArrayItem={
                addOtherArrayItem
              }
  
              removeArrayItem={
                removeArrayItem
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 13 && (
            <CompetitionStep
              form={form}
  
              updateField={
                updateField
              }
  
              toggleArray={
                toggleArray
              }
  
              addOtherArrayItem={
                addOtherArrayItem
              }
  
              removeArrayItem={
                removeArrayItem
              }
  
              updateOtherInput={
                updateOtherInput
              }
  
              updateCustomDetail={
                updateCustomDetail
              }
            />
          )}
  
          {step === 14 && (
            <ReviewStep
              form={form}
  
              dna={
                generatePlayerDNA()
              }
            />
          )}
  
          <div className="onboarding-navigation">
  
            {step > 1 && (
              <button
                type="button"
  
                className="secondary-button onboarding-back"
  
                onClick={
                  previousStep
                }
  
                disabled={
                  loading
                }
              >
                BACK
              </button>
            )}
  
            {step <
            TOTAL_STEPS ? (
              <button
                type="button"
  
                className="primary-button onboarding-next"
  
                onClick={
                  continueStep
                }
  
                disabled={
                  loading
                }
              >
                {loading
                  ? 'SAVING...'
                  : 'CONTINUE'}
              </button>
            ) : (
              <button
                type="button"
  
                className="primary-button onboarding-next"
  
                onClick={
                  finishOnboarding
                }
  
                disabled={
                  loading
                }
              >
                {loading
                  ? 'BUILDING PLAYER DNA...'
                  : 'BUILD MY DEVELOPMENT PLAN'}
              </button>
            )}
  
          </div>
        </div>
      </div>
    )
  }
  
  function AccountStep({
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    createAccount,
    loading,
    error,
    message,
  }) {
    return (
      <div className="onboarding-page">
  
        <div className="onboarding-shell onboarding-account-shell">
  
          <div className="onboarding-card">
  
            <p className="eyebrow">
              SHOTDNA PERFORMANCE
            </p>
  
            <h1>
              Build your basketball development system.
            </h1>
  
            <p className="onboarding-description">
              Create your account. After verification,
              SHOTDNA will build your complete Player DNA.
            </p>
  
            <form
              className="onboarding-form"
  
              onSubmit={
                createAccount
              }
            >
              <Field label="Email">
                <input
                  type="email"
  
                  autoComplete="email"
  
                  value={email}
  
                  onChange={(
                    event,
                  ) =>
                    setEmail(
                      event.target
                        .value,
                    )
                  }
  
                  required
                />
              </Field>
  
              <Field label="Password">
                <input
                  type="password"
  
                  autoComplete="new-password"
  
                  value={
                    password
                  }
  
                  onChange={(
                    event,
                  ) =>
                    setPassword(
                      event.target
                        .value,
                    )
                  }
  
                  required
                />
              </Field>
  
              <Field label="Confirm password">
                <input
                  type="password"
  
                  autoComplete="new-password"
  
                  value={
                    confirmPassword
                  }
  
                  onChange={(
                    event,
                  ) =>
                    setConfirmPassword(
                      event.target
                        .value,
                    )
                  }
  
                  required
                />
              </Field>
  
              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}
  
              {message && (
                <div className="auth-success">
                  {message}
                </div>
              )}
  
              <button
                className="primary-button"
  
                disabled={
                  loading
                }
              >
                {loading
                  ? 'CREATING ACCOUNT...'
                  : 'CREATE ACCOUNT'}
              </button>
            </form>
  
            <p className="onboarding-login-link">
              Already have an account?{' '}
  
              <Link to="/login">
                Log in
              </Link>
            </p>
          </div>
  
        </div>
      </div>
    )
  }
  
  function IdentityStep({
    form,
    updateField,
    updateFields,
    updateCustomDetail,
  }) {
    function switchHeightUnit(
      unit,
    ) {
      if (
        unit ===
        form.height_unit
      ) {
        return
      }
  
      if (unit === 'cm') {
        const cm =
          calculateHeightCm(
            form,
          )
  
        updateFields({
          height_unit: 'cm',
  
          height_cm_input:
            cm
              ? String(cm)
              : '',
        })
  
        return
      }
  
      const cm =
        Number(
          form.height_cm_input,
        )
  
      if (
        Number.isFinite(cm) &&
        cm > 0
      ) {
        const {
          feet,
          inches,
        } =
          cmToFeetAndInches(
            cm,
          )
  
        updateFields({
          height_unit: 'ft',
  
          height_feet:
            String(feet),
  
          height_inches:
            String(inches),
        })
  
        return
      }
  
      updateField(
        'height_unit',
        'ft',
      )
    }
  
    function switchWeightUnit(
      unit,
    ) {
      if (
        unit ===
        form.weight_unit
      ) {
        return
      }
  
      const currentValue =
        Number(
          form.weight_value,
        )
  
      if (
        !Number.isFinite(
          currentValue,
        ) ||
        currentValue <= 0
      ) {
        updateField(
          'weight_unit',
          unit,
        )
  
        return
      }
  
      if (
        unit === 'kg'
      ) {
        updateFields({
          weight_unit: 'kg',
  
          weight_value:
            String(
              roundOne(
                currentValue /
                  2.2046226218,
              ),
            ),
        })
  
        return
      }
  
      updateFields({
        weight_unit: 'lb',
  
        weight_value:
          String(
            roundOne(
              currentValue *
                2.2046226218,
            ),
          ),
      })
    }
  
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          ATHLETE PROFILE
        </p>
  
        <h1>
          Start with the player.
        </h1>
  
        <p className="onboarding-description">
          SHOTDNA uses this for basketball context
          and training personalization. Weight is optional.
        </p>
  
        <div className="onboarding-form">
  
          <Field label="Username">
  
            <div className="username-input">
  
              <span>@</span>
  
              <input
                value={
                  form.username ??
                  ''
                }
  
                onChange={(
                  event,
                ) =>
                  updateField(
                    'username',
  
                    event.target
                      .value,
                  )
                }
  
                placeholder="your_username"
  
                maxLength={20}
  
                autoComplete="username"
              />
            </div>
          </Field>
  
          <Field label="Display name">
  
            <input
              value={
                form.display_name ??
                ''
              }
  
              onChange={(
                event,
              ) =>
                updateField(
                  'display_name',
  
                  event.target
                    .value,
                )
              }
  
              placeholder="What should SHOTDNA call you?"
  
              maxLength={30}
            />
          </Field>
  
          <Field label="Age range">
  
            <ChoiceGrid
              options={[
                'Under 13',
                '13-15',
                '16-18',
                '19+',
              ]}
  
              selected={
                form.age_range
              }
  
              onSelect={(
                value,
              ) =>
                updateField(
                  'age_range',
                  value,
                )
              }
            />
          </Field>
  
          <div className="measurement-grid">
  
            <Field label="Height">
  
              <div className="measurement-unit-toggle">
  
                <button
                  type="button"
  
                  className={
                    form.height_unit ===
                    'ft'
                      ? 'measurement-unit-button selected'
                      : 'measurement-unit-button'
                  }
  
                  onClick={() =>
                    switchHeightUnit(
                      'ft',
                    )
                  }
                >
                  FT / IN
                </button>
  
                <button
                  type="button"
  
                  className={
                    form.height_unit ===
                    'cm'
                      ? 'measurement-unit-button selected'
                      : 'measurement-unit-button'
                  }
  
                  onClick={() =>
                    switchHeightUnit(
                      'cm',
                    )
                  }
                >
                  CM
                </button>
              </div>
  
              {form.height_unit ===
              'ft' ? (
                <div className="measurement-input-row">
  
                  <div className="measurement-input">
  
                    <input
                      type="number"
                      inputMode="numeric"
                      min="2"
                      max="8"
  
                      value={
                        form.height_feet ??
                        ''
                      }
  
                      onChange={(
                        event,
                      ) =>
                        updateField(
                          'height_feet',
  
                          event.target
                            .value,
                        )
                      }
  
                      placeholder="5"
                    />
  
                    <span>FT</span>
                  </div>
  
                  <div className="measurement-input">
  
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="11"
  
                      value={
                        form.height_inches ??
                        ''
                      }
  
                      onChange={(
                        event,
                      ) =>
                        updateField(
                          'height_inches',
  
                          event.target
                            .value,
                        )
                      }
  
                      placeholder="10"
                    />
  
                    <span>IN</span>
                  </div>
                </div>
              ) : (
                <div className="measurement-input">
  
                  <input
                    type="number"
                    inputMode="decimal"
                    min="80"
                    max="250"
                    step="0.1"
  
                    value={
                      form.height_cm_input ??
                      ''
                    }
  
                    onChange={(
                      event,
                    ) =>
                      updateField(
                        'height_cm_input',
  
                        event.target
                          .value,
                      )
                    }
  
                    placeholder="178"
                  />
  
                  <span>CM</span>
                </div>
              )}
            </Field>
  
            <Field label="Weight — optional">
  
              <div className="measurement-unit-toggle">
  
                <button
                  type="button"
  
                  className={
                    form.weight_unit ===
                    'lb'
                      ? 'measurement-unit-button selected'
                      : 'measurement-unit-button'
                  }
  
                  onClick={() =>
                    switchWeightUnit(
                      'lb',
                    )
                  }
                >
                  LB
                </button>
  
                <button
                  type="button"
  
                  className={
                    form.weight_unit ===
                    'kg'
                      ? 'measurement-unit-button selected'
                      : 'measurement-unit-button'
                  }
  
                  onClick={() =>
                    switchWeightUnit(
                      'kg',
                    )
                  }
                >
                  KG
                </button>
              </div>
  
              <div className="measurement-input">
  
                <input
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.1"
  
                  value={
                    form.weight_value ??
                    ''
                  }
  
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'weight_value',
  
                      event.target
                        .value,
                    )
                  }
  
                  placeholder={
                    form.weight_unit ===
                    'lb'
                      ? '150'
                      : '68'
                  }
                />
  
                <span>
                  {form.weight_unit.toUpperCase()}
                </span>
              </div>
            </Field>
          </div>
  
          <Field label="Dominant hand">
  
            <ChoiceGrid
              options={[
                'Right',
                'Left',
                'Both',
              ]}
  
              selected={
                form.dominant_hand
              }
  
              onSelect={(
                value,
              ) =>
                updateField(
                  'dominant_hand',
  
                  value.toLowerCase(),
                )
              }
  
              selectedTransform={(
                value,
              ) =>
                value.toLowerCase()
              }
            />
          </Field>
  
          <Field label="Basketball experience">
  
            <ChoiceGrid
              options={[
                'Beginner',
                'Recreational',
                'School',
                'Competitive',
                'Club / AAU',
                'Elite',
              ]}
  
              selected={
                form
                  .basketball_experience
              }
  
              onSelect={(
                value,
              ) =>
                updateField(
                  'basketball_experience',
                  value,
                )
              }
            />
          </Field>
  
          <DetailBox
            label="Anything else SHOTDNA should know about your athlete profile?"
            placeholder="Optional: growth changes, playing history, unique context, etc."
            value={
              form.custom_details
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
  
        </div>
      </div>
    )
  }
  
  function PositionStep({
    form,
    updateField,
    toggleArray,
    addOtherArrayItem,
    removeArrayItem,
    updateOtherInput,
    updateCustomDetail,
  }) {
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          POSITION + PLAYSTYLE
        </p>
  
        <h1>
          What type of player are you becoming?
        </h1>
  
        <div className="onboarding-form">
  
          <Field label="Primary position">
  
            <ChoiceGrid
              options={
                POSITIONS
              }
  
              selected={
                form
                  .primary_position
              }
  
              onSelect={(
                value,
              ) =>
                updateField(
                  'primary_position',
                  value,
                )
              }
            />
  
            {form.primary_position ===
              'Other / Custom' && (
              <input
                value={
                  form.other_inputs
                    ?.primary_position ||
                  ''
                }
  
                onChange={(
                  event,
                ) =>
                  updateOtherInput(
                    'primary_position',
  
                    event.target
                      .value,
                  )
                }
  
                placeholder="Describe your primary role"
              />
            )}
          </Field>
  
          <Field label="Secondary position — optional">
  
            <ChoiceGrid
              options={
                POSITIONS
              }
  
              selected={
                form
                  .secondary_position
              }
  
              onSelect={(
                value,
              ) =>
                updateField(
                  'secondary_position',
                  value,
                )
              }
            />
  
            {form.secondary_position ===
              'Other / Custom' && (
              <input
                value={
                  form.other_inputs
                    ?.secondary_position ||
                  ''
                }
  
                onChange={(
                  event,
                ) =>
                  updateOtherInput(
                    'secondary_position',
  
                    event.target
                      .value,
                  )
                }
  
                placeholder="Describe your secondary role"
              />
            )}
          </Field>
  
          <Field label="Positions you want to train for">
  
            <MultiChoice
              options={
                POSITIONS.filter(
                  (item) =>
                    item !==
                    'Other / Custom',
                )
              }
  
              selected={
                form
                  .positions_to_train
              }
  
              onToggle={(
                value,
              ) =>
                toggleArray(
                  'positions_to_train',
                  value,
                )
              }
            />
  
            <OtherEntry
              value={
                form.other_inputs
                  ?.position_to_train ||
                ''
              }
  
              onChange={(
                value,
              ) =>
                updateOtherInput(
                  'position_to_train',
                  value,
                )
              }
  
              onAdd={() =>
                addOtherArrayItem(
                  'positions_to_train',
                  'position_to_train',
                )
              }
  
              placeholder="Other position or role you want to develop"
            />
  
            <CustomTags
              presetOptions={
                POSITIONS
              }
  
              values={
                form
                  .positions_to_train
              }
  
              onRemove={(
                value,
              ) =>
                removeArrayItem(
                  'positions_to_train',
                  value,
                )
              }
            />
          </Field>
  
          <Field label="Your playstyle">
  
            <MultiChoice
              options={
                PLAYSTYLES
              }
  
              selected={
                form.playstyles
              }
  
              onToggle={(
                value,
              ) =>
                toggleArray(
                  'playstyles',
                  value,
                )
              }
            />
  
            <OtherEntry
              value={
                form.other_inputs
                  ?.playstyle ||
                ''
              }
  
              onChange={(
                value,
              ) =>
                updateOtherInput(
                  'playstyle',
                  value,
                )
              }
  
              onAdd={() =>
                addOtherArrayItem(
                  'playstyles',
                  'playstyle',
                )
              }
  
              placeholder="Other playstyle — describe it"
            />
  
            <CustomTags
              presetOptions={
                PLAYSTYLES
              }
  
              values={
                form.playstyles
              }
  
              onRemove={(
                value,
              ) =>
                removeArrayItem(
                  'playstyles',
                  value,
                )
              }
            />
          </Field>
  
          <ToggleRow
            label="I'm not sure — help SHOTDNA discover my playstyle"
  
            value={
              form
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
  
          <DetailBox
            label="Anything else about how you play?"
            placeholder="Example: I play bigger than my position, I like running transition, I struggle when pressured full-court..."
            value={
              form.custom_details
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
  
        </div>
      </div>
    )
  }
  
  function SkillAssessment({
    title,
    description,
    field,
    detailKey,
    assessment,
    skills,
    form,
    setOverall,
    toggle,
    addOtherAssessment,
    updateOtherInput,
    updateCustomDetail,
  }) {
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          GAME ASSESSMENT
        </p>
  
        <h1>{title}</h1>
  
        <p className="onboarding-description">
          {description}
        </p>
  
        <SkillAssessmentInner
          title={title}
          field={field}
          detailKey={detailKey}
          assessment={assessment}
          skills={skills}
          form={form}
          setOverall={setOverall}
          toggle={toggle}
          addOtherAssessment={
            addOtherAssessment
          }
          updateOtherInput={
            updateOtherInput
          }
          updateCustomDetail={
            updateCustomDetail
          }
        />
      </div>
    )
  }
  
  function SkillAssessmentInner({
    title,
    field,
    detailKey,
    assessment,
    skills,
    form,
    setOverall,
    toggle,
    addOtherAssessment,
    updateOtherInput,
    updateCustomDetail,
  }) {
    const safeAssessment =
      normalizeAssessment(
        assessment,
      )
  
    const strengthKey =
      `${field}_other_strength`
  
    const weaknessKey =
      `${field}_other_weakness`
  
    return (
      <section className="assessment-section">
  
        <div className="assessment-header">
  
          <h2>{title}</h2>
  
          <strong>
            {
              safeAssessment.overall
            }
            /10
          </strong>
        </div>
  
        <input
          className="rating-slider"
          type="range"
          min="1"
          max="10"
  
          value={
            safeAssessment.overall
          }
  
          onChange={(
            event,
          ) =>
            setOverall(
              field,
  
              event.target.value,
            )
          }
        />
  
        <p className="assessment-label">
          CURRENT STRENGTHS
        </p>
  
        <MultiChoice
          options={skills}
  
          selected={
            safeAssessment.strengths
          }
  
          onToggle={(
            value,
          ) =>
            toggle(
              field,
              'strengths',
              value,
            )
          }
        />
  
        <OtherEntry
          value={
            form.other_inputs
              ?.[strengthKey] ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateOtherInput(
              strengthKey,
              value,
            )
          }
  
          onAdd={() =>
            addOtherAssessment(
              field,
              'strengths',
              strengthKey,
            )
          }
  
          placeholder="Other strength not listed"
        />
  
        <CustomTags
          presetOptions={skills}
  
          values={
            safeAssessment.strengths
          }
  
          onRemove={(
            value,
          ) =>
            toggle(
              field,
              'strengths',
              value,
            )
          }
        />
  
        <p className="assessment-label assessment-needs-work-label">
          NEEDS WORK
        </p>
  
        <MultiChoice
          options={skills}
  
          selected={
            safeAssessment
              .needs_work
          }
  
          onToggle={(
            value,
          ) =>
            toggle(
              field,
              'needs_work',
              value,
            )
          }
        />
  
        <OtherEntry
          value={
            form.other_inputs
              ?.[weaknessKey] ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateOtherInput(
              weaknessKey,
              value,
            )
          }
  
          onAdd={() =>
            addOtherAssessment(
              field,
              'needs_work',
              weaknessKey,
            )
          }
  
          placeholder="Other weakness or issue not listed"
        />
  
        <CustomTags
          presetOptions={skills}
  
          values={
            safeAssessment
              .needs_work
          }
  
          onRemove={(
            value,
          ) =>
            toggle(
              field,
              'needs_work',
              value,
            )
          }
        />
  
        <DetailBox
          label="Anything else?"
          placeholder={`Describe anything important about your ${title.toLowerCase()} that the options above missed.`}
  
          value={
            form.custom_details
              ?.[detailKey] ||
            ''
          }
  
          onChange={(
            value,
          ) =>
            updateCustomDetail(
              detailKey,
              value,
            )
          }
        />
      </section>
    )
  }
  
  function GoalsStep({
    form,
    toggleGoal,
    togglePriority,
    addOtherGoal,
    updateOtherInput,
    updateCustomDetail,
  }) {
    const goals =
      safeArray(
        form.goals,
      )
  
    const priorities =
      safeArray(
        form.priorities,
      )
  
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          DEVELOPMENT GOALS
        </p>
  
        <h1>
          What are we training for?
        </h1>
  
        <p className="onboarding-description">
          Choose everything you want to accomplish.
          Then pick up to three priorities SHOTDNA
          should attack first.
        </p>
  
        <Field label="Choose every goal that matters">
  
          <MultiChoice
            options={GOALS}
  
            selected={goals}
  
            onToggle={
              toggleGoal
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.custom_goal ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'custom_goal',
                value,
              )
            }
  
            onAdd={
              addOtherGoal
            }
  
            placeholder="Other goal — describe exactly what you want to improve"
          />
  
          <CustomTags
            presetOptions={GOALS}
            values={goals}
  
            onRemove={
              toggleGoal
            }
          />
        </Field>
  
        {goals.length >
          0 && (
          <div className="priority-section">
  
            <div className="priority-heading">
  
              <div>
                <p className="assessment-label">
                  TOP DEVELOPMENT PRIORITIES
                </p>
  
                <h3>
                  What should SHOTDNA focus on first?
                </h3>
              </div>
  
              <strong className="priority-count">
                {
                  priorities.length
                }{' '}
                / 3
              </strong>
            </div>
  
            <MultiChoice
              options={goals}
  
              selected={
                priorities
              }
  
              onToggle={
                togglePriority
              }
            />
  
            <small>
              Choose 1–3 priorities.
            </small>
          </div>
        )}
  
        <DetailBox
          label="Anything else about your goals?"
          placeholder="Tryout dates, team ambitions, role changes, specific skills, season goals, etc."
  
          value={
            form.custom_details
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
      </div>
    )
  }
  
  function EnvironmentStep({
    form,
    updateField,
    toggleArray,
    addOtherArrayItem,
    removeArrayItem,
    updateOtherInput,
    updateCustomDetail,
  }) {
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          TRAINING ENVIRONMENT
        </p>
  
        <h1>
          What can you actually train with?
        </h1>
  
        <Field label="Where can you train?">
  
          <MultiChoice
            options={
              TRAINING_LOCATIONS
            }
  
            selected={
              form
                .training_locations
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'training_locations',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.training_location ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'training_location',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'training_locations',
                'training_location',
              )
            }
  
            placeholder="Other training location"
          />
  
          <CustomTags
            presetOptions={
              TRAINING_LOCATIONS
            }
  
            values={
              form
                .training_locations
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'training_locations',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Basketball equipment">
  
          <MultiChoice
            options={
              BASKETBALL_EQUIPMENT
            }
  
            selected={
              form
                .basketball_equipment
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'basketball_equipment',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.basketball_equipment ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'basketball_equipment',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'basketball_equipment',
                'basketball_equipment',
              )
            }
  
            placeholder="Other equipment — be specific"
          />
  
          <CustomTags
            presetOptions={
              BASKETBALL_EQUIPMENT
            }
  
            values={
              form
                .basketball_equipment
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'basketball_equipment',
                value,
              )
            }
          />
        </Field>
  
        <div className="onboarding-toggle-list">
  
          <ToggleRow
            label="I have access to a hoop"
  
            value={
              form.has_hoop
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
  
          <ToggleRow
            label="I have a usable wall"
  
            value={
              form.has_wall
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
  
          <ToggleRow
            label="I regularly have a training partner"
  
            value={
              form.has_partner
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
        </div>
  
        <DetailBox
          label="Describe your setup in more detail"
          placeholder="Example: driveway hoop with limited space, adjustable rim, apartment gym, weighted ball, two cones, access to school gym twice a week..."
  
          value={
            form.custom_details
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
      </div>
    )
  }
  
  function ScheduleStep({
    form,
    updateField,
    toggleArray,
    updateCustomDetail,
  }) {
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          TRAINING LOAD
        </p>
  
        <h1>
          Build around your real schedule.
        </h1>
  
        <Field
          label={`Individual sessions per week: ${form.training_days_per_week}`}
        >
          <input
            className="rating-slider"
            type="range"
            min="1"
            max="7"
  
            value={
              form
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
        </Field>
  
        <Field label="Preferred training days">
  
          <MultiChoice
            options={DAYS}
  
            selected={
              form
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
        </Field>
  
        <Field label="Typical session length">
  
          <ChoiceGrid
            options={[
              '15',
              '30',
              '45',
              '60',
              '75',
              '90',
            ]}
  
            selected={String(
              form.session_duration,
            )}
  
            onSelect={(
              value,
            ) =>
              updateField(
                'session_duration',
  
                Number(value),
              )
            }
  
            renderLabel={(
              value,
            ) =>
              `${value} min`
            }
          />
  
          <div className="custom-number-row">
            <input
              type="number"
              inputMode="numeric"
              min="5"
              max="240"
  
              placeholder="Other minutes"
  
              onChange={(
                event,
              ) => {
                const value =
                  Number(
                    event.target
                      .value,
                  )
  
                if (
                  Number.isFinite(
                    value,
                  ) &&
                  value > 0
                ) {
                  updateField(
                    'session_duration',
                    value,
                  )
                }
              }}
            />
  
            <span>MIN</span>
          </div>
        </Field>
  
        <Field label="Training commitment">
  
          <ChoiceGrid
            options={[
              'light',
              'balanced',
              'serious',
              'high-performance',
            ]}
  
            selected={
              form
                .training_commitment
            }
  
            onSelect={(
              value,
            ) =>
              updateField(
                'training_commitment',
                value,
              )
            }
  
            renderLabel={(
              value,
            ) =>
              pretty(value)
            }
          />
        </Field>
  
        <div className="onboarding-two-column">
  
          <Field label="Team practices / week">
  
            <input
              type="number"
              inputMode="numeric"
              min="0"
              max="14"
  
              value={
                form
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
          </Field>
  
          <Field label="Games / week">
  
            <input
              type="number"
              inputMode="numeric"
              min="0"
              max="14"
  
              value={
                form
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
          </Field>
  
        </div>
  
        <DetailBox
          label="Anything unusual about your schedule?"
          placeholder="Example: games every Friday, school practice Tue/Thu, only have gym access on weekends, exams next month..."
  
          value={
            form.custom_details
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
      </div>
    )
  }
  
  function StrengthStep({
    form,
    updateField,
    toggleArray,
    addOtherArrayItem,
    removeArrayItem,
    updateOtherInput,
    updateCustomDetail,
  }) {
    const metrics = {
      ...createAthleticismAssessment(),
  
      ...(
        form
          .athleticism_assessment ||
        {}
      ),
    }
  
    function updateMetric(
      metric,
      value,
    ) {
      updateField(
        'athleticism_assessment',
  
        {
          ...metrics,
  
          [metric]:
            Number(value),
        },
      )
    }
  
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          STRENGTH + ATHLETICISM
        </p>
  
        <h1>
          Build the athlete behind the player.
        </h1>
  
        <ToggleRow
          label="I have access to a gym"
  
          value={
            form.gym_access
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
  
        <Field label="Lifting experience">
  
          <ChoiceGrid
            options={[
              'Never lifted',
              'Beginner',
              'Intermediate',
              'Experienced',
            ]}
  
            selected={
              form
                .lifting_experience
            }
  
            onSelect={(
              value,
            ) =>
              updateField(
                'lifting_experience',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Strength equipment">
  
          <MultiChoice
            options={
              STRENGTH_EQUIPMENT
            }
  
            selected={
              form
                .strength_equipment
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'strength_equipment',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.strength_equipment ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'strength_equipment',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'strength_equipment',
                'strength_equipment',
              )
            }
  
            placeholder="Other strength equipment"
          />
  
          <CustomTags
            presetOptions={
              STRENGTH_EQUIPMENT
            }
  
            values={
              form
                .strength_equipment
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'strength_equipment',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Athletic goals">
  
          <MultiChoice
            options={
              ATHLETIC_GOALS
            }
  
            selected={
              form
                .athletic_goals
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'athletic_goals',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.athletic_goal ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'athletic_goal',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'athletic_goals',
                'athletic_goal',
              )
            }
  
            placeholder="Other athletic goal"
          />
  
          <CustomTags
            presetOptions={
              ATHLETIC_GOALS
            }
  
            values={
              form
                .athletic_goals
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'athletic_goals',
                value,
              )
            }
          />
        </Field>
  
        <div className="athletic-rating-list">
  
          {Object.entries(
            metrics,
          ).map(
            ([
              metric,
              value,
            ]) => (
              <Field
                key={metric}
  
                label={`${pretty(metric)} — ${value}/10`}
              >
                <input
                  className="rating-slider"
                  type="range"
                  min="1"
                  max="10"
  
                  value={
                    value
                  }
  
                  onChange={(
                    event,
                  ) =>
                    updateMetric(
                      metric,
  
                      event
                        .target
                        .value,
                    )
                  }
                />
              </Field>
            ),
          )}
  
        </div>
  
        <DetailBox
          label="Anything else about your strength or athletic training?"
          placeholder="Equipment details, exercises you already do, athletic testing, court-conditioning needs, limitations, etc."
  
          value={
            form.custom_details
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
      </div>
    )
  }
  
  function NutritionStep({
    form,
    updateField,
    toggleArray,
    addOtherArrayItem,
    removeArrayItem,
    updateOtherInput,
    updateCustomDetail,
  }) {
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          SHOTDNA FUEL
        </p>
  
        <h1>
          Fuel training and recovery.
        </h1>
  
        <p className="onboarding-description">
          This is for sports fueling, recovery and food
          compatibility — not crash dieting.
        </p>
  
        <Field label="Diet type">
  
          <ChoiceGrid
            options={[
              'Vegetarian',
              'Vegan',
              'Pescatarian',
              'Omnivore',
              'Other / Custom',
            ]}
  
            selected={
              form.diet_type
            }
  
            onSelect={(
              value,
            ) =>
              updateField(
                'diet_type',
                value,
              )
            }
          />
  
          {form.diet_type ===
            'Other / Custom' && (
            <input
              value={
                form.other_inputs
                  ?.diet_type ||
                ''
              }
  
              onChange={(
                event,
              ) =>
                updateOtherInput(
                  'diet_type',
  
                  event.target
                    .value,
                )
              }
  
              placeholder="Describe your diet"
            />
          )}
        </Field>
  
        <Field label="Food allergies">
  
          <MultiChoice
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
  
            selected={
              form
                .food_allergies
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'food_allergies',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.food_allergy ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'food_allergy',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'food_allergies',
                'food_allergy',
              )
            }
  
            placeholder="Other allergy"
          />
  
          <CustomTags
            presetOptions={[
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
              form
                .food_allergies
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'food_allergies',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Food restrictions">
  
          <MultiChoice
            options={[
              'No pork',
              'No beef',
              'No eggs',
              'Lactose-free',
              'Gluten-free',
              'Halal',
              'Kosher',
            ]}
  
            selected={
              form
                .food_restrictions
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'food_restrictions',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.food_restriction ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'food_restriction',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'food_restrictions',
                'food_restriction',
              )
            }
  
            placeholder="Other food restriction"
          />
  
          <CustomTags
            presetOptions={[
              'No pork',
              'No beef',
              'No eggs',
              'Lactose-free',
              'Gluten-free',
              'Halal',
              'Kosher',
            ]}
  
            values={
              form
                .food_restrictions
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'food_restrictions',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Nutrition goal">
  
          <ChoiceGrid
            options={[
              'Fuel basketball performance',
              'Improve recovery',
              'Support strength training',
              'Maintain healthy energy',
              'Improve meal quality',
              'Build better eating habits',
            ]}
  
            selected={
              form
                .nutrition_goal
            }
  
            onSelect={(
              value,
            ) =>
              updateField(
                'nutrition_goal',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Hydration habits">
  
          <ChoiceGrid
            options={[
              'Poor',
              'Inconsistent',
              'Good',
              'Very good',
            ]}
  
            selected={
              form
                .hydration_habits
            }
  
            onSelect={(
              value,
            ) =>
              updateField(
                'hydration_habits',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Foods you dislike — optional">
  
          <input
            value={
              safeArray(
                form
                  .disliked_foods,
              ).join(', ')
            }
  
            onChange={(
              event,
            ) =>
              updateField(
                'disliked_foods',
  
                commaList(
                  event.target
                    .value,
                ),
              )
            }
  
            placeholder="Example: mushrooms, tofu"
          />
        </Field>
  
        <Field label="Foods you enjoy — optional">
  
          <input
            value={
              safeArray(
                form
                  .preferred_foods,
              ).join(', ')
            }
  
            onChange={(
              event,
            ) =>
              updateField(
                'preferred_foods',
  
                commaList(
                  event.target
                    .value,
                ),
              )
            }
  
            placeholder="Example: rice, yogurt, lentils"
          />
        </Field>
  
        <DetailBox
          label="Anything else about food or fueling?"
          placeholder="Foods available at home, cultural foods, meal timing, school lunches, foods you cannot access, etc."
  
          value={
            form.custom_details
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
      </div>
    )
  }
  
  function RecoveryStep({
    form,
    updateField,
    toggleArray,
    addOtherArrayItem,
    removeArrayItem,
    updateOtherInput,
    updateCustomDetail,
  }) {
    const recoveryOptions = [
      'Stretching',
      'Mobility',
      'Foam rolling',
      'Light recovery activity',
      'None currently',
    ]
  
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          RECOVERY
        </p>
  
        <h1>
          Training only works if you recover.
        </h1>
  
        <Field label="Typical sleep">
  
          <ChoiceGrid
            options={[
              'Under 6 hours',
              '6-7 hours',
              '7-8 hours',
              '8-9 hours',
              '9+ hours',
            ]}
  
            selected={
              form
                .sleep_range
            }
  
            onSelect={(
              value,
            ) =>
              updateField(
                'sleep_range',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Recovery habits">
  
          <MultiChoice
            options={
              recoveryOptions
            }
  
            selected={
              form
                .recovery_habits
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'recovery_habits',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.recovery_habit ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'recovery_habit',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'recovery_habits',
                'recovery_habit',
              )
            }
  
            placeholder="Other recovery habit"
          />
  
          <CustomTags
            presetOptions={
              recoveryOptions
            }
  
            values={
              form
                .recovery_habits
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'recovery_habits',
                value,
              )
            }
          />
        </Field>
  
        <Field
          label={`General soreness — ${form.soreness_level}/5`}
        >
          <input
            className="rating-slider"
            type="range"
            min="1"
            max="5"
  
            value={
              form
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
        </Field>
  
        <ToggleRow
          label="I currently have a training limitation or injury affecting what I can do"
  
          value={
            form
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
  
        {form
          .has_training_limitation && (
          <Field label="What movements do you need to avoid?">
  
            <textarea
              value={
                form
                  .training_limitation_notes ??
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
  
              placeholder="Describe movements or activities you currently cannot safely perform."
            />
          </Field>
        )}
  
        <DetailBox
          label="Anything else about recovery?"
          placeholder="Example: tournaments on weekends, soreness after practices, recovery equipment, unusual sleep schedule..."
  
          value={
            form.custom_details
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
      </div>
    )
  }
  
  function CompetitionStep({
    form,
    updateField,
    toggleArray,
    addOtherArrayItem,
    removeArrayItem,
    updateOtherInput,
    updateCustomDetail,
  }) {
    return (
      <div className="onboarding-card">
  
        <p className="eyebrow">
          MOTIVATION + APPEARANCE
        </p>
  
        <h1>
          Make SHOTDNA yours.
        </h1>
  
        <Field label="What motivates you?">
  
          <MultiChoice
            options={
              MOTIVATION
            }
  
            selected={
              form
                .motivation_preferences
            }
  
            onToggle={(
              value,
            ) =>
              toggleArray(
                'motivation_preferences',
                value,
              )
            }
          />
  
          <OtherEntry
            value={
              form.other_inputs
                ?.motivation ||
              ''
            }
  
            onChange={(
              value,
            ) =>
              updateOtherInput(
                'motivation',
                value,
              )
            }
  
            onAdd={() =>
              addOtherArrayItem(
                'motivation_preferences',
                'motivation',
              )
            }
  
            placeholder="Something else that motivates you"
          />
  
          <CustomTags
            presetOptions={
              MOTIVATION
            }
  
            values={
              form
                .motivation_preferences
            }
  
            onRemove={(
              value,
            ) =>
              removeArrayItem(
                'motivation_preferences',
                value,
              )
            }
          />
        </Field>
  
        <Field label="Leaderboard scopes">
  
          <MultiChoice
            options={[
              'Friends',
              'Region',
              'Country',
              'Global',
            ]}
  
            selected={
              form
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
        </Field>
  
        <ToggleRow
          label="Appear on leaderboards"
  
          value={
            form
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
  
        <ToggleRow
          label="Enable public Player DNA profile"
  
          value={
            form.public_profile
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
  
        <div className="onboarding-two-column">
  
          <Field label="Country — optional">
  
            <input
              value={
                form.country ??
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
  
              placeholder="Canada"
            />
          </Field>
  
          <Field label="Province / State / Region — optional">
  
            <input
              value={
                form.region ??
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
  
              placeholder="Ontario"
            />
          </Field>
        </div>
  
        <hr className="onboarding-divider" />
  
        <ThemeEditor
          form={form}
          updateField={
            updateField
          }
        />
  
        <DetailBox
          label="Anything else you'd want SHOTDNA to personalize?"
          placeholder="Optional preferences or details we haven't asked about."
  
          value={
            form.custom_details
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
      </div>
    )
  }
  
  function ThemeEditor({
    form,
    updateField,
  }) {
    const backgroundColor =
      resolveThemeColor(
        form.theme_background,
        BACKGROUND_PRESETS,
        '#090b09',
      )
  
    const accentColor =
      resolveThemeColor(
        form.theme_accent,
        ACCENT_PRESETS,
        '#c7ff45',
      )
  
    return (
      <section className="theme-editor">
  
        <div className="theme-editor-heading">
          <div>
            <p className="assessment-label">
              LIVE APPEARANCE PREVIEW
            </p>
  
            <h2>
              Choose your SHOTDNA look.
            </h2>
          </div>
  
          <div
            className="theme-mini-preview"
  
            style={{
              background:
                backgroundColor,
  
              borderColor:
                accentColor,
            }}
          >
            <div
              className="theme-mini-dot"
  
              style={{
                background:
                  accentColor,
              }}
            />
  
            <span
              style={{
                color:
                  accentColor,
              }}
            >
              SHOTDNA
            </span>
          </div>
        </div>
  
        <p className="onboarding-description">
          Tap any preset and the entire onboarding screen
          changes instantly. You can also choose any custom color.
        </p>
  
        <Field label="Background">
  
          <div className="theme-preset-grid">
  
            {Object.entries(
              BACKGROUND_PRESETS,
            ).map(
              ([
                name,
                color,
              ]) => (
                <button
                  key={name}
  
                  type="button"
  
                  className={
                    form.theme_background ===
                    name
                      ? 'theme-preset selected'
                      : 'theme-preset'
                  }
  
                  onClick={() =>
                    updateField(
                      'theme_background',
                      name,
                    )
                  }
                >
                  <span
                    className="theme-swatch"
  
                    style={{
                      background:
                        color,
                    }}
                  />
  
                  <span>
                    {pretty(name)}
                  </span>
                </button>
              ),
            )}
          </div>
  
          <ColorPicker
            label="Custom background"
            color={
              backgroundColor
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
        </Field>
  
        <Field label="Accent">
  
          <div className="theme-preset-grid">
  
            {Object.entries(
              ACCENT_PRESETS,
            ).map(
              ([
                name,
                color,
              ]) => (
                <button
                  key={name}
  
                  type="button"
  
                  className={
                    form.theme_accent ===
                    name
                      ? 'theme-preset selected'
                      : 'theme-preset'
                  }
  
                  onClick={() =>
                    updateField(
                      'theme_accent',
                      name,
                    )
                  }
                >
                  <span
                    className="theme-swatch"
  
                    style={{
                      background:
                        color,
                    }}
                  />
  
                  <span>
                    {pretty(name)}
                  </span>
                </button>
              ),
            )}
          </div>
  
          <ColorPicker
            label="Custom accent"
            color={
              accentColor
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
        </Field>
  
        <div className="theme-preview-card">
  
          <div>
            <p className="card-label">
              PREVIEW
            </p>
  
            <h3>
              Weak-Hand Control
            </h3>
  
            <p>
              This preview uses your selected background
              and accent before you confirm them.
            </p>
          </div>
  
          <button
            type="button"
            className="primary-button"
          >
            START WORKOUT
          </button>
        </div>
      </section>
    )
  }
  
  function ReviewStep({
    form,
    dna,
  }) {
    return (
      <div className="onboarding-card player-dna-review">
  
        <p className="eyebrow">
          YOUR PLAYER DNA
        </p>
  
        <h1>
          {form.display_name ||
            'PLAYER'}
        </h1>
  
        <p className="dna-username">
          @{form.username}
        </p>
  
        <div className="dna-archetype">
  
          <span>
            DEVELOPMENT PATH
          </span>
  
          <strong>
            {dna.archetype}
          </strong>
        </div>
  
        <ReviewBlock
          label="BODY PROFILE"
  
          value={[
            formatHeight(
              form,
            ),
  
            formatWeight(
              form,
            ),
          ]
            .filter(Boolean)
            .join(' • ')}
        />
  
        <ReviewBlock
          label="CURRENT POSITION"
  
          value={[
            resolvedPrimaryPosition(
              form,
            ),
  
            resolvedSecondaryPosition(
              form,
            ),
          ]
            .filter(Boolean)
            .join(' / ')}
        />
  
        <ReviewBlock
          label="DEVELOPING FOR"
  
          value={
            form
              .positions_to_train
              .join(' / ')
          }
        />
  
        <ReviewBlock
          label="PLAYSTYLE"
  
          value={
            form.playstyles
              .length
              ? form.playstyles.join(
                  ' • ',
                )
              : 'SHOTDNA will help discover it'
          }
        />
  
        <ReviewBlock
          label="TOP DEVELOPMENT PRIORITIES"
  
          value={
            form.priorities.join(
              ' • ',
            ) ||
            'General development'
          }
        />
  
        <ReviewBlock
          label="CURRENT STRENGTHS"
  
          value={
            dna.strengths
              .slice(0, 6)
              .join(' • ') ||
            'Will be established through training'
          }
        />
  
        <ReviewBlock
          label="TRAINING SETUP"
  
          value={[
            ...form
              .training_locations,
  
            ...form
              .basketball_equipment,
          ]
            .slice(0, 10)
            .join(' • ')}
        />
  
        <ReviewBlock
          label="SCHEDULE"
  
          value={`${form.training_days_per_week} individual sessions / week • ${form.session_duration} min sessions • ${form.team_practices_per_week} team practices`}
        />
  
        <ReviewBlock
          label="ATHLETIC FOCUS"
  
          value={
            form
              .athletic_goals
              .join(' • ') ||
            'General basketball athleticism'
          }
        />
  
        <ReviewBlock
          label="FUEL PROFILE"
  
          value={[
            resolvedDietType(
              form,
            ),
  
            form
              .nutrition_goal,
          ]
            .filter(Boolean)
            .join(' • ') ||
            'General sports fueling'
          }
        />
  
        <ReviewBlock
          label="APPEARANCE"
  
          value={`${prettyThemeValue(
            form.theme_background,
          )} • ${prettyThemeValue(
            form.theme_accent,
          )}`}
        />
  
        <div className="dna-analysis-note">
  
          <strong>
            WHAT HAPPENS NEXT
          </strong>
  
          <p>
            SHOTDNA will use your Player DNA, custom answers,
            equipment, schedule, strengths, weaknesses, athletic
            goals, recovery and fuel preferences to build your
            development plan.
          </p>
        </div>
      </div>
    )
  }
  
  function Field({
    label,
    children,
  }) {
    return (
      <div className="onboarding-field">
        <label>{label}</label>
        {children}
      </div>
    )
  }
  
  function DetailBox({
    label,
    placeholder,
    value,
    onChange,
  }) {
    return (
      <Field label={label}>
        <textarea
          value={
            value ?? ''
          }
  
          onChange={(
            event,
          ) =>
            onChange(
              event.target.value,
            )
          }
  
          placeholder={
            placeholder
          }
        />
      </Field>
    )
  }
  
  function ChoiceGrid({
    options,
    selected,
    onSelect,
    renderLabel,
    selectedTransform,
  }) {
    return (
      <div className="choice-grid">
  
        {options.map(
          (option) => {
            const compareValue =
              selectedTransform
                ? selectedTransform(
                    option,
                  )
                : option
  
            return (
              <button
                key={option}
                type="button"
  
                className={
                  selected ===
                  compareValue
                    ? 'choice-button selected'
                    : 'choice-button'
                }
  
                onClick={() =>
                  onSelect(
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
            )
          },
        )}
      </div>
    )
  }
  
  function MultiChoice({
    options,
    selected = [],
    onToggle,
  }) {
    const safeSelected =
      safeArray(
        selected,
      )
  
    return (
      <div className="multi-choice-grid">
  
        {options.map(
          (option) => (
            <button
              key={option}
              type="button"
  
              className={
                safeSelected.includes(
                  option,
                )
                  ? 'choice-button selected'
                  : 'choice-button'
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
  
  function OtherEntry({
    value,
    onChange,
    onAdd,
    placeholder,
  }) {
    return (
      <div className="other-entry">
  
        <input
          value={
            value ?? ''
          }
  
          onChange={(
            event,
          ) =>
            onChange(
              event.target.value,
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
              onAdd()
            }
          }}
  
          placeholder={
            placeholder
          }
        />
  
        <button
          type="button"
  
          className="secondary-button"
  
          onClick={onAdd}
        >
          ADD
        </button>
      </div>
    )
  }
  
  function CustomTags({
    presetOptions,
    values,
    onRemove,
  }) {
    const customValues =
      safeArray(
        values,
      ).filter(
        (value) =>
          !presetOptions.includes(
            value,
          ),
      )
  
    if (
      customValues.length === 0
    ) {
      return null
    }
  
    return (
      <div className="custom-tag-list">
  
        {customValues.map(
          (value) => (
            <button
              key={value}
              type="button"
  
              className="custom-tag"
  
              onClick={() =>
                onRemove(
                  value,
                )
              }
            >
              {value}
  
              <span>×</span>
            </button>
          ),
        )}
      </div>
    )
  }
  
  function ToggleRow({
    label,
    value,
    onChange,
  }) {
    return (
      <button
        type="button"
  
        className={
          value
            ? 'toggle-row enabled'
            : 'toggle-row'
        }
  
        onClick={() =>
          onChange(!value)
        }
      >
        <span>{label}</span>
  
        <strong>
          {value
            ? 'YES'
            : 'NO'}
        </strong>
      </button>
    )
  }
  
  function ColorPicker({
    label,
    color,
    onChange,
  }) {
    const safeColor =
      normalizeHex(
        color,
      ) ||
      '#000000'
  
    return (
      <div className="custom-color-row">
  
        <div className="custom-color-title">
          <span>
            {label}
          </span>
  
          <small>
            Any color
          </small>
        </div>
  
        <div className="custom-color-controls">
  
          <input
            className="color-wheel"
  
            type="color"
  
            value={
              safeColor
            }
  
            onChange={(
              event,
            ) =>
              onChange(
                event.target.value,
              )
            }
          />
  
          <input
            className="color-hex-input"
  
            value={
              safeColor.toUpperCase()
            }
  
            onChange={(
              event,
            ) => {
              const value =
                event.target.value
  
              if (
                /^#[0-9A-Fa-f]{6}$/.test(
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
  
  function ReviewBlock({
    label,
    value,
  }) {
    return (
      <div className="dna-review-block">
  
        <span>{label}</span>
  
        <strong>
          {value ||
            'Not specified'}
        </strong>
      </div>
    )
  }
  
  function normalizeAssessment(
    assessment,
  ) {
    return {
      overall:
        Number(
          assessment?.overall,
        ) || 5,
  
      strengths:
        safeArray(
          assessment?.strengths,
        ),
  
      needs_work:
        safeArray(
          assessment?.needs_work,
        ),
    }
  }
  
  function createFormFromDatabase(
    data,
  ) {
    const initial =
      createInitialForm()
  
    const height =
      cmToFeetAndInches(
        Number(
          data?.height_cm,
        ),
      )
  
    const weightLb =
      Number(
        data?.weight_kg,
      ) > 0
        ? roundOne(
            Number(
              data.weight_kg,
            ) *
              2.2046226218,
          )
        : ''
  
    const personalization =
      data?.personalization_data &&
      typeof data.personalization_data ===
        'object'
        ? data.personalization_data
        : {}
  
    return {
      ...initial,
      ...data,
  
      username:
        data?.username ||
        '',
  
      display_name:
        data?.display_name ||
        '',
  
      age_range:
        data?.age_range ||
        '',
  
      height_unit:
        'ft',
  
      height_feet:
        height
          ? String(
              height.feet,
            )
          : '',
  
      height_inches:
        height
          ? String(
              height.inches,
            )
          : '',
  
      height_cm_input:
        data?.height_cm !=
        null
          ? String(
              data.height_cm,
            )
          : '',
  
      weight_unit:
        'lb',
  
      weight_value:
        weightLb === ''
          ? ''
          : String(
              weightLb,
            ),
  
      dominant_hand:
        data?.dominant_hand ||
        '',
  
      basketball_experience:
        data
          ?.basketball_experience ||
        '',
  
      primary_position:
        isPresetPosition(
          data
            ?.primary_position,
        )
          ? data.primary_position
          : data
              ?.primary_position
            ? 'Other / Custom'
            : '',
  
      secondary_position:
        isPresetPosition(
          data
            ?.secondary_position,
        )
          ? data.secondary_position
          : data
              ?.secondary_position
            ? 'Other / Custom'
            : '',
  
      other_inputs: {
        primary_position:
          data?.primary_position &&
          !isPresetPosition(
            data.primary_position,
          )
            ? data.primary_position
            : '',
  
        secondary_position:
          data?.secondary_position &&
          !isPresetPosition(
            data.secondary_position,
          )
            ? data.secondary_position
            : '',
      },
  
      positions_to_train:
        safeArray(
          data
            ?.positions_to_train,
        ),
  
      playstyles:
        safeArray(
          data?.playstyles,
        ),
  
      shooting_assessment:
        normalizeAssessment(
          data
            ?.shooting_assessment,
        ),
  
      ball_handling_assessment:
        normalizeAssessment(
          data
            ?.ball_handling_assessment,
        ),
  
      finishing_assessment:
        normalizeAssessment(
          data
            ?.finishing_assessment,
        ),
  
      passing_assessment:
        normalizeAssessment(
          data
            ?.passing_assessment,
        ),
  
      defense_assessment:
        normalizeAssessment(
          data
            ?.defense_assessment,
        ),
  
      basketball_iq_assessment:
        normalizeAssessment(
          data
            ?.basketball_iq_assessment,
        ),
  
      goals:
        safeArray(
          data?.goals,
        ),
  
      priorities:
        safeArray(
          data?.priorities,
        ),
  
      game_situations_confusing:
        data
          ?.game_situations_confusing ||
        '',
  
      training_locations:
        safeArray(
          data
            ?.training_locations,
        ),
  
      basketball_equipment:
        safeArray(
          data
            ?.basketball_equipment,
        ),
  
      preferred_training_days:
        safeArray(
          data
            ?.preferred_training_days,
        ),
  
      strength_equipment:
        safeArray(
          data
            ?.strength_equipment,
        ),
  
      athletic_goals:
        safeArray(
          data
            ?.athletic_goals,
        ),
  
      athleticism_assessment: {
        ...createAthleticismAssessment(),
  
        ...(
          data
            ?.athleticism_assessment ||
          {}
        ),
      },
  
      diet_type:
        [
          'Vegetarian',
          'Vegan',
          'Pescatarian',
          'Omnivore',
        ].includes(
          data?.diet_type,
        )
          ? data.diet_type
          : data?.diet_type
            ? 'Other / Custom'
            : '',
  
      food_allergies:
        safeArray(
          data
            ?.food_allergies,
        ),
  
      food_restrictions:
        safeArray(
          data
            ?.food_restrictions,
        ),
  
      disliked_foods:
        safeArray(
          data
            ?.disliked_foods,
        ),
  
      preferred_foods:
        safeArray(
          data
            ?.preferred_foods,
        ),
  
      recovery_habits:
        safeArray(
          data
            ?.recovery_habits,
        ),
  
      motivation_preferences:
        safeArray(
          data
            ?.motivation_preferences,
        ),
  
      leaderboard_scopes:
        safeArray(
          data
            ?.leaderboard_scopes,
        ).length
          ? safeArray(
              data
                ?.leaderboard_scopes,
            )
          : ['Friends'],
  
      country:
        data?.country ||
        '',
  
      region:
        data?.region ||
        '',
  
      training_limitation_notes:
        data
          ?.training_limitation_notes ||
        '',
  
      nutrition_goal:
        data
          ?.nutrition_goal ||
        '',
  
      hydration_habits:
        data
          ?.hydration_habits ||
        '',
  
      sleep_range:
        data
          ?.sleep_range ||
        '',
  
      lifting_experience:
        data
          ?.lifting_experience ||
        '',
  
      theme_background:
        data
          ?.theme_background ||
        'midnight',
  
      theme_accent:
        data
          ?.theme_accent ||
        'lime',
  
      personalization_data:
        personalization,
  
      custom_details:
        personalization
          ?.custom_details &&
        typeof personalization
          .custom_details ===
          'object'
          ? personalization
              .custom_details
          : {},
  
      other_inputs: {
        primary_position:
          data?.primary_position &&
          !isPresetPosition(
            data.primary_position,
          )
            ? data.primary_position
            : '',
  
        secondary_position:
          data?.secondary_position &&
          !isPresetPosition(
            data.secondary_position,
          )
            ? data.secondary_position
            : '',
  
        diet_type:
          data?.diet_type &&
          ![
            'Vegetarian',
            'Vegan',
            'Pescatarian',
            'Omnivore',
          ].includes(
            data.diet_type,
          )
            ? data.diet_type
            : '',
      },
    }
  }
  
  function resolvedPrimaryPosition(
    form,
  ) {
    if (
      form.primary_position !==
      'Other / Custom'
    ) {
      return (
        form.primary_position ||
        ''
      )
    }
  
    return (
      form.other_inputs
        ?.primary_position ||
      ''
    ).trim()
  }
  
  function resolvedSecondaryPosition(
    form,
  ) {
    if (
      form.secondary_position !==
      'Other / Custom'
    ) {
      return (
        form.secondary_position ||
        ''
      )
    }
  
    return (
      form.other_inputs
        ?.secondary_position ||
      ''
    ).trim()
  }
  
  function resolvedDietType(
    form,
  ) {
    if (
      form.diet_type !==
      'Other / Custom'
    ) {
      return (
        form.diet_type ||
        ''
      )
    }
  
    return (
      form.other_inputs
        ?.diet_type ||
      ''
    ).trim()
  }
  
  function isPresetPosition(
    value,
  ) {
    return POSITIONS
      .filter(
        (item) =>
          item !==
          'Other / Custom',
      )
      .includes(value)
  }
  
  function calculateHeightCm(
    form,
  ) {
    if (
      form.height_unit ===
      'cm'
    ) {
      const cm =
        Number(
          form.height_cm_input,
        )
  
      if (
        !Number.isFinite(
          cm,
        ) ||
        cm <= 0
      ) {
        return null
      }
  
      return roundOne(cm)
    }
  
    const feet =
      Number(
        form.height_feet,
      )
  
    const inches =
      Number(
        form.height_inches ||
          0,
      )
  
    if (
      !Number.isFinite(
        feet,
      ) ||
      feet <= 0 ||
      !Number.isFinite(
        inches,
      )
    ) {
      return null
    }
  
    return roundOne(
      (
        feet * 12 +
        inches
      ) * 2.54,
    )
  }
  
  function calculateWeightKg(
    form,
  ) {
    if (
      form.weight_value ===
        '' ||
      form.weight_value ==
        null
    ) {
      return null
    }
  
    const value =
      Number(
        form.weight_value,
      )
  
    if (
      !Number.isFinite(
        value,
      ) ||
      value <= 0
    ) {
      return null
    }
  
    if (
      form.weight_unit ===
      'kg'
    ) {
      return roundOne(
        value,
      )
    }
  
    return roundOne(
      value /
        2.2046226218,
    )
  }
  
  function cmToFeetAndInches(
    cm,
  ) {
    if (
      !Number.isFinite(
        cm,
      ) ||
      cm <= 0
    ) {
      return null
    }
  
    const totalInches =
      cm / 2.54
  
    let feet =
      Math.floor(
        totalInches / 12,
      )
  
    let inches =
      Math.round(
        totalInches -
          feet * 12,
      )
  
    if (inches === 12) {
      feet += 1
      inches = 0
    }
  
    return {
      feet,
      inches,
    }
  }
  
  function formatHeight(
    form,
  ) {
    const cm =
      calculateHeightCm(
        form,
      )
  
    if (!cm) {
      return ''
    }
  
    const imperial =
      cmToFeetAndInches(
        cm,
      )
  
    if (!imperial) {
      return `${cm} cm`
    }
  
    return `${imperial.feet}'${imperial.inches}" • ${cm} cm`
  }
  
  function formatWeight(
    form,
  ) {
    const kg =
      calculateWeightKg(
        form,
      )
  
    if (!kg) {
      return ''
    }
  
    const lb =
      roundOne(
        kg *
          2.2046226218,
      )
  
    return `${lb} lb • ${kg} kg`
  }
  
  function buildThemeStyle(
    backgroundValue,
    accentValue,
  ) {
    const background =
      resolveThemeColor(
        backgroundValue,
        BACKGROUND_PRESETS,
        '#090b09',
      )
  
    const accent =
      resolveThemeColor(
        accentValue,
        ACCENT_PRESETS,
        '#c7ff45',
      )
  
    const lightBackground =
      getLuminance(
        background,
      ) > 0.55
  
    const text =
      lightBackground
        ? '#111511'
        : '#f4f7f3'
  
    const textSecondary =
      lightBackground
        ? 'rgba(17, 21, 17, 0.72)'
        : 'rgba(244, 247, 243, 0.72)'
  
    const textMuted =
      lightBackground
        ? 'rgba(17, 21, 17, 0.52)'
        : 'rgba(244, 247, 243, 0.48)'
  
    const surface =
      lightBackground
        ? mixHex(
            background,
            '#000000',
            0.055,
          )
        : mixHex(
            background,
            '#ffffff',
            0.045,
          )
  
    const surface2 =
      lightBackground
        ? mixHex(
            background,
            '#000000',
            0.095,
          )
        : mixHex(
            background,
            '#ffffff',
            0.085,
          )
  
    const inputBackground =
      lightBackground
        ? mixHex(
            background,
            '#000000',
            0.035,
          )
        : mixHex(
            background,
            '#000000',
            0.12,
          )
  
    return {
      '--bg':
        background,
  
      '--surface':
        surface,
  
      '--surface-2':
        surface2,
  
      '--input-bg':
        inputBackground,
  
      '--text':
        text,
  
      '--text-secondary':
        textSecondary,
  
      '--text-muted':
        textMuted,
  
      '--border':
        hexToRgba(
          text,
          0.12,
        ),
  
      '--border-strong':
        hexToRgba(
          text,
          0.22,
        ),
  
      '--accent':
        accent,
  
      '--accent-soft':
        hexToRgba(
          accent,
          0.12,
        ),
  
      '--accent-border':
        hexToRgba(
          accent,
          0.42,
        ),
  
      '--nav-bg':
        hexToRgba(
          background,
          0.94,
        ),
    }
  }
  
  function resolveThemeColor(
    value,
    presets,
    fallback,
  ) {
    if (
      presets[value]
    ) {
      return presets[value]
    }
  
    return (
      normalizeHex(
        value,
      ) ||
      fallback
    )
  }
  
  function normalizeHex(
    value,
  ) {
    if (
      typeof value !==
      'string'
    ) {
      return null
    }
  
    if (
      /^#[0-9A-Fa-f]{6}$/.test(
        value,
      )
    ) {
      return value
    }
  
    return null
  }
  
  function hexToRgb(
    hex,
  ) {
    const clean =
      normalizeHex(hex)
  
    if (!clean) {
      return {
        r: 0,
        g: 0,
        b: 0,
      }
    }
  
    return {
      r:
        parseInt(
          clean.slice(1, 3),
          16,
        ),
  
      g:
        parseInt(
          clean.slice(3, 5),
          16,
        ),
  
      b:
        parseInt(
          clean.slice(5, 7),
          16,
        ),
    }
  }
  
  function hexToRgba(
    hex,
    alpha,
  ) {
    const {
      r,
      g,
      b,
    } =
      hexToRgb(hex)
  
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
  
  function mixHex(
    colorA,
    colorB,
    amount,
  ) {
    const a =
      hexToRgb(colorA)
  
    const b =
      hexToRgb(colorB)
  
    const mixChannel =
      (first, second) =>
        Math.round(
          first +
            (
              second -
              first
            ) *
              amount,
        )
  
    const r =
      mixChannel(
        a.r,
        b.r,
      )
  
    const g =
      mixChannel(
        a.g,
        b.g,
      )
  
    const blue =
      mixChannel(
        a.b,
        b.b,
      )
  
    return `#${[
      r,
      g,
      blue,
    ]
      .map(
        (channel) =>
          channel
            .toString(16)
            .padStart(2, '0'),
      )
      .join('')}`
  }
  
  function getLuminance(
    hex,
  ) {
    const {
      r,
      g,
      b,
    } =
      hexToRgb(hex)
  
    const normalize =
      (channel) => {
        const value =
          channel / 255
  
        return value <=
          0.03928
          ? value / 12.92
          : Math.pow(
              (
                value +
                0.055
              ) /
                1.055,
              2.4,
            )
      }
  
    return (
      0.2126 *
        normalize(r) +
      0.7152 *
        normalize(g) +
      0.0722 *
        normalize(b)
    )
  }
  
  function prettyThemeValue(
    value,
  ) {
    if (
      normalizeHex(value)
    ) {
      return value.toUpperCase()
    }
  
    return pretty(value)
  }
  
  function commaList(
    value,
  ) {
    return value
      .split(',')
      .map(
        (item) =>
          item.trim(),
      )
      .filter(Boolean)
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
        values,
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
  
  function clamp(
    value,
    min,
    max,
  ) {
    return Math.min(
      Math.max(
        value,
        min,
      ),
      max,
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