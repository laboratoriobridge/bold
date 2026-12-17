import { fireEvent, render } from '@testing-library/react'
import React from 'react'

import { ToggleButton } from './ToggleButton'
import { ToggleButtonGroup } from './ToggleButtonGroup'

const pressed = (el: Element) => el.getAttribute('aria-checked') ?? el.getAttribute('aria-pressed')

const arrow = (container: HTMLElement, key: 'ArrowRight' | 'ArrowLeft') =>
  fireEvent.keyDown(container.querySelector('[role="group"], [role="radiogroup"]'), { key })

it('should render correctly', () => {
  const { container } = render(
    <ToggleButtonGroup aria-label='Group' defaultValue='a'>
      <ToggleButton value='a'>A</ToggleButton>
      <ToggleButton value='b'>B</ToggleButton>
    </ToggleButtonGroup>
  )
  expect(container).toMatchSnapshot()
})

it('should pass skin and color down to buttons', () => {
  const { container } = render(
    <ToggleButtonGroup skin='ghost' color='danger' defaultValue='a'>
      <ToggleButton value='a'>A</ToggleButton>
    </ToggleButtonGroup>
  )
  expect(container).toMatchSnapshot()
})

it('should accept HTML div props', () => {
  const { container } = render(<ToggleButtonGroup id='test' />)
  expect(container.querySelector('[role="radiogroup"]').getAttribute('id')).toEqual('test')
})

describe('single selection', () => {
  it('should select one button at a time and call onChange with a single value', () => {
    const onChange = jest.fn()
    const { getAllByRole } = render(
      <ToggleButtonGroup onChange={onChange}>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a, b] = getAllByRole('radio')

    fireEvent.click(a)
    expect(onChange).toHaveBeenLastCalledWith('a')
    expect([pressed(a), pressed(b)]).toEqual(['true', 'false'])

    fireEvent.click(b)
    expect(onChange).toHaveBeenLastCalledWith('b')
    expect([pressed(a), pressed(b)]).toEqual(['false', 'true'])
  })

  it('should not clear the selection when clicking the selected button', () => {
    const onChange = jest.fn()
    const { getAllByRole } = render(
      <ToggleButtonGroup defaultValue='a' onChange={onChange}>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a] = getAllByRole('radio')

    fireEvent.click(a)
    expect(onChange).not.toHaveBeenCalled()
    expect(pressed(a)).toEqual('true')
  })

  it('should clear the selection with null when "clearable"', () => {
    const onChange = jest.fn()
    const { getAllByRole } = render(
      <ToggleButtonGroup clearable defaultValue='a' onChange={onChange}>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a] = getAllByRole('radio')

    fireEvent.click(a)
    expect(onChange).toHaveBeenCalledWith(null)
    expect(pressed(a)).toEqual('false')
  })

  it('should accept values that are not strings', () => {
    const onChange = jest.fn()
    const { getAllByRole } = render(
      <ToggleButtonGroup<boolean> onChange={onChange}>
        <ToggleButton value={true}>Yes</ToggleButton>
        <ToggleButton value={false}>No</ToggleButton>
      </ToggleButtonGroup>
    )
    const [yes, no] = getAllByRole('radio')

    fireEvent.click(no)
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect([pressed(yes), pressed(no)]).toEqual(['false', 'true'])
    expect(yes.getAttribute('value')).toEqual('true')
  })
})

describe('multiple selection', () => {
  it('should allow multiple selected buttons and call onChange with an array', () => {
    const onChange = jest.fn()
    const { getAllByRole } = render(
      <ToggleButtonGroup multiple onChange={onChange}>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a, b] = getAllByRole('button')

    fireEvent.click(a)
    fireEvent.click(b)
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b'])
    expect([pressed(a), pressed(b)]).toEqual(['true', 'true'])

    fireEvent.click(a)
    expect(onChange).toHaveBeenLastCalledWith(['b'])
    expect([pressed(a), pressed(b)]).toEqual(['false', 'true'])
  })
})

