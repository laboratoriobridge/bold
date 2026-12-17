import { ToggleButton, ToggleButtonGroup } from 'bold-ui'
import React from 'react'

function ToggleButtonText() {
  return (
    <ToggleButtonGroup label='Question?' inline defaultValue='yes'>
      <ToggleButton value='yes'>Yes</ToggleButton>
      <ToggleButton value='no'>No</ToggleButton>
    </ToggleButtonGroup>
  )
}

export default ToggleButtonText
