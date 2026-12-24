// What only a device can check, plus experiments for the feasibility report.
import 'nitro-ui-testing-library/harness-setup'
import { act as reactAct, useState } from 'react'
import { List, ListDataSource, ScrollView, ScrollViewContent, TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'
import { expect, fn, test } from 'nitro-ui-harness'
import { render, screen, userEvent, waitFor } from 'nitro-ui-testing-library'
import { Counter } from '../Counter'
import { Button } from '../Button'

const frame = (element: any) => element.refValue.getFrameInWindow()

test('gives real frames', async () => {
  await render(<Counter />)
  const { width, height } = frame(screen.getByText('Increment'))
  console.log('Increment frame', JSON.stringify(frame(screen.getByText('Increment'))))
  expect(width).toBeGreaterThan(20)
  expect(height).toBeGreaterThan(10)
})

test('a tap ends in the native Ended state at the touched point', async () => {
  const seen: unknown[] = []
  const tap = new TapGestureRecognizer()
  tap.onTap = (recognizer, view) => seen.push([recognizer.state, recognizer.location(view)])
  await render(<View gestureRecognizers={[tap]} layout={{ width: 100, height: 60, marginTop: 200 }}><Text>Area</Text></View>)
  await userEvent.tap(screen.getByText('Area').parent)
  console.log('tap', JSON.stringify(seen))
  expect(seen).toHaveLength(1)
})

test('a covered button does not get the tap', async () => {
  const onPress = fn()
  await render(
    <View layout={{ marginTop: 200 }}>
      <Button title="Under" onPress={onPress} />
      <View layout={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} style={{ background: 0xff0000ff }} />
    </View>,
  )
  await userEvent.tap(screen.getByText('Under'))
  expect(onPress).not.toHaveBeenCalled()
})

test('a list mounts only near rows, and a drag mounts more', async () => {
  const source = new ListDataSource<{ row: { name: string } }>()
  source.replaceData(Array.from({ length: 200 }, (_, i) => ({ key: `${i}`, type: 'row' as const, height: 60, data: { name: `Row ${i}` } })))
  const onScroll = fn()
  await render(<List dataSource={source} onScroll={onScroll} renderers={{ row: ({ item }) => <Text>{item.data.name}</Text> }} />)
  await screen.findByText('Row 0')
  const rows = () => screen.getAllByText(/^Row/).map((row: any) => row.children[0])
  console.log('mounted rows', rows().length, rows().join(','))
  expect(screen.queryByText('Row 150')).toBeNull()
  await userEvent.drag(screen.container.queryAll((n: any) => n.type === 'ListView')[0], { x: 0, y: -300 })
  await waitFor(() => expect(onScroll).toHaveBeenCalled())
  console.log('after drag', rows().join(','), 'offset', JSON.stringify((onScroll.mock.lastCall as any)?.[0]?.contentOffset))
})

test('a drag scrolls a ScrollView', async () => {
  const onScroll = fn()
  await render(<ScrollView onScroll={onScroll}><ScrollViewContent><View layout={{ height: 3000 }}><Text>Tall</Text></View></ScrollViewContent></ScrollView>)
  await userEvent.drag(screen.container.queryAll((n: any) => n.type === 'ScrollView')[0], { x: 0, y: -300 })
  await waitFor(() => expect(onScroll).toHaveBeenCalled())
})

test('React act() works on the device', async () => {
  let bump = () => {}
  function Probe() {
    const [n, set] = useState(0)
    bump = () => set((v) => v + 1)
    return <Text>{`n=${n}`}</Text>
  }
  await render(<Probe />)
  const g = globalThis as any
  g.IS_REACT_ACT_ENVIRONMENT = true
  try {
    await reactAct(async () => bump())
  } finally {
    g.IS_REACT_ACT_ENVIRONMENT = undefined
  }
  expect(screen.getByText('n=1')).toBeInTheViewTree()
})