describe('controlled', () => {
  const renderGroup = (value: any, onChange = jest.fn()) => (
    <ToggleButtonGroup value={value} onChange={onChange}>
      <ToggleButton value='a'>A</ToggleButton>
      <ToggleButton value='b'>B</ToggleButton>
    </ToggleButtonGroup>
  )

  it('should follow the "value" prop', () => {
    const onChange = jest.fn()
    const { getAllByRole, rerender } = render(renderGroup('a', onChange))
    const [a, b] = getAllByRole('radio')

    fireEvent.click(b)
    expect(onChange).toHaveBeenCalledWith('b')
    expect([pressed(a), pressed(b)]).toEqual(['true', 'false'])

    rerender(renderGroup('b', onChange))
    expect([pressed(a), pressed(b)]).toEqual(['false', 'true'])
  })

  it.each([undefined, null, ''])('should render nothing selected for the empty value %p', (empty) => {
    const { getAllByRole } = render(renderGroup(empty))
    getAllByRole('radio').forEach((button) => expect(pressed(button)).toEqual('false'))
  })

  it.each([undefined, null, ''])('should clear the selection when the value goes back to %p (form reset)', (empty) => {
    const onChange = jest.fn()
    const { getAllByRole, rerender } = render(renderGroup(empty, onChange))
    const [a, b] = getAllByRole('radio')

    fireEvent.click(a)
    rerender(renderGroup('a', onChange))
    expect(pressed(a)).toEqual('true')

    rerender(renderGroup(empty, onChange))
    expect([pressed(a), pressed(b)]).toEqual(['false', 'false'])
  })

  it('should stay controlled when the value is undefined (does not fall back to the internal state)', () => {
    const { getAllByRole } = render(renderGroup(undefined))
    const [a] = getAllByRole('radio')

    fireEvent.click(a)
    expect(pressed(a)).toEqual('false')
  })

  it('should treat empty values of a multiple group as no selection', () => {
    const { getAllByRole } = render(
      <ToggleButtonGroup multiple value={undefined}>
        <ToggleButton value='a'>A</ToggleButton>
      </ToggleButtonGroup>
    )
    expect(pressed(getAllByRole('button')[0])).toEqual('false')
  })
})

