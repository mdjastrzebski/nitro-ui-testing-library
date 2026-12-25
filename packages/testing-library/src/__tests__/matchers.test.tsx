import { Text, TextInput, View } from 'nitro-ui-renderer'
import { stripVTControlCharacters } from 'node:util'

import { render, screen } from '..'

/** Runs a failing assertion and returns its message without colors. */
function failureMessage(assertion: () => void): string {
  try {
    assertion()
  } catch (error) {
    // Jest colors messages in a terminal, and each runner prints values its
    // own way (Bun leaves keys unquoted), so tests check the parts we write.
    return stripVTControlCharacters((error as Error).message)
  }

  throw new Error('Expected the assertion to fail')
}

describe('toBeInTheViewTree', () => {
  test('passes for rendered elements', async () => {
    await render(<Text>Visible</Text>)
    expect(screen.getByText('Visible')).toBeInTheViewTree()
    expect(screen.queryByText('Missing')).not.toBeInTheViewTree()
  })

  test('fails for elements removed from the tree', async () => {
    const { rerender } = await render(<Text>Gone soon</Text>)
    const text = screen.getByText('Gone soon')
    await rerender(<View />)
    expect(text).not.toBeInTheViewTree()
  })

  test('fails for elements from an unmounted render', async () => {
    const { unmount } = await render(<Text>Unmounted</Text>)
    const text = screen.getByText('Unmounted')
    await unmount()
    expect(text).not.toBeInTheViewTree()
  })

  test('explains failures', async () => {
    await render(<Text>Here</Text>)
    expect(failureMessage(() => expect(screen.getByText('Here')).not.toBeInTheViewTree())).toMatch(
      /expect\(element\)\.not\.toBeInTheViewTree\(\)[\s\S]*not to be in the view tree[\s\S]*<Text>/,
    )
    expect(failureMessage(() => expect(null).toBeInTheViewTree())).toContain(
      'received value must be an element returned by a query',
    )
  })
})

describe('toBeEmptyElement', () => {
  test('counts element and text children', async () => {
    await render(
      <View>
        <View />
        <Text>Text</Text>
      </View>,
    )
    const [outer, inner] = screen.container.queryAll((node) => node.type === 'View')
    expect(outer).not.toBeEmptyElement()
    expect(inner).toBeEmptyElement()
    expect(screen.getByText('Text')).not.toBeEmptyElement()
  })
})

describe('toContainElement', () => {
  test('passes for descendants', async () => {
    await render(
      <View>
        <View>
          <Text>Inside</Text>
        </View>
        <Text>Outside</Text>
      </View>,
    )
    const [, inner] = screen.container.queryAll((node) => node.type === 'View')
    expect(inner).toContainElement(screen.getByText('Inside'))
    expect(inner).not.toContainElement(screen.getByText('Outside'))
    expect(inner).not.toContainElement(null)
    expect(inner).not.toContainElement(inner!)
  })
})

describe('toHaveTextContent', () => {
  test('matches the text of an element and its descendants', async () => {
    await render(
      <View>
        <Text>Hello</Text>
        <Text text=", " />
        <Text>World</Text>
      </View>,
    )
    expect(screen.root).toHaveTextContent('Hello, World')
    expect(screen.root).toHaveTextContent(/world/i)
    expect(screen.root).not.toHaveTextContent('Goodbye')
  })

  test('matches exactly unless `exact: false`', async () => {
    await render(<Text>Hello World</Text>)
    const text = screen.getByText('Hello World')
    expect(text).not.toHaveTextContent('Hello')
    expect(text).toHaveTextContent('hello', { exact: false })
  })

  test('explains failures', async () => {
    await render(<Text>Hello</Text>)
    expect(
      failureMessage(() => expect(screen.getByText('Hello')).toHaveTextContent('Bye')),
    ).toMatch(
      /expect\(element\)\.toHaveTextContent\(expected\)[\s\S]*have text content:\s+"Bye"\s+Received:\s+"Hello"/,
    )
  })
})

