import React, { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react'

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

const buttonSelector = 'button[aria-pressed], button[aria-checked]'
const enabledButtonSelector = 'button[aria-pressed]:not(:disabled), button[aria-checked]:not(:disabled)'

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

  const getItems = useCallback(
    (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>(enabledButtonSelector)),
    []
  )

  const rootRef = useRovingTabIndex({
    getItems,
    nextKeys: ['ArrowRight'],
    prevKeys: ['ArrowLeft'],
    wrapAround: true,
  })

  const buttons = useRef(new Map<Element, unknown>())

  const register = useCallback((element: Element, buttonValue: unknown) => {
    buttons.current.set(element, buttonValue)
    return () => {
      buttons.current.delete(element)
    }
  }, [])

  const sortByButtonOrder = useCallback(
    (values: T[]): T[] => {
      const root: HTMLElement | undefined = rootRef.current
      if (!root) {
        return values
      }

      const order = Array.from(root.querySelectorAll('button'))
        .filter((button) => buttons.current.has(button))
        .map((button) => buttons.current.get(button))
      const rank = (v: T) => (order.includes(v) ? order.indexOf(v) : order.length)

      return [...values].sort((a, b) => rank(a) - rank(b))
    },
    [rootRef]
  )

  const toggle = useCallback(
    (buttonValue: T) => {
      const isSelected = currentValue.includes(buttonValue)

      if (!multiple && isSelected && !clearable) {
        return
      }

      let next: T[]
      if (multiple) {
        next = sortByButtonOrder(
          isSelected ? currentValue.filter((v) => v !== buttonValue) : [...currentValue, buttonValue]
        )
      } else {
        next = isSelected ? [] : [buttonValue]
      }

      if (!isControlled) {
        setInnerValue(next)
      }
      onChange?.(multiple ? next : next[0] ?? null)
    },
    [currentValue, multiple, clearable, onChange, isControlled, sortByButtonOrder]
  )

  const context = useMemo<ToggleButtonGroupContextValue>(
    () => ({
      name,
      skin,
      color,
      disabled,
      multiple: !!multiple,
      isSelected: (buttonValue) => currentValue.includes(buttonValue as T),
      toggle,
      register,
    }),
    [name, skin, color, disabled, multiple, currentValue, toggle, register]
  )

  const syncTabIndex = useCallback(() => {
    const root: HTMLElement | undefined = rootRef.current
    if (!root) {
      return
    }

    const items = Array.from(root.querySelectorAll<HTMLButtonElement>(buttonSelector))
    const enabled = items.filter((button) => !button.disabled)
    const active = enabled.find((button) => button.getAttribute('tabindex') === '0') ?? enabled[0]

    items.forEach((button) => button.setAttribute('tabindex', button === active ? '0' : '-1'))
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
          role={multiple ? 'group' : 'radiogroup'}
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
