import React, { useContext, useState } from 'react'

import { ExternalStyles, useStyles } from '../../styles'
import { Omit } from '../../util'
import { Icon, IconImage } from '../Icon'
import { Tooltip } from '../Tooltip'

import { ToggleButtonGroupContext } from './ToggleButtonGroupContext'
import { createBaseStyles, createSkinStyles, ToggleButtonColor, ToggleButtonSkin } from './ToggleButtonSkins'

interface ToggleButtonBaseProps<T>
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'style' | 'onChange' | 'value' | 'color' | 'children'> {
  value?: T

  selected?: boolean

  defaultSelected?: boolean

  onChange?(selected: boolean): void

  skin?: ToggleButtonSkin

  color?: ToggleButtonColor

  tooltip?: string

  style?: ExternalStyles
}

export interface ToggleButtonTextProps<T = string> extends ToggleButtonBaseProps<T> {
  children: React.ReactNode
  icon?: IconImage

  selectedIcon?: IconImage
}

export interface ToggleButtonIconProps<T = string> extends ToggleButtonBaseProps<T> {
  icon: IconImage

  selectedIcon?: IconImage
  children?: undefined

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

  const isControlled = 'selected' in props
  const [innerSelected, setInnerSelected] = useState(!!defaultSelected)
  const selected = isGrouped ? group.isSelected(value) : isControlled ? !!selectedProp : innerSelected

  const skin = skinProp ?? group?.skin ?? 'outline'
  const color = colorProp ?? group?.color ?? 'blue'
  const disabled = disabledProp ?? group?.disabled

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
      aria-pressed={selected}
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

  const describedByTooltip = tooltipText !== props['aria-label']

  return tooltipText ? (
    <Tooltip text={tooltipText} describe={describedByTooltip}>
      {button}
    </Tooltip>
  ) : (
    button
  )
}
