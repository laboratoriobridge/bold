import React, { useContext, useEffect, useRef, useState } from 'react'

import { ExternalStyles, useStyles } from '../../styles'
import { Omit } from '../../util'
import { Icon, IconImage } from '../Icon'
import { Tooltip } from '../Tooltip'

import { ToggleButtonGroupContext } from './ToggleButtonGroupContext'
import { createBaseStyles, createSkinStyles, ToggleButtonColor, ToggleButtonSkin } from './ToggleButtonSkins'

interface ToggleButtonBaseProps<T>
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'style' | 'onChange' | 'value' | 'color' | 'children'> {
  /**
   * Identifies the button inside a `ToggleButtonGroup`. Required in a group: without it, the button keeps
   * its own state and the group ignores it.
   */
  value?: T

  /**
   * Whether the button is selected (controlled).
   */
  selected?: boolean

  /**
   * Whether the button is initially selected (uncontrolled).
   */
  defaultSelected?: boolean

  /**
   * Called when the user toggles the button. Not called for buttons controlled by a `ToggleButtonGroup`
   * (use the group's `onChange` instead).
   */
  onChange?(selected: boolean): void

  /**
   * Visual style. Use the same skin for every button of an action group.
   * Inherited from the `ToggleButtonGroup` when not provided.
   */
  skin?: ToggleButtonSkin

  /**
   * Color of the selected state. Use only one color per action group.
   * Inherited from the `ToggleButtonGroup` when not provided.
   */
  color?: ToggleButtonColor

  /**
   * Tooltip text. Defaults to `aria-label` on icon-only buttons.
   */
  tooltip?: string

  style?: ExternalStyles
}

export interface ToggleButtonTextProps<T = string> extends ToggleButtonBaseProps<T> {
  /**
   * The label must be the same in every state.
   */
  children: React.ReactNode
  icon?: IconImage

  /**
   * Icon used when the button is selected. Falls back to `icon`.
   */
  selectedIcon?: IconImage
}

export interface ToggleButtonIconProps<T = string> extends ToggleButtonBaseProps<T> {
  icon: IconImage

  /**
   * Icon used when the button is selected. Falls back to `icon`. Prefer filled icons.
   */
  selectedIcon?: IconImage
  children?: undefined

  /**
   * Icon-only buttons must have a descriptive label (e.g. "Bold", not "B").
   */
  'aria-label': string
}

export type ToggleButtonProps<T = string> = ToggleButtonTextProps<T> | ToggleButtonIconProps<T>

export function ToggleButton<T = string>(props: ToggleButtonProps<T>) {
  const {
    value,
    selected: selectedProp,
    defaultSelected,
    onChange,
    onClick,
    skin: skinProp,
    color: colorProp,
    tooltip,
    icon,
    selectedIcon,
    disabled: disabledProp,
    style,
    children,
    ...rest
  } = props

  const group = useContext(ToggleButtonGroupContext)
  const isGrouped = !!group && value !== undefined

  const isRadio = isGrouped && !group.multiple

  const buttonRef = useRef<HTMLButtonElement>(null)
  const register = group?.register
  useEffect(() => {
    if (isGrouped && buttonRef.current) {
      return register(buttonRef.current, value)
    }
  }, [isGrouped, register, value])

  const isControlled = 'selected' in props
  const [innerSelected, setInnerSelected] = useState(!!defaultSelected)
  const selected = isGrouped ? group.isSelected(value) : isControlled ? !!selectedProp : innerSelected

  const skin = skinProp ?? group?.skin ?? 'outline'
  const color = colorProp ?? group?.color ?? 'primary'
  const disabled = disabledProp || group?.disabled

  const { theme, css } = useStyles()
  const baseStyles = createBaseStyles(theme, color)
  const skinStyles = createSkinStyles(theme, skin, color)

  const iconOnly = !!icon && (children === undefined || children === null)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)

    if (e.defaultPrevented) {
      return
    }

    if (isGrouped) {
      group.toggle(value)
    } else {
      if (!isControlled) {
        setInnerSelected(!selected)
      }
      onChange?.(!selected)
    }
  }

  const classes = css(baseStyles.button, skinStyles.button, style)
  const currentIcon = selected && selectedIcon ? selectedIcon : icon

  const button = (
    <button
      ref={buttonRef}
      role={isRadio ? 'radio' : undefined}
      aria-pressed={isRadio ? undefined : selected}
      aria-checked={isRadio ? selected : undefined}
      name={group?.name}
      value={value != null ? String(value) : undefined}
      {...rest}
      type='button'
      disabled={disabled}
      className={classes}
      onClick={handleClick}
    >
      {currentIcon && <Icon icon={currentIcon} style={baseStyles.icon} />}
      {typeof children === 'string' ? (
        <span className={css(baseStyles.text)} data-text={children}>
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  )

  const tooltipText = tooltip ?? (iconOnly ? props['aria-label'] : undefined)

  return tooltipText ? <Tooltip text={tooltipText}>{button}</Tooltip> : button
}
