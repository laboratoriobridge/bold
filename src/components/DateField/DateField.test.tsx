import { fireEvent, render } from '@testing-library/react'
import React from 'react'

import * as DateFieldModule from './DateField'
import { DateField, disableByRange } from './DateField'

describe('DateField', () => {
  it('should render correctly', () => {
    const { container } = render(
      <DateField onChange={jest.fn()} calendarProps={{ visibleDate: new Date('2018-10-01') }} />
    )
    expect(container).toMatchSnapshot()
  })
  it('should render correctly when opened', () => {
    const { container } = render(
      <DateField onChange={jest.fn()} calendarProps={{ visibleDate: new Date('2018-10-01') }} />
    )
    fireEvent.focus(container.querySelector('input'))
    expect(container).toMatchSnapshot()
  })
  it('should render correctly when disabled', () => {
    const { container } = render(
      <DateField onChange={jest.fn()} calendarProps={{ visibleDate: new Date('2018-10-01') }} disabled />
    )
    expect(container).toMatchSnapshot()
  })
  ;['', null, false, undefined].forEach((value: any) => {
    it(`should gracefully treat "${value}" as value`, () => {
      const { container } = render(<DateField value={value} />)
      fireEvent.focus(container.querySelector('input'))
    })
  })
  it('should open the Calendar visibleDate as the current value', () => {
    const { container, queryByText, rerender } = render(<DateField value={new Date('2015-10-10')} />)
    fireEvent.focus(container.querySelector('input'))
    expect(queryByText('Oct')).not.toBeNull()
    expect(queryByText('2015')).not.toBeNull()

    rerender(<DateField value={new Date('2020-01-01')} />)
    expect(queryByText('Oct')).toBeNull()
    expect(queryByText('2015')).toBeNull()
    expect(queryByText('Jan')).not.toBeNull()
    expect(queryByText('2020')).not.toBeNull()
  })
  it('opens an empty field at the starting month without selecting a day or resetting navigation', () => {
    const props = { initialVisibleDate: new Date(2014, 0, 12), onChange: jest.fn() }
    const { container, getByTitle, getByText, rerender } = render(<DateField {...props} />)
    const input = container.querySelector('input')
    fireEvent.focus(input)
    expect(getByText('Jan')).toBeTruthy()
    expect(getByText('2014')).toBeTruthy()
    expect(input.value).toBe('')
    expect(props.onChange).not.toHaveBeenCalled()

    fireEvent.click(getByTitle('Next month'))
    const sameDate = { ...props, initialVisibleDate: new Date(2014, 0, 12) }
    rerender(<DateField {...sameDate} />)
    expect(getByText('Feb')).toBeTruthy()
  })

  it('prefers the selected month and restores the starting month when cleared', () => {
    const props = { initialVisibleDate: new Date(2014, 0, 12), onChange: jest.fn() }
    const { container, getByText, rerender } = render(<DateField {...props} value={new Date(2019, 7, 10)} />)
    fireEvent.focus(container.querySelector('input'))
    expect(getByText('Aug')).toBeTruthy()
    expect(getByText('2019')).toBeTruthy()

    rerender(<DateField {...props} />)
    expect(getByText('Jan')).toBeTruthy()
    expect(getByText('2014')).toBeTruthy()
  })

  it('should set the disabled modifier when using minDate and maxDate props', () => {
    const spy = jest.spyOn(DateFieldModule, 'disableByRange')
    const { container } = render(
      <DateField
        calendarProps={{ visibleDate: new Date('2018-10-01') }}
        minDate={new Date('2018-10-01')}
        maxDate={new Date('2018-10-15')}
      />
    )
    fireEvent.focus(container.querySelector('input'))
    expect(spy).toHaveBeenCalledWith(new Date('2018-10-01'), new Date('2018-10-15'))

    // TODO: better assert for disabled dates
    expect(container.querySelector('[data-date="2018-10-14"] span').className).toEqual(
      container.querySelector('[data-date="2018-10-15"] span').className
    )
    expect(container.querySelector('[data-date="2018-10-15"] span').className).not.toEqual(
      container.querySelector('[data-date="2018-10-16"] span').className
    )
  })
  it('should open calendar when clicked on input', () => {
    const { container } = render(<DateField value={new Date('2018-10-10')} />)
    fireEvent.focus(container.querySelector('input'))
    expect(container.querySelector('[data-date="2018-10-10"]')).not.toBeNull()
    fireEvent.click(container.querySelector('[data-date="2018-10-10"] span'))
    expect(container.querySelector('[data-date="2018-10-10"]')).toBeNull()
    fireEvent.click(container.querySelector('input'))
    expect(container.querySelector('[data-date="2018-10-10"]')).not.toBeNull()
  })
})

describe('disableByRange', () => {
  it('should return a predicate that disables date by range', () => {
    const isDisabled = disableByRange(new Date('2018-10-10'), new Date('2018-10-15'))
    expect(isDisabled(new Date('2018-10-13'))).toBeFalsy()
    expect(isDisabled(new Date('2018-10-10'))).toBeFalsy()
    expect(isDisabled(new Date('2018-10-09'))).toBeTruthy()
    expect(isDisabled(new Date('2018-10-15'))).toBeFalsy()
    expect(isDisabled(new Date('2018-10-16'))).toBeTruthy()
  })
  it('should return a predicate that disables date by minDate', () => {
    const isDisabled = disableByRange(new Date('2018-10-10'), null)
    expect(isDisabled(new Date('2200-10-13'))).toBeFalsy()
    expect(isDisabled(new Date('2018-10-10'))).toBeFalsy()
    expect(isDisabled(new Date('2018-10-09'))).toBeTruthy()
    expect(isDisabled(new Date('1970-10-09'))).toBeTruthy()
  })
  it('should return a predicate that disables date by maxDate', () => {
    const isDisabled = disableByRange(null, new Date('2018-10-15'))
    expect(isDisabled(new Date('2200-10-13'))).toBeTruthy()
    expect(isDisabled(new Date('2018-10-16'))).toBeTruthy()
    expect(isDisabled(new Date('2018-10-09'))).toBeFalsy()
    expect(isDisabled(new Date('1970-10-09'))).toBeFalsy()
  })
  it('should disconsider time when comparing maxDate and minDate', () => {
    const isDisabled = disableByRange(new Date('2018-10-01T20:59:00'), new Date('2018-10-01T20:59:30'))
    expect(isDisabled(new Date('2018-10-01T12:00:00'))).toBeFalsy()
    expect(isDisabled(new Date('2018-10-01T23:00:00'))).toBeFalsy()
  })
})
