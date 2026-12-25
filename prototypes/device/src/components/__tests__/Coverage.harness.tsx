import 'nitro-ui-testing-library/harness-setup'
import { useEffect, useState } from 'react'
import { Text, TextInput, View } from 'nitro-ui-renderer'
import { expect as harnessExpect, test } from 'nitro-ui-harness'
import { render, screen, userEvent, within } from 'nitro-ui-testing-library'

const expect = harnessExpect as any
const s = screen as any

function Late() {
  const [late, setLate] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setLate(true), 200)
    return () => clearTimeout(id)
  }, [])
  return late ? (
    <View>
      <Text>Late</Text>
      <TextInput placeholder="LateHint" defaultValue="LateValue" />
    </View>
  ) : null
}

const kinds = [
  ['Text', 'One', 'Dup', 'Late'],
  ['PlaceholderText', 'OneHint', 'DupHint', 'LateHint'],
  ['DisplayValue', 'OneValue', 'DupValue', 'LateValue'],
] as const

for (const [kind, one, dup, late] of kinds) {
  test(`all six *By${kind} queries`, async () => {
    await render(
      <View>
        <Text>One</Text><Text>Dup</Text><Text>Dup</Text>
        <TextInput placeholder="OneHint" defaultValue="OneValue" />
        <TextInput placeholder="DupHint" defaultValue="DupValue" />
        <TextInput placeholder="DupHint" defaultValue="DupValue" />
        <Late />
      </View>,
    )
    expect(s[`queryBy${kind}`](late)).toBeNull()
    expect((await s[`findBy${kind}`](late)).type).toBe(kind === 'Text' ? 'Text' : 'TextInput')
    expect(await s[`findAllBy${kind}`](dup)).toHaveLength(2)
    expect(s[`getBy${kind}`](one)).toBe(s[`queryBy${kind}`](one))
    expect(s[`getAllBy${kind}`](dup)).toHaveLength(2)
    expect(s[`queryAllBy${kind}`](dup)).toHaveLength(2)
    expect(s[`queryAllBy${kind}`]('Missing')).toHaveLength(0)
    expect(s[`getBy${kind}`](new RegExp(`^${one}$`))).toBe(s[`getBy${kind}`](one))
    expect(s[`getBy${kind}`](one.toLowerCase(), { exact: false, normalizer: undefined })).toBeDefined()
    expect(() => s[`getBy${kind}`]('Missing')).toThrow(/Unable to find/)
    expect(() => s[`getBy${kind}`](dup)).toThrow(/Found multiple/)
    await expect(s[`findBy${kind}`]('Missing', undefined, { timeout: 100 })).rejects.toThrow(/Unable to find/)
  })
}

test('all eight matchers, negated and failing', async () => {
  const view = await render(
    <View layout={{ padding: 4 }} style={{ background: 0xff0000ff }}>
      <View layout={{ width: 10, height: 10 }} />
      <Text color="red">Hello</Text>
      <TextInput placeholder="Hint" defaultValue="Value" />
    </View>,
  )
  const root = view.root as any
  const [empty, text, input] = root.children
  const cases: [string, any, unknown[], any, unknown[]][] = [
    ['toBeInTheViewTree', text, [], null, []],
    ['toBeEmptyElement', empty, [], root, []],
    ['toContainElement', root, [text], empty, [text]],
    ['toHaveTextContent', root, ['Hello'], text, ['Other']],
    ['toHaveDisplayValue', input, ['Value'], input, ['Other']],
    ['toHaveProp', text, ['color', 'red'], text, ['color', 'blue']],
    ['toHaveStyle', root, [{ background: 0xff0000ff }], root, [{ background: 1 }]],
    ['toHaveLayout', root, [{ padding: 4 }], root, [{ padding: 5 }]],
  ]
  for (const [name, good, goodArgs, bad, badArgs] of cases) {
    expect(good)[name](...goodArgs)
    expect(bad).not[name](...badArgs)
    expect(() => expect(bad)[name](...badArgs)).toThrow(name)
    expect(() => expect(good).not[name](...goodArgs)).toThrow(name)
    console.log('matcher ok', name)
  }
  await view.unmount()
  expect(text).not.toBeInTheViewTree()
})

test('display values follow real typing, single and multiline', async () => {
  await render(<View><TextInput placeholder="A" defaultValue="x" /><TextInput multiline placeholder="B" layout={{ height: 80 }} /></View>)
  await userEvent.type(s.getByPlaceholderText('A'), 'yz{Backspace}')
  expect(s.getByPlaceholderText('A')).toHaveDisplayValue('xy')
  expect(s.getByDisplayValue('xy')).toBeInTheViewTree()
  await userEvent.type(s.getByPlaceholderText('B'), 'ab{Enter}c')
  expect(s.getByPlaceholderText('B')).toHaveDisplayValue('ab\nc', { normalizer: (value: string) => value })
})

test('within scopes queries', async () => {
  await render(<View><View><Text>Same</Text></View><View><Text>Same</Text></View></View>)
  const [, second] = (s.root as any).children
  expect((within(second) as any).getByText('Same')).toBe(second.children[0])
})
