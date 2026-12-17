import { ToggleButton, ToggleButtonGroup, VFlow } from 'bold-ui'
import React from 'react'

function ToggleButtonSkins() {
  return (
    <VFlow>
      <ToggleButtonGroup skin='outline' defaultValue='week' aria-label='Outline'>
        <ToggleButton value='day'>Day</ToggleButton>
        <ToggleButton value='week'>Week</ToggleButton>
        <ToggleButton value='month' disabled>
          Month
        </ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup skin='ghost' defaultValue='grid' aria-label='Ghost'>
        <ToggleButton value='list'>List</ToggleButton>
        <ToggleButton value='grid'>Grid</ToggleButton>
        <ToggleButton value='map' disabled>
          Map
        </ToggleButton>
      </ToggleButtonGroup>
    </VFlow>
  )
}

export default ToggleButtonSkins
