import { device, render, screen } from 'nitro-ui-testing-library'

import { ThemedCard } from '../ThemedCard'

test('is light by default', async () => {
  await render(<ThemedCard title="Notes" />)
  expect(screen.getByText('Notes')).toHaveProp('color', 'black')
})

test('follows the system dark mode', async () => {
  await render(<ThemedCard title="Notes" />)

  await device.setColorScheme('dark')

  expect(screen.getByText('Notes')).toHaveProp('color', 'white')
  expect(screen.getByText('Notes').parent).toHaveStyle({ background: 0x1c1c1eff })
})

test('renders a light card', async () => {
  await render(<ThemedCard title="Notes" />)

  expect(screen.toJSON()).toMatchInlineSnapshot(`
    <View
      layout={
        {
          "padding": 16,
        }
      }
      style={
        {
          "background": 4294967295,
          "cornerRadius": 12,
        }
      }
    >
      <Text
        color="black"
      >
        Notes
      </Text>
    </View>
  `)
})

test('renders a dark card', async () => {
  await render(<ThemedCard title="Notes" />, { device: { colorScheme: 'dark' } })

  expect(screen.toJSON()).toMatchInlineSnapshot(`
    <View
      layout={
        {
          "padding": 16,
        }
      }
      style={
        {
          "background": 471604991,
          "cornerRadius": 12,
        }
      }
    >
      <Text
        color="white"
      >
        Notes
      </Text>
    </View>
  `)
})
