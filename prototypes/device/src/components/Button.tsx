import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'
import { useEffect, useMemo, useRef } from 'react'

type ButtonProps = {
  title: string
  onPress: () => void
  disabled?: boolean
}

/** A tappable label. Disabled buttons ignore taps. */
export function Button({ title, onPress, disabled = false }: ButtonProps) {
  // Keep one recognizer across renders, calling the latest `onPress`.
  const onPressRef = useRef(onPress)
  useEffect(() => {
    onPressRef.current = onPress
  })
  const tap = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => onPressRef.current()
    return recognizer
  }, [])

  return (
    <View
      gestureRecognizers={[tap]}
      isUserInteractionEnabled={!disabled}
      style={{ cornerRadius: 8, background: disabled ? 0xccccccff : 0x0a84ffff }}
      layout={{ paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' }}
    >
      <Text color="white">{title}</Text>
    </View>
  )
}