describe('toHaveDisplayValue', () => {
  test('matches the current text of a TextInput', async () => {
    await render(<TextInput placeholder="Name" defaultValue="Ada" />)
    const input = screen.getByPlaceholderText('Name')
    expect(input).toHaveDisplayValue('Ada')
    expect(input).toHaveDisplayValue(/^a/i)
    expect(input).not.toHaveDisplayValue('Grace')
  })

  test('throws for other elements', async () => {
    await render(<Text>Not an input</Text>)
    expect(
      failureMessage(() => expect(screen.getByText('Not an input')).toHaveDisplayValue('x')),
    ).toContain('toHaveDisplayValue() works only with TextInput elements, got: Text')
  })
})

describe('toHaveProp', () => {
  test('checks that a prop is set, and optionally its value', async () => {
    await render(<Text numberOfLines={1}>Short</Text>)
    const text = screen.getByText('Short')
    expect(text).toHaveProp('numberOfLines')
    expect(text).toHaveProp('numberOfLines', 1)
    expect(text).not.toHaveProp('numberOfLines', 2)
    expect(text).not.toHaveProp('fontSize')
  })

  test('explains failures', async () => {
    await render(<Text numberOfLines={1}>Short</Text>)
    expect(
      failureMessage(() => expect(screen.getByText('Short')).toHaveProp('numberOfLines', 2)),
    ).toMatch(
      /expect\(element\)\.toHaveProp\(name, value\)[\s\S]*have prop:[\s\S]*"?numberOfLines"?: 2[\s\S]*Received:[\s\S]*"?numberOfLines"?: 1/,
    )
  })
})

describe('toHaveStyle and toHaveLayout', () => {
  test('match a subset of the prop', async () => {
    await render(
      <View
        layout={{ flexDirection: 'row', padding: 16 }}
        style={{ background: 'red', cornerRadius: 4 }}
      />,
    )
    const view = screen.root
    expect(view).toHaveStyle({ background: 'red' })
    expect(view).not.toHaveStyle({ background: 'blue' })
    expect(view).toHaveLayout({ flexDirection: 'row', padding: 16 })
    expect(view).not.toHaveLayout({ flexDirection: 'column' })
  })

  test('fail when the prop is missing', async () => {
    await render(<View />)
    expect(screen.root).not.toHaveStyle({ background: 'red' })
    expect(screen.root).not.toHaveLayout({ padding: 16 })
  })

  test('show only the checked entries on failure', async () => {
    await render(<View style={{ background: 'red', cornerRadius: 4 }} />)
    const message = failureMessage(() => expect(screen.root).toHaveStyle({ background: 'blue' }))
    expect(message).toContain('expect(element).toHaveStyle(style)')
    expect(message).toMatch(/have style:[\s\S]*"?background"?: "blue"/)
    expect(message).toMatch(/Received:[\s\S]*"?background"?: "red"/)
    expect(message).not.toContain('cornerRadius')
  })

  test('read inherited and non-enumerable properties', async () => {
    class Theme {
      get background() {
        return 'red' as const
      }
    }

    const layout = Object.defineProperty({}, 'padding', { value: 16, enumerable: false })
    await render(<View style={new Theme()} layout={layout} />)

    expect(screen.root).toHaveStyle({ background: 'red' })
    expect(screen.root).toHaveLayout({ padding: 16 })

    const styleMessage = failureMessage(() =>
      expect(screen.root).toHaveStyle({ background: 'blue' }),
    )
    expect(styleMessage).toMatch(/Received:.*"?background"?: "red"/s)
    const layoutMessage = failureMessage(() => expect(screen.root).toHaveLayout({ padding: 8 }))
    expect(layoutMessage).toMatch(/Received:.*"?padding"?: 16/s)
  })
})