describe('buttons inside the group', () => {
  it('should not call the onChange of the button, only the one of the group', () => {
    const onGroupChange = jest.fn()
    const onButtonChange = jest.fn()
    const { getByRole } = render(
      <ToggleButtonGroup onChange={onGroupChange}>
        <ToggleButton value='a' onChange={onButtonChange}>
          A
        </ToggleButton>
      </ToggleButtonGroup>
    )

    fireEvent.click(getByRole('radio'))
    expect(onGroupChange).toHaveBeenCalledWith('a')
    expect(onButtonChange).not.toHaveBeenCalled()
  })

  it('should not call the onChange of the group when onClick prevents the default', () => {
    const onChange = jest.fn()
    const { getByRole } = render(
      <ToggleButtonGroup onChange={onChange}>
        <ToggleButton value='a' onClick={(e) => e.preventDefault()}>
          A
        </ToggleButton>
      </ToggleButtonGroup>
    )

    fireEvent.click(getByRole('radio'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('should disable all buttons when the group is disabled', () => {
    const { getAllByRole } = render(
      <ToggleButtonGroup disabled>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    getAllByRole('radio').forEach((button) => expect(button.getAttribute('disabled')).not.toBeNull())
  })

  it('should keep a button disabled by the group even when it has disabled={false}', () => {
    const { getAllByRole } = render(
      <ToggleButtonGroup disabled>
        <ToggleButton value='a' disabled={false}>
          A
        </ToggleButton>
      </ToggleButtonGroup>
    )
    expect(getAllByRole('radio')[0].getAttribute('disabled')).not.toBeNull()
  })

  it('should disable a button by itself when the group is enabled', () => {
    const { getAllByRole } = render(
      <ToggleButtonGroup disabled={false}>
        <ToggleButton value='a' disabled>
          A
        </ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a, b] = getAllByRole('radio')
    expect(a.getAttribute('disabled')).not.toBeNull()
    expect(b.getAttribute('disabled')).toBeNull()
  })

  it('should pass the "name" to the native buttons', () => {
    const { getAllByRole, container } = render(
      <ToggleButtonGroup name='question'>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )

    getAllByRole('radio').forEach((button) => expect(button.getAttribute('name')).toEqual('question'))
    expect(container.querySelectorAll('button[name="question"]')).toHaveLength(2)
    expect(container.querySelector('[role="radiogroup"]').getAttribute('name')).toBeNull()
  })

  it('should always have type="button", even when the field spreads another type', () => {
    const { getByRole } = render(
      <ToggleButtonGroup>
        <ToggleButton value='a' {...({ type: 'checkbox' } as any)}>
          A
        </ToggleButton>
      </ToggleButtonGroup>
    )
    expect(getByRole('radio').getAttribute('type')).toEqual('button')
  })
})

describe('form control', () => {
  it('should render the label, the required marker and the error', () => {
    const { getByText, getByRole } = render(
      <ToggleButtonGroup label='Question' required error='Select an option'>
        <ToggleButton value='a'>A</ToggleButton>
      </ToggleButtonGroup>
    )

    expect(getByText('Question').textContent).toEqual('Question*')
    expect(getByRole('alert').textContent).toEqual('Select an option')
  })

  it('should label the group by the field label and flag the error', () => {
    const { getByRole, getByText } = render(
      <ToggleButtonGroup label='Question' error='Select an option'>
        <ToggleButton value='a'>A</ToggleButton>
      </ToggleButtonGroup>
    )
    const group = getByRole('radiogroup')

    expect(group.getAttribute('aria-labelledby')).toEqual(getByText('Question').id)
    expect(group.getAttribute('aria-invalid')).toEqual('true')
    expect(group.getAttribute('aria-errormessage')).toEqual(getByRole('alert').id)
  })

  it('should not pass label and error to the group element', () => {
    const { getByRole } = render(
      <ToggleButtonGroup label='Question' error='Select an option'>
        <ToggleButton value='a'>A</ToggleButton>
      </ToggleButtonGroup>
    )

    expect(getByRole('radiogroup').getAttribute('label')).toBeNull()
    expect(getByRole('radiogroup').getAttribute('error')).toBeNull()
  })
})

describe('focus events', () => {
  it('should call onFocus and onBlur only when entering and leaving the group', () => {
    const onFocus = jest.fn()
    const onBlur = jest.fn()
    const { getAllByRole, getByText, container } = render(
      <div>
        <ToggleButtonGroup onFocus={onFocus} onBlur={onBlur}>
          <ToggleButton value='a'>A</ToggleButton>
          <ToggleButton value='b'>B</ToggleButton>
        </ToggleButtonGroup>
        <button>Outside</button>
      </div>
    )
    const [a, b] = getAllByRole('radio')
    const outside = getByText('Outside')

    a.focus()
    expect(onFocus).toHaveBeenCalledTimes(1)

    arrow(container, 'ArrowRight')
    expect(document.activeElement).toBe(b)
    expect(onBlur).not.toHaveBeenCalled()
    expect(onFocus).toHaveBeenCalledTimes(1)

    outside.focus()
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})

describe('tab order', () => {
  const tabIndexes = (container: HTMLElement) =>
    Array.from(container.querySelectorAll('button')).map((button) => button.getAttribute('tabindex'))

  const createGroup = (opts: {
    groupDisabled?: boolean
    aDisabled?: boolean
    bDisabled?: boolean
    extra?: boolean
  }) => (
    <ToggleButtonGroup disabled={opts.groupDisabled}>
      <ToggleButton value='a' disabled={opts.aDisabled}>
        A
      </ToggleButton>
      <ToggleButton value='b' disabled={opts.bDisabled}>
        B
      </ToggleButton>
      <ToggleButton value='c'>C</ToggleButton>
      {opts.extra && <ToggleButton value='d'>D</ToggleButton>}
    </ToggleButtonGroup>
  )

  it('should have a roving tabindex that skips disabled buttons', () => {
    const { container, getAllByRole } = render(
      <ToggleButtonGroup>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b' disabled>
          B
        </ToggleButton>
        <ToggleButton value='c'>C</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a, b, c] = getAllByRole('radio')

    expect(tabIndexes(container)).toEqual(['0', '-1', '-1'])

    a.focus()
    arrow(container, 'ArrowRight')
    expect(document.activeElement).toBe(c)
    expect(tabIndexes(container)).toEqual(['-1', '-1', '0'])

    arrow(container, 'ArrowRight')
    expect(document.activeElement).toBe(a)

    arrow(container, 'ArrowLeft')
    expect(document.activeElement).toBe(c)
    expect(b.getAttribute('tabindex')).toEqual('-1')
  })

  it('should keep the group tabindex when the selection changes', () => {
    const { container, getAllByRole } = render(
      <ToggleButtonGroup>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [, b] = getAllByRole('radio')

    b.focus()
    fireEvent.click(b)
    expect(tabIndexes(container)).toEqual(['-1', '0'])
  })

  it('should keep a single tab stop when a disabled button gets enabled', () => {
    const { container, rerender } = render(createGroup({ bDisabled: true }))
    expect(tabIndexes(container)).toEqual(['0', '-1', '-1'])

    rerender(createGroup({ bDisabled: false }))
    expect(tabIndexes(container)).toEqual(['0', '-1', '-1'])
  })

  it('should keep a single tab stop when the disabled group gets enabled', () => {
    const { container, rerender } = render(createGroup({ groupDisabled: true }))
    expect(tabIndexes(container)).toEqual(['-1', '-1', '-1'])

    rerender(createGroup({ groupDisabled: false }))
    expect(tabIndexes(container)).toEqual(['0', '-1', '-1'])
  })

  it('should move the tab stop when the button that has it gets disabled', () => {
    const { container, rerender } = render(createGroup({}))
    expect(tabIndexes(container)).toEqual(['0', '-1', '-1'])

    rerender(createGroup({ aDisabled: true }))
    expect(tabIndexes(container)).toEqual(['-1', '0', '-1'])
  })

  it('should keep the tab stop on the focused button when others change', () => {
    const { container, rerender, getAllByRole } = render(createGroup({}))
    getAllByRole('radio')[2].focus()
    expect(tabIndexes(container)).toEqual(['-1', '-1', '0'])

    rerender(createGroup({ aDisabled: true }))
    expect(tabIndexes(container)).toEqual(['-1', '-1', '0'])
  })

  it('should remove buttons rendered after the mount from the tab order', () => {
    const { container, rerender } = render(createGroup({}))

    rerender(createGroup({ extra: true }))
    expect(tabIndexes(container)).toEqual(['0', '-1', '-1', '-1'])
  })

  it('should update the tab order when a button is disabled without re-rendering the group', async () => {
    const { container } = render(createGroup({}))
    const [a] = Array.from(container.querySelectorAll('button'))

    a.setAttribute('disabled', '')
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(tabIndexes(container)).toEqual(['-1', '0', '-1'])
  })
})

describe('semantics', () => {
  it('should be a radio group of radios in single selection', () => {
    const { getByRole, getAllByRole, queryByRole } = render(
      <ToggleButtonGroup defaultValue='a'>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a, b] = getAllByRole('radio')

    expect(getByRole('radiogroup')).not.toBeNull()
    expect(queryByRole('group')).toBeNull()
    expect([a.getAttribute('aria-checked'), b.getAttribute('aria-checked')]).toEqual(['true', 'false'])
    expect(a.getAttribute('aria-pressed')).toBeNull()

    fireEvent.click(b)
    expect([a.getAttribute('aria-checked'), b.getAttribute('aria-checked')]).toEqual(['false', 'true'])
  })

  it('should be a group of toggle buttons in multiple selection', () => {
    const { getByRole, getAllByRole, queryByRole } = render(
      <ToggleButtonGroup multiple defaultValue={['a']}>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a, b] = getAllByRole('button')

    expect(getByRole('group')).not.toBeNull()
    expect(queryByRole('radiogroup')).toBeNull()
    expect([a.getAttribute('aria-pressed'), b.getAttribute('aria-pressed')]).toEqual(['true', 'false'])
    expect(a.getAttribute('aria-checked')).toBeNull()
    expect(a.getAttribute('role')).toBeNull()
  })

  it('should keep the buttons in the tab order of the group in single selection', () => {
    const { container } = render(
      <ToggleButtonGroup>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
      </ToggleButtonGroup>
    )
    const tabIndexes = Array.from(container.querySelectorAll('button')).map((button) => button.getAttribute('tabindex'))
    expect(tabIndexes).toEqual(['0', '-1'])
  })
})

describe('order of the values', () => {
  it('should return the values in the order of the buttons, not in the order of the clicks', () => {
    const onChange = jest.fn()
    const { getAllByRole } = render(
      <ToggleButtonGroup multiple onChange={onChange}>
        <ToggleButton value='a'>A</ToggleButton>
        <ToggleButton value='b'>B</ToggleButton>
        <ToggleButton value='c'>C</ToggleButton>
      </ToggleButtonGroup>
    )
    const [a, b, c] = getAllByRole('button')

    fireEvent.click(c)
    fireEvent.click(a)
    expect(onChange).toHaveBeenLastCalledWith(['a', 'c'])

    fireEvent.click(b)
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b', 'c'])
  })

  it('should follow the order of the buttons when they are reordered', () => {
    const onChange = jest.fn()
    const renderGroup = (values: string[]) => (
      <ToggleButtonGroup multiple onChange={onChange} defaultValue={['b']}>
        {values.map((v) => (
          <ToggleButton key={v} value={v}>
            {v}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    )
    const { getByText, rerender } = render(renderGroup(['a', 'b']))

    rerender(renderGroup(['b', 'a']))
    fireEvent.click(getByText('a'))
    expect(onChange).toHaveBeenLastCalledWith(['b', 'a'])
  })

  it('should sort values that are objects', () => {
    const [x, y] = [{ id: 1 }, { id: 2 }]
    const onChange = jest.fn()
    const { getAllByRole } = render(
      <ToggleButtonGroup<{ id: number }> multiple onChange={onChange}>
        <ToggleButton value={x}>X</ToggleButton>
        <ToggleButton value={y}>Y</ToggleButton>
      </ToggleButtonGroup>
    )
    const [bx, by] = getAllByRole('button')

    fireEvent.click(by)
    fireEvent.click(bx)
    expect(onChange).toHaveBeenLastCalledWith([x, y])
  })
})
