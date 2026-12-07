import React, { CSSProperties, useCallback, useEffect, useMemo, useState } from 'react'

import { useFormControl, UseFormControlProps } from '../../hooks/useFormControl'
import { useRovingTabIndex } from '../../hooks/useRovingTabIndex'
import { ExternalStyles, useStyles } from '../../styles'
import { Omit } from '../../util'
import { FormControl } from '../FormControl'

import { ToggleButtonGroupContext, ToggleButtonGroupContextValue } from './ToggleButtonGroupContext'
import { ToggleButtonColor, ToggleButtonSkin } from './ToggleButtonSkins'

interface ToggleButtonGroupBaseProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'style' | 'onChange' | 'defaultValue'>,
    UseFormControlProps {
  /**
   * Name that identifies the native buttons of the group (e.g. to focus the field when there is an error).
   * It is not submitted with the form, since the buttons are never submitted.
   */
  name?: string

  /**
   * Visual style of all buttons of the group.
   */
  skin?: ToggleButtonSkin

  /**
   * Color of the selected state of all buttons of the group.
   */
  color?: ToggleButtonColor

  /**
   * Disables all buttons of the group. A button can't be enabled while its group is disabled.
   */
  disabled?: boolean
  style?: ExternalStyles
}

export interface ToggleButtonGroupSingleProps<T> extends ToggleButtonGroupBaseProps {
  /**
   * Whether more than one button can be selected at the same time.
   * When `false`, `value` and `onChange` use a single value (or `null` when nothing is selected).
   */
  multiple?: false

  /**
   * Selected value (controlled). Values are compared by reference, so objects must be the same
   * instances used in the buttons.
   */
  value?: T | null

  /**
   * Initially selected value (uncontrolled).
   */
  defaultValue?: T | null

  /**
   * Whether clicking the selected button clears the selection.
   */
  clearable?: boolean
  onChange?(value: T | null): void
}

export interface ToggleButtonGroupMultipleProps<T> extends ToggleButtonGroupBaseProps {
  /**
   * Whether more than one button can be selected at the same time.
   * When `true`, `value` and `onChange` use a list of values.
   */
  multiple: true

  /**
   * Selected values (controlled). Values are compared by reference, so objects must be the same
   * instances used in the buttons.
   */
  value?: T[]

  /**
   * Initially selected values (uncontrolled).
   */
  defaultValue?: T[]
  onChange?(value: T[]): void
}

export type ToggleButtonGroupProps<T = string> = ToggleButtonGroupSingleProps<T> | ToggleButtonGroupMultipleProps<T>

type InternalProps<T> = ToggleButtonGroupBaseProps & {
  multiple?: boolean
  clearable?: boolean
  value?: T | T[] | null
  defaultValue?: T | T[] | null
  onChange?(value: T | T[] | null): void
}

function toArray<T>(value: T | T[] | null | undefined | ''): T[] {
  if (Array.isArray(value)) {
    return value
  }
  return value === null || value === undefined || value === '' ? [] : [value as T]
}

export function ToggleButtonGroup<T = string>(props: ToggleButtonGroupProps<T>) {
  const {
    multiple,
    clearable,
    value,
    defaultValue,
    onChange,
    name,
    skin,
    color,
    disabled,
    style,
    label,
    error,
    required,
    inline,
    onFocus,
    onBlur,
    ...rest
  } = props as InternalProps<T>
  const { classes, css } = useStyles(createStyles)

  const isControlled = 'value' in props
  const [innerValue, setInnerValue] = useState<T[]>(() => toArray(defaultValue))
  const currentValue = isControlled ? toArray(value) : innerValue

  const toggle = useCallback(
    (buttonValue: T) => {
      const isSelected = currentValue.includes(buttonValue)

      if (!multiple && isSelected && !clearable) {
        return
      }

      let next: T[]
      if (multiple) {
        next = isSelected ? currentValue.filter((v) => v !== buttonValue) : [...currentValue, buttonValue]
      } else {
        next = isSelected ? [] : [buttonValue]
      }

      if (!isControlled) {
        setInnerValue(next)
      }
      onChange?.(multiple ? next : next[0] ?? null)
    },
    [currentValue, multiple, clearable, onChange, isControlled]
  )

  const context = useMemo<ToggleButtonGroupContextValue>(
    () => ({
      name,
      skin,
      color,
      disabled,
      isSelected: (buttonValue) => currentValue.includes(buttonValue as T),
      toggle,
    }),
    [name, skin, color, disabled, currentValue, toggle]
  )

  const getItems = useCallback(
    (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>('button[aria-pressed]:not(:disabled)')),
    []
  )

  const rootRef = useRovingTabIndex({
    getItems,
    nextKeys: ['ArrowRight'],
    prevKeys: ['ArrowLeft'],
    wrapAround: true,
  })

  const syncTabIndex = useCallback(() => {
    const root: HTMLElement | undefined = rootRef.current
    if (!root) {
      return
    }

    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button[aria-pressed]'))
    const enabled = buttons.filter((button) => !button.disabled)
    const active = enabled.find((button) => button.getAttribute('tabindex') === '0') ?? enabled[0]

    buttons.forEach((button) => button.setAttribute('tabindex', button === active ? '0' : '-1'))
  }, [rootRef])

  useEffect(() => syncTabIndex())

  useEffect(() => {
    const root: HTMLElement | undefined = rootRef.current
    if (!root || typeof MutationObserver === 'undefined') {
      return
    }

    const observer = new MutationObserver(syncTabIndex)
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] })
    return () => observer.disconnect()
  }, [rootRef, syncTabIndex])

  const { getFormControlProps, getInputProps } = useFormControl({ label, error, required, inline })

  const isInside = (e: React.FocusEvent<HTMLDivElement>) => e.currentTarget.contains(e.relatedTarget as Node)
  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => !isInside(e) && onFocus?.(e)
  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => !isInside(e) && onBlur?.(e)

  return (
    <ToggleButtonGroupContext.Provider value={context}>
      <FormControl {...getFormControlProps()}>
        <div
          ref={rootRef}
          role='group'
          className={css(classes.root, style)}
          {...getInputProps()}
          {...rest}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      </FormControl>
    </ToggleButtonGroupContext.Provider>
  )
}

const createStyles = () => ({
  root: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  } as CSSProperties,
})
