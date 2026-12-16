import { HFlow, ToggleButton } from 'bold-ui'
import React from 'react'

function ToggleButtonColors() {
  return (
    <HFlow>
      <ToggleButton color='primary' defaultSelected>
        Blue
      </ToggleButton>
      <ToggleButton color='danger' defaultSelected>
        Red
      </ToggleButton>
      <ToggleButton color='success' defaultSelected>
        Green
      </ToggleButton>
    </HFlow>
  )
}

export default ToggleButtonColors
