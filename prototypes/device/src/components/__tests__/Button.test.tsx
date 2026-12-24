import { render, screen, userEvent } from 'nitro-ui-testing-library'

import { Button } from '../Button'

test('calls onPress when tapped', async () => {
  const onPress = jest.fn()
  await render(<Button title="Save" onPress={onPress} />)

  await userEvent.tap(screen.getByText('Save'))
  expect(onPress).toHaveBeenCalledTimes(1)
})

test('ignores taps while disabled', async () => {
  const onPress = jest.fn()
  await render(<Button title="Save" onPress={onPress} disabled />)

  await userEvent.tap(screen.getByText('Save'))
  expect(onPress).not.toHaveBeenCalled()
})
