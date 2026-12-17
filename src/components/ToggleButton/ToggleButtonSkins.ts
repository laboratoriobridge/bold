import { Interpolation } from 'emotion'

import { focusBoxShadow, hexToRGB, TextColor, Theme } from '../../styles'

export type ToggleButtonSkin = 'outline' | 'ghost'
export type ToggleButtonColor = 'primary' | 'danger' | 'success'

interface ColorTokens {
  main: string
  surface: string
  surfaceHover: string
  focusColor: TextColor
}

const getColorTokens = (theme: Theme, color: ToggleButtonColor): ColorTokens => {
  const { pallete } = theme

  switch (color) {
    case 'danger':
      return {
        main: pallete.status.danger.main,
        surface: pallete.status.danger.c90,
        surfaceHover: pallete.status.danger.c80,
        focusColor: 'danger',
      }
    case 'success':
      return {
        main: pallete.status.success.main,
        surface: pallete.status.success.c90,
        surfaceHover: pallete.status.success.c80,
        focusColor: 'success',
      }
    default:
      return {
        main: pallete.primary.main,
        surface: pallete.primary.c90,
        surfaceHover: pallete.primary.c80,
        focusColor: 'primary',
      }
  }
}

export const createBaseStyles = (theme: Theme, color: ToggleButtonColor) => {
  const tokens = getColorTokens(theme, color)

  return {
    button: {
      ...theme.typography.variant('main'),
      fontSize: theme.typography.sizes.button,
      lineHeight: '1.5rem',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
      height: '2rem',
      minWidth: '2rem',
      padding: '0 calc(0.5rem - 1px)',
      border: '1px solid transparent',
      borderRadius: theme.radius.button,
      backgroundColor: 'transparent',
      color: theme.pallete.gray.c20,
      cursor: 'pointer',
      userSelect: 'none',
      outline: 'none',
      transition: 'all .2s',
      '&:focus': {
        boxShadow: focusBoxShadow(theme, tokens.focusColor),
      },
      '&:disabled': {
        color: theme.pallete.gray.c80,
        cursor: 'not-allowed',
      },
    } as Interpolation,
    icon: {
      '&:not(:last-child)': {
        marginRight: '0.25rem',
      },
    } as Interpolation,
    text: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      '&::before': {
        content: 'attr(data-text)',
        fontWeight: 'bold',
        height: 0,
        visibility: 'hidden',
        overflow: 'hidden',
        pointerEvents: 'none',
        userSelect: 'none',
      },
    } as Interpolation,
  }
}

const selectedSelector = '&[aria-pressed="true"], &[aria-checked="true"]'

export const createSkinStyles = (theme: Theme, skin: ToggleButtonSkin, color: ToggleButtonColor) => {
  const tokens = getColorTokens(theme, color)
  const pressedShadow = theme.shadows.inner['10']
  const focusShadow = focusBoxShadow(theme, tokens.focusColor)

  const hoverSurface = hexToRGB(theme.pallete.gray.c20, 0.1)

  const selected = {
    color: tokens.main,
    backgroundColor: tokens.surface,
    fontWeight: 'bold',
    '&:not(:disabled):hover': {
      backgroundColor: tokens.surfaceHover,
    },
    '&:not(:disabled):active': {
      backgroundColor: tokens.surface,
      boxShadow: pressedShadow,
    },
    '&:not(:disabled):active:focus': {
      boxShadow: `${pressedShadow}, ${focusShadow}`,
    },
    '&:disabled': {
      color: tokens.surfaceHover,
    },
  }

  const common = {
    '&:not(:disabled):hover': {
      backgroundColor: hoverSurface,
    },
    '&:not(:disabled):active': {
      backgroundColor: theme.pallete.gray.c90,
      boxShadow: pressedShadow,
    },
    '&:not(:disabled):active:focus': {
      boxShadow: `${pressedShadow}, ${focusShadow}`,
    },
  }

  if (skin === 'ghost') {
    return {
      button: {
        fontWeight: 'normal',
        backgroundColor: theme.pallete.surface.main,
        ...common,
        [selectedSelector]: selected,
      } as Interpolation,
    }
  }

  return {
    button: {
      fontWeight: 'bold',
      backgroundColor: theme.pallete.surface.main,
      borderColor: theme.pallete.gray.c40,
      ...common,
      '&:disabled': {
        borderColor: theme.pallete.gray.c80,
      },
      [selectedSelector]: {
        ...selected,
        borderColor: tokens.main,
        borderBottomWidth: '2px',
        '&:disabled': {
          ...selected['&:disabled'],
          borderColor: tokens.surfaceHover,
        },
      },
    } as Interpolation,
  }
}
