import React from 'react'

import { ToggleButtonColor, ToggleButtonSkin } from './ToggleButtonSkins'

export interface ToggleButtonGroupContextValue {
  name?: string
  skin?: ToggleButtonSkin
  color?: ToggleButtonColor
  disabled?: boolean
  multiple: boolean
  isSelected(value: unknown): boolean
  toggle(value: unknown): void
  register(element: Element, value: unknown): () => void
}

export const ToggleButtonGroupContext = React.createContext<ToggleButtonGroupContextValue | null>(null)
