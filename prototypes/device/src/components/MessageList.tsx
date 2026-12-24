import { List, Text, type ListDataSource } from 'nitro-ui-renderer'

export type MessageTypes = { message: { text: string } }

export function MessageList({ source }: { source: ListDataSource<MessageTypes> }) {
  return (
    <List
      dataSource={source}
      renderers={{ message: ({ item }) => <Text>{item.data.text}</Text> }}
    />
  )
}
