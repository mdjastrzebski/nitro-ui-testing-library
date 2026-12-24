import { render, screen, userEvent } from 'nitro-ui-testing-library'

import { SignInForm } from '../SignInForm'

test('signs in with the entered credentials', async () => {
  const onSubmit = jest.fn(() => Promise.resolve())
  await render(<SignInForm onSubmit={onSubmit} />)

  await userEvent.type(screen.getByPlaceholderText('Email'), 'Ada@Example.com')
  await userEvent.type(screen.getByPlaceholderText('Password'), 'analytical')
  await userEvent.tap(screen.getByText('Sign in'))

  expect(await screen.findByText('Welcome, ada@example.com')).toBeInTheViewTree()
  expect(onSubmit).toHaveBeenCalledWith({ email: 'ada@example.com', password: 'analytical' })
})

test('lowercases the email as it is typed', async () => {
  await render(<SignInForm onSubmit={() => Promise.resolve()} />)

  await userEvent.type(screen.getByPlaceholderText('Email'), 'ADA@')
  expect(screen.getByPlaceholderText('Email')).toHaveDisplayValue('ada@')
})

test('checks the fields before submitting', async () => {
  const onSubmit = jest.fn(() => Promise.resolve())
  await render(<SignInForm onSubmit={onSubmit} />)

  await userEvent.type(screen.getByPlaceholderText('Email'), 'ada@example.com')
  await userEvent.type(screen.getByPlaceholderText('Password'), 'short')
  await userEvent.tap(screen.getByText('Sign in'))

  expect(screen.getByText('Password must be at least 8 characters')).toBeInTheViewTree()
  expect(onSubmit).not.toHaveBeenCalled()
})

test('shows the error when signing in fails', async () => {
  await render(<SignInForm onSubmit={() => Promise.reject(new Error('Wrong password'))} />)

  await userEvent.type(screen.getByPlaceholderText('Email'), 'ada@example.com')
  await userEvent.type(screen.getByPlaceholderText('Password'), 'analytical')
  await userEvent.tap(screen.getByText('Sign in'))

  expect(await screen.findByText('Wrong password')).toBeInTheViewTree()
  expect(screen.getByText('Sign in')).toBeInTheViewTree()
})

test('disables the button while signing in', async () => {
  let finish = () => {}
  const onSubmit = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)))
  await render(<SignInForm onSubmit={onSubmit} />)

  await userEvent.type(screen.getByPlaceholderText('Email'), 'ada@example.com')
  await userEvent.type(screen.getByPlaceholderText('Password'), 'analytical')
  await userEvent.tap(screen.getByText('Sign in'))
  expect(await screen.findByText('Signing in…')).toBeInTheViewTree()

  await userEvent.tap(screen.getByText('Signing in…'))
  expect(onSubmit).toHaveBeenCalledTimes(1)

  finish()
  expect(await screen.findByText('Welcome, ada@example.com')).toBeInTheViewTree()
})
