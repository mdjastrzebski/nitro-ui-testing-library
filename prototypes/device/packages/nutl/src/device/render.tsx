import { cleanup as harnessCleanup, render as harnessRender } from 'nitro-ui-harness'
import { MountedTree } from 'nitro-ui-renderer/testing'
import { createRef, type ComponentType, type ReactElement } from 'react'

import { clearRenderResult, setRenderResult } from '../screen'
import { within } from '../within'
import { HostTree } from './host-tree'
import { settle } from './settle'

export type RenderOptions = { wrapper?: ComponentType<{ children: ReactElement }> }

export async function render(element: ReactElement, { wrapper: Wrapper }: RenderOptions = {}) {
  const mountedTree = createRef<MountedTree>()
  const tree = new HostTree(() => mountedTree.current)
  const wrap = (child: ReactElement) => (
    <MountedTree ref={mountedTree}>{Wrapper ? <Wrapper>{child}</Wrapper> : child}</MountedTree>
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
