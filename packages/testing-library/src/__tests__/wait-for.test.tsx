import { Text, View } from 'nitro-ui-renderer'
import { useEffect, useState } from 'react'

import { render, screen, waitFor } from '..'

/** Shows "Loaded" after `delay` ms, like a screen waiting on a request. */
function Loader({ delay }: { delay: number }) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setLoaded(true), delay)
    return () => clearTimeout(id)
  }, [delay])
  return <View>{loaded ? <Text>Loaded</Text> : <Text>Loading</Text>}</View>
}

describe('with real timers', () => {
  test('findBy waits for an element to appear', async () => {
    await render(<Loader delay={20} />)
    expect(screen.queryByText('Loaded')).not.toBeInTheViewTree()
    expect((await screen.findByText('Loaded')).type).toBe('Text')
    expect(screen.queryByText('Loading')).not.toBeInTheViewTree()
  })

  test('findAllBy waits for elements to appear', async () => {
    await render(<Loader delay={20} />)
    expect(await screen.findAllByText('Loaded')).toHaveLength(1)
  })

  test('findBy rejects with the rendered tree on timeout', async () => {
    await render(<Loader delay={10_000} />)
    await expect(screen.findByText('Loaded', {}, { timeout: 100 })).rejects.toThrow(
      'Unable to find an element with text: Loaded\n\n<View>\n  <Text>\n    Loading\n  </Text>\n</View>',
    )
  })

  test('waitFor retries until the expectation passes', async () => {
    await render(<Loader delay={20} />)
    const text = await waitFor(() => screen.getByText('Loaded'))
    expect(text.type).toBe('Text')
  })

  test('waitFor accepts async expectations', async () => {
    let attempts = 0
    const result = await waitFor(async () => {
      attempts++
      if (attempts < 3) throw new Error('not yet')
      return 'done'
    })
    expect(result).toBe('done')
  })

  test('waitFor retries when a proxy provides `then` through a get trap', async () => {
    let attempts = 0
    const createLazyPromise = () => {
      attempts++
      const promise = attempts < 3 ? Promise.reject(new Error('not yet')) : Promise.resolve('done')
      const then = promise.then.bind(promise)
      return new Proxy({} as Promise<string>, {
        get: (_target, prop) => (prop === 'then' ? then : undefined),
      })
    }

    await expect(waitFor(createLazyPromise)).resolves.toBe('done')
    expect(attempts).toBe(3)
  })

  test('waitFor rejects with the last error on timeout', async () => {
    await expect(
      waitFor(
        () => {
          throw new Error('still failing')
        },
        { timeout: 100 },
      ),
    ).rejects.toThrow('still failing')
  })

  test('waitFor supports onTimeout', async () => {
    await expect(
      waitFor(
        () => {
          throw new Error('nope')
        },
        { timeout: 50, onTimeout: (error) => new Error(`custom: ${error.message}`) },
      ),
    ).rejects.toThrow('custom: nope')
  })
})

describe('with fake timers', () => {
  beforeEach(() => {
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  test('findBy advances fake timers until the element appears', async () => {
    await render(<Loader delay={500} />)
    expect((await screen.findByText('Loaded')).type).toBe('Text')
  })

  test('findBy times out in fake time, not real time', async () => {
    await render(<Loader delay={120_000} />)
    // A real-time wait would exceed the runners' 5 second test timeout. (Fake
    // timers also fake the clocks, so elapsed time can't be measured here.)
    await expect(screen.findByText('Loaded', {}, { timeout: 60_000 })).rejects.toThrow(
      'Unable to find an element with text: Loaded',
    )
  })

  test('waitFor advances fake timers', async () => {
    let fired = false
    setTimeout(() => {
      fired = true
    }, 300)
    await waitFor(() => {
      if (!fired) throw new Error('timer has not fired')
    })
    expect(fired).toBe(true)
  })
})
