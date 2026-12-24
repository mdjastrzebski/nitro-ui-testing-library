import { Appearance } from 'nitro-ui-renderer'

import { act } from './settle'

const unsupported = (name: string) => async () => {
  throw new Error(`device.${name}() needs a simulated device, and this test runs on a real one.`)
}

export const device = {
  setColorScheme: (scheme: 'light' | 'dark') => act(() => Appearance.setColorScheme(scheme)),
  setKeyboardInset: unsupported('setKeyboardInset'),
  setSafeAreaInsets: unsupported('setSafeAreaInsets'),
  setSize: unsupported('setSize'),
}
