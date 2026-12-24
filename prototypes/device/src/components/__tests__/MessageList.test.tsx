import { ListDataSource } from 'nitro-ui-renderer'
import { act, render, screen } from 'nitro-ui-testing-library'

import { MessageList, type MessageTypes } from '../MessageList'

test('renders messages and updates them from the data source', async () => {
  const source = new ListDataSource<MessageTypes>()
  source.replaceData([{ key: 'hello', type: 'message', data: { text: 'Hello' } }])

  await render(<MessageList source={source} />)
  expect(screen.getByText('Hello')).toBeInTheViewTree()

  await act(() => {
    source.replaceData([{ key: 'goodbye', type: 'message', data: { text: 'Goodbye' } }])
  })

  expect(screen.queryByText('Hello')).toBeNull()
  expect(screen.getByText('Goodbye')).toBeInTheViewTree()
})
