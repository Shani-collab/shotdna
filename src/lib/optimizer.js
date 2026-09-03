export function optimizePlayerDNA(
    profile,
  ) {
    const ratings = {
      shooting:
        getOverall(
          profile
            ?.shooting_assessment,
        ),
  
      handling:
        getOverall(
          profile
            ?.ball_handling_assessment,
        ),
  
      finishing:
        getOverall(
          profile
            ?.finishing_assessment,
        ),
  
      passing:
        getOverall(
          profile
            ?.passing_assessment,
        ),
  
      defense:
        getOverall(
          profile
            ?.defense_assessment,
        ),
  
      iq:
        getOverall(
          profile
            ?.basketball_iq_assessment,
        ),
    }
  
    const position =
      String(
        profile
          ?.primary_position ||
          '',
      )
        .trim()
        .toLowerCase()
  
    const archetype =
      chooseArchetype(
        position,
        ratings,
      )
  
    const strengths =
      collectStrengths(
        profile,
      )
  
    const weaknesses =
      collectWeaknesses(
        profile,
      )
  
    const priorities =
      safeArray(
        profile?.priorities,
      )
  
    const goals =
      safeArray(
        profile?.goals,
      )
  
    const positionsToTrain =
      safeArray(
        profile
          ?.positions_to_train,
      )
  
    const playstyles =
      safeArray(
        profile?.playstyles,
      )
  
    const focus =
      chooseFocus({
        position:
          profile
            ?.primary_position,
  
        priorities,
  
        goals,
  
        ratings,
  
        weaknesses,
  
        positionsToTrain,
      })
  
    const recommendedEmphasis =
      buildRecommendedEmphasis({
        position,
        ratings,
        priorities,
        weaknesses,
      })
  
    return {
      archetype,
      focus,
      strengths,
      weaknesses,
      recommendedEmphasis,
  
      snapshot: {
        primary_position:
          profile
            ?.primary_position ||
          null,
  
        secondary_position:
          profile
            ?.secondary_position ||
          null,
  
        positions_to_train:
          positionsToTrain,
  
        playstyles,
  
        goals,
  
        priorities,
  
        ratings,
  
        training_environment: {
          locations:
            safeArray(
              profile
                ?.training_locations,
            ),
  
          equipment:
            safeArray(
              profile
                ?.basketball_equipment,
            ),
  
          has_hoop:
            Boolean(
              profile?.has_hoop,
            ),
  
          has_wall:
            Boolean(
              profile?.has_wall,
            ),
  
          has_partner:
            Boolean(
              profile?.has_partner,
            ),
        },
  
        schedule: {
          training_days_per_week:
            Number(
              profile
                ?.training_days_per_week ||
                0,
            ),
  
          session_duration:
            Number(
              profile
                ?.session_duration ||
                0,
            ),
  
          team_practices_per_week:
            Number(
              profile
                ?.team_practices_per_week ||
                0,
            ),
  
          games_per_week:
            Number(
              profile
                ?.games_per_week ||
                0,
            ),
        },
  
        athletic: {
          gym_access:
            Boolean(
              profile
                ?.gym_access,
            ),
  
          lifting_experience:
            profile
              ?.lifting_experience ||
            null,
  
          goals:
            safeArray(
              profile
                ?.athletic_goals,
            ),
  
          equipment:
            safeArray(
              profile
                ?.strength_equipment,
            ),
        },
  
        recovery: {
          sleep_range:
            profile
              ?.sleep_range ||
            null,
  
          soreness_level:
            Number(
              profile
                ?.soreness_level ||
                0,
            ),
  
          has_training_limitation:
            Boolean(
              profile
                ?.has_training_limitation,
            ),
        },
      },
    }
  }
  
  function chooseArchetype(
    position,
    ratings,
  ) {
    /*
      CENTER
    */
  
    if (
      position.includes(
        'center',
      )
    ) {
      if (
        ratings.shooting >= 8 &&
        ratings.finishing >= 7 &&
        ratings.defense >= 7
      ) {
        return 'Two-Way Stretch Big'
      }
  
      if (
        ratings.shooting >= 7 &&
        ratings.finishing >= 6
      ) {
        return 'Stretch Big'
      }
  
      if (
        ratings.defense >= 8 &&
        ratings.finishing >= 7
      ) {
        return 'Interior Two-Way Big'
      }
  
      if (
        ratings.defense >= 7 &&
        ratings.passing >= 6
      ) {
        return 'Defensive Playmaking Big'
      }
  
      if (
        ratings.defense >= 7
      ) {
        return 'Interior Anchor'
      }
  
      if (
        ratings.finishing >= 7
      ) {
        return 'Interior Finisher'
      }
  
      if (
        ratings.passing >= 6
      ) {
        return 'Playmaking Big'
      }
  
      return 'Developing Big'
    }
  
    /*
      POWER FORWARD
    */
  
    if (
      position.includes(
        'power forward',
      )
    ) {
      if (
        ratings.shooting >= 7 &&
        ratings.defense >= 7
      ) {
        return 'Two-Way Stretch Forward'
      }
  
      if (
        ratings.shooting >= 7
      ) {
        return 'Stretch Forward'
      }
  
      if (
        ratings.defense >= 7
      ) {
        return 'Two-Way Forward'
      }
  
      if (
        ratings.finishing >= 7
      ) {
        return 'Interior Forward'
      }
  
      return 'Versatile Forward'
    }
  
    /*
      SMALL FORWARD
    */
  
    if (
      position.includes(
        'small forward',
      )
    ) {
      if (
        ratings.shooting >= 7 &&
        ratings.defense >= 7
      ) {
        return 'Two-Way Wing'
      }
  
      if (
        ratings.handling >= 7 &&
        ratings.passing >= 6
      ) {
        return 'Point Wing'
      }
  
      if (
        ratings.shooting >= 7
      ) {
        return 'Scoring Wing'
      }
  
      if (
        ratings.defense >= 7
      ) {
        return 'Defensive Wing'
      }
  
      if (
        ratings.finishing >= 7
      ) {
        return 'Slashing Wing'
      }
  
      return 'Versatile Wing'
    }
  
    /*
      SHOOTING GUARD
    */
  
    if (
      position.includes(
        'shooting guard',
      )
    ) {
      if (
        ratings.shooting >= 8 &&
        ratings.handling >= 7 &&
        ratings.passing >= 6
      ) {
        return 'Three-Level Creator'
      }
  
      if (
        ratings.shooting >= 7 &&
        ratings.handling >= 7
      ) {
        return 'Shot-Creating Guard'
      }
  
      if (
        ratings.shooting >= 7 &&
        ratings.defense >= 7
      ) {
        return 'Two-Way Shooting Guard'
      }
  
      if (
        ratings.shooting >= 7
      ) {
        return 'Perimeter Scorer'
      }
  
      if (
        ratings.defense >= 7
      ) {
        return 'Two-Way Guard'
      }
  
      if (
        ratings.finishing >= 7
      ) {
        return 'Slashing Guard'
      }
  
      return 'Combo Guard'
    }
  
    /*
      POINT GUARD
    */
  
    if (
      position.includes(
        'point guard',
      )
    ) {
      if (
        ratings.passing >= 8 &&
        ratings.handling >= 7 &&
        ratings.iq >= 7
      ) {
        return 'Floor General'
      }
  
      if (
        ratings.handling >= 7 &&
        ratings.shooting >= 7
      ) {
        return 'Shot-Creating Point Guard'
      }
  
      if (
        ratings.passing >= 7 &&
        ratings.handling >= 6
      ) {
        return 'Playmaking Guard'
      }
  
      if (
        ratings.defense >= 7 &&
        ratings.passing >= 6
      ) {
        return 'Two-Way Point Guard'
      }
  
      if (
        ratings.finishing >= 7
      ) {
        return 'Rim Pressure Guard'
      }
  
      return 'Lead Guard'
    }
  
    /*
      POSITIONLESS
    */
  
    if (
      position.includes(
        'positionless',
      )
    ) {
      const eliteAreas =
        Object.values(
          ratings,
        ).filter(
          (rating) =>
            rating >= 7,
        ).length
  
      if (
        eliteAreas >= 4
      ) {
        return 'Complete Two-Way Player'
      }
  
      if (
        ratings.handling >= 7 &&
        ratings.passing >= 7
      ) {
        return 'Positionless Creator'
      }
  
      if (
        ratings.shooting >= 7
      ) {
        return 'Positionless Scorer'
      }
  
      return 'Versatile Positionless Player'
    }
  
    /*
      CUSTOM / UNKNOWN POSITION
    */
  
    if (
      ratings.shooting >= 7 &&
      ratings.defense >= 7
    ) {
      return 'Two-Way Scorer'
    }
  
    if (
      ratings.passing >= 7 &&
      ratings.handling >= 7
    ) {
      return 'Playmaking Creator'
    }
  
    if (
      ratings.shooting >= 7
    ) {
      return 'Perimeter Scorer'
    }
  
    if (
      ratings.defense >= 7
    ) {
      return 'Defensive Specialist'
    }
  
    if (
      ratings.finishing >= 7
    ) {
      return 'Rim Pressure Finisher'
    }
  
    return 'Complete Basketball Development'
  }
  
  function chooseFocus({
    position,
    priorities,
    goals,
    ratings,
    weaknesses,
    positionsToTrain,
  }) {
    const cleanPosition =
      position ||
      positionsToTrain[0] ||
      'Basketball'
  
    if (
      priorities.length > 0
    ) {
      return `${cleanPosition} Development • ${priorities
        .slice(0, 3)
        .join(' • ')}`
    }
  
    if (
      weaknesses.length > 0
    ) {
      return `${cleanPosition} Development • ${weaknesses
        .slice(0, 3)
        .join(' • ')}`
    }
  
    if (
      goals.length > 0
    ) {
      return `${cleanPosition} Development • ${goals
        .slice(0, 2)
        .join(' • ')}`
    }
  
    const lowestArea =
      Object.entries(
        ratings,
      )
        .sort(
          (
            [, ratingA],
            [, ratingB],
          ) =>
            ratingA -
            ratingB,
        )[0]
  
    if (lowestArea) {
      return `${cleanPosition} Development • Improve ${pretty(
        lowestArea[0],
      )}`
    }
  
    return `${cleanPosition} Development`
  }
  
  function buildRecommendedEmphasis({
    position,
    ratings,
    priorities,
    weaknesses,
  }) {
    const emphasis = []
  
    priorities
      .slice(0, 3)
      .forEach(
        (priority) => {
          emphasis.push(
            priority,
          )
        },
      )
  
    if (
      position.includes(
        'center',
      )
    ) {
      emphasis.push(
        'Interior finishing',
        'Rebounding',
        'Rim protection',
        'Screening',
        'Interior footwork',
      )
  
      if (
        ratings.shooting >= 6
      ) {
        emphasis.push(
          'Pick-and-pop shooting',
        )
      }
  
      if (
        ratings.passing >= 6
      ) {
        emphasis.push(
          'High-post passing',
        )
      }
    }
  
    if (
      position.includes(
        'power forward',
      )
    ) {
      emphasis.push(
        'Rebounding',
        'Finishing',
        'Defensive versatility',
        'Screening',
      )
    }
  
    if (
      position.includes(
        'small forward',
      )
    ) {
      emphasis.push(
        'Wing scoring',
        'Perimeter defense',
        'Transition play',
      )
    }
  
    if (
      position.includes(
        'shooting guard',
      )
    ) {
      emphasis.push(
        'Shot creation',
        'Off-ball scoring',
        'Perimeter shooting',
      )
    }
  
    if (
      position.includes(
        'point guard',
      )
    ) {
      emphasis.push(
        'Ball control',
        'Passing reads',
        'Pick-and-roll creation',
        'Decision-making',
      )
    }
  
    weaknesses
      .slice(0, 5)
      .forEach(
        (weakness) => {
          emphasis.push(
            weakness,
          )
        },
      )
  
    return unique(
      emphasis,
    ).slice(0, 8)
  }
  
  function collectStrengths(
    profile,
  ) {
    return unique(
      getAssessments(
        profile,
      ).flatMap(
        (assessment) =>
          safeArray(
            assessment
              ?.strengths,
          ),
      ),
    )
  }
  
  function collectWeaknesses(
    profile,
  ) {
    return unique(
      getAssessments(
        profile,
      ).flatMap(
        (assessment) =>
          safeArray(
            assessment
              ?.needs_work,
          ),
      ),
    )
  }
  
  function getAssessments(
    profile,
  ) {
    return [
      profile
        ?.shooting_assessment,
  
      profile
        ?.ball_handling_assessment,
  
      profile
        ?.finishing_assessment,
  
      profile
        ?.passing_assessment,
  
      profile
        ?.defense_assessment,
  
      profile
        ?.basketball_iq_assessment,
    ]
  }
  
  function getOverall(
    assessment,
  ) {
    const rating =
      Number(
        assessment
          ?.overall,
      )
  
    return Number.isFinite(
      rating,
    )
      ? rating
      : 5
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