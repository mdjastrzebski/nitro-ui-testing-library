import { Keyboard, Text, TextInput, View } from 'nitro-ui-renderer'
import { useState } from 'react'

import { Button } from './Button'

type SignInFormProps = {
  /** Resolves once signed in, or rejects with a message to show. */
  onSubmit: (credentials: { email: string; password: string }) => Promise<void>
}

/** An email and password form that hides the keyboard when submitted. */
export function SignInForm({ onSubmit }: SignInFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'signed-in'>('idle')
  const [error, setError] = useState<string>()

  async function submit() {
    if (!email.includes('@')) return setError('Enter a valid email')
    if (password.length < 8) return setError('Password must be at least 8 characters')

    setError(undefined)
    setStatus('submitting')
    await Keyboard.dismiss()
    try {
      await onSubmit({ email, password })
      setStatus('signed-in')
    } catch (submitError) {
      setStatus('idle')
      setError(submitError instanceof Error ? submitError.message : 'Sign-in failed')
    }
  }

  if (status === 'signed-in') return <Text>{`Welcome, ${email}`}</Text>

  return (
    <View layout={{ gap: 12 }}>
      <TextInput
        placeholder="Email"
        // Emails are case-insensitive, so keep them lowercase as the user types.
        onBeforeTextChange={({ proposedText }) => proposedText.toLowerCase()}
        onTextChanged={({ text }) => setEmail(text)}
      />
      <TextInput placeholder="Password" onTextChanged={({ text }) => setPassword(text)} />
      {error ? <Text color="red">{error}</Text> : null}
      <Button
        title={status === 'submitting' ? 'Signing in…' : 'Sign in'}
        disabled={status === 'submitting'}
        onPress={submit}
      />
    </View>
  )
}
