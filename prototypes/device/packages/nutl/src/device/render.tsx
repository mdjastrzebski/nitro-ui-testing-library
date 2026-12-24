import { cleanup as harnessCleanup, render as harnessRender } from 'nitro-ui-harness'
import { Component, type ComponentType, type ReactElement, type ReactNode } from 'react'

import { clearRenderResult, setRenderResult } from '../screen'
import { within } from '../within'
import { HostTree } from './host-tree'
import { settle } from './settle'

export type RenderOptions = { wrapper?: ComponentType<{ children: ReactElement }> }

class Probe extends Component<{ children: ReactNode; onProbe: (probe: Probe | null) => void }> {
  componentDidMount() {
    this.props.onProbe(this)
  }
  componentWillUnmount() {
    this.props.onProbe(null)
  }
  render() {
    return this.props.children
  }
}

export async function render(element: ReactElement, { wrapper: Wrapper }: RenderOptions = {}) {
  let probe: Probe | null = null
  const tree = new HostTree(() => probe)
  const onProbe = (next: Probe | null) => {
    probe = next
  }
  const wrap = (child: ReactElement) => (
    <Probe onProbe={onProbe}>{Wrapper ? <Wrapper>{child}</Wrapper> : child}</Probe>
  )

  const view = await harnessRender(wrap(element))
  await settle()
  const container = tree.container as any
  const result = {
    ...within(container),
    rerender: async (next: ReactElement) => {
      await view.rerender(wrap(next))
      await settle()
    },
    unmount: () => view.unmount(),
    toJSON: () => {
      const json = tree.container.toJSON()
      if (json.children.length === 0) return null
      return json.children.length === 1 ? json.children[0] : json
    },
    container,
    get root() {
      return tree.container.children[0] ?? null
    },
  }
  setRenderResult(result as any)
  return result
}

export async function cleanup() {
  clearRenderResult()
  await harnessCleanup()
}
