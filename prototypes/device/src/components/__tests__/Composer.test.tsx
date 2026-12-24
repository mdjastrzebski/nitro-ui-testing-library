import { Keyboard } from 'nitro-ui-renderer'
import { device, render, screen, userEvent } from 'nitro-ui-testing-library'

import { Composer } from '../Composer'

function getBar() {
  return screen.getByPlaceholderText('Message').parent!
}

test('sits above the home indicator', async () => {
  await render(<Composer onSend={() => {}} />)
  expect(getBar()).toHaveLayout({ paddingBottom: 34 })
})

test('moves above the keyboard', async () => {
  await render(<Composer onSend={() => {}} />)

  await userEvent.type(screen.getByPlaceholderText('Message'), 'Hello')
  await device.setKeyboardInset(336)

  expect(getBar()).toHaveLayout({ paddingBottom: 34 + 336 })
  expect(screen.getByText('Keyboard shown')).toBeInTheViewTree()
})

test('drops back down when the keyboard is dismissed', async () => {
  await render(<Composer onSend={() => Keyboard.dismiss()} />)
  await device.setKeyboardInset(336)

  await userEvent.tap(screen.getByText('Send'))

  expect(getBar()).toHaveLayout({ paddingBottom: 34 })
  expect(screen.queryByText('Keyboard shown')).not.toBeInTheViewTree()
})

test('uses the safe area of the device it starts on', async () => {
  await render(<Composer onSend={() => {}} />, { device: { safeAreaInsets: { bottom: 21 } } })
  expect(getBar()).toHaveLayout({ paddingBottom: 21 })
})
