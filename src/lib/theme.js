export const BACKGROUND_PRESETS = {
    midnight: '#090b09',
    graphite: '#141414',
    navy: '#071323',
    forest: '#07170f',
    purple: '#140b20',
    'court-dark': '#1c0f08',
  }
  
  export const ACCENT_PRESETS = {
    lime: '#c7ff45',
    blue: '#4d9fff',
    cyan: '#35d8ff',
    purple: '#a970ff',
    orange: '#ff8a3d',
    red: '#ff5d64',
  }
  
  export function isHexColor(value) {
    return (
      typeof value === 'string' &&
      /^#[0-9A-Fa-f]{6}$/.test(value)
    )
  }
  
  export function resolveThemeColor(
    value,
    presets,
    fallback,
  ) {
    if (
      value &&
      presets[value]
    ) {
      return presets[value]
    }
  
    if (
      isHexColor(value)
    ) {
      return value
    }
  
    return fallback
  }
  
  export function resolveHoverColor(
    hoverValue,
    accentColor,
  ) {
    if (
      !hoverValue ||
      hoverValue === 'accent'
    ) {
      return accentColor
    }
  
    return resolveThemeColor(
      hoverValue,
      ACCENT_PRESETS,
      accentColor,
    )
  }
  
  export function buildThemeStyle(
    backgroundValue = 'midnight',
    accentValue = 'lime',
    hoverValue = 'accent',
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
  
    const buttonHover =
      resolveHoverColor(
        hoverValue,
        accent,
      )
  
    const lightBackground =
      getLuminance(
        background,
      ) > 0.55
  
    const lightHover =
      getLuminance(
        buttonHover,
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
  
      '--button-hover':
        buttonHover,
  
      '--button-hover-soft':
        hexToRgba(
          buttonHover,
          0.16,
        ),
  
      '--button-hover-border':
        hexToRgba(
          buttonHover,
          0.62,
        ),
  
      '--button-hover-text':
        lightHover
          ? '#101310'
          : '#ffffff',
    }
  }
  
  export function applyTheme(
    backgroundValue,
    accentValue,
    hoverValue = 'accent',
  ) {
    const variables =
      buildThemeStyle(
        backgroundValue,
        accentValue,
        hoverValue,
      )
  
    Object.entries(
      variables,
    ).forEach(
      ([key, value]) => {
        document
          .documentElement
          .style
          .setProperty(
            key,
            value,
          )
      },
    )
  }
  
  function hexToRgb(hex) {
    const value =
      isHexColor(hex)
        ? hex
        : '#000000'
  
    return {
      r:
        parseInt(
          value.slice(1, 3),
          16,
        ),
  
      g:
        parseInt(
          value.slice(3, 5),
          16,
        ),
  
      b:
        parseInt(
          value.slice(5, 7),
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
      (
        first,
        second,
      ) =>
        Math.round(
          first +
            (
              second -
              first
            ) *
              amount,
        )
  
    const channels = [
      mixChannel(
        a.r,
        b.r,
      ),
  
      mixChannel(
        a.g,
        b.g,
      ),
  
      mixChannel(
        a.b,
        b.b,
      ),
    ]
  
    return `#${channels
      .map(
        (channel) =>
          channel
            .toString(16)
            .padStart(2, '0'),
      )
      .join('')}`
  }
  
  function getLuminance(hex) {
    const {
      r,
      g,
      b,
    } =
      hexToRgb(hex)
  
    const convert =
      (channel) => {
        const value =
          channel / 255
  
        return value <=
          0.03928
          ? value /
              12.92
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
        convert(r) +
      0.7152 *
        convert(g) +
      0.0722 *
        convert(b)
    )
  }