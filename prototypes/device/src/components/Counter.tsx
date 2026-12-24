import { Text, View } from 'nitro-ui-renderer'
import { useState } from 'react'

import { Button } from './Button'

/** Counts taps on its button. */
export function Counter() {
  const [count, setCount] = useState(0)

  return (
    <View layout={{ gap: 12 }}>
      <Text fontSize={28}>{`Count: ${count}`}</Text>
      <Button title="Increment" onPress={() => setCount((value) => value + 1)} />
    </View>
  )
}
