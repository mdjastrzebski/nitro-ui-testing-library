// Exposes the tree the real NitroUI renderer mounted, in the shape of
// test-renderer's `TestInstance`, so queries and matchers run unchanged.
// Reads React fibers: `type`, `props` and the native view of each host element.
import type { JsonElement } from 'test-renderer'

export type Fiber = {
  tag: number
  type: unknown
  memoizedProps: Record<string, any> | null
  stateNode: any
  return: Fiber | null
  child: Fiber | null
  sibling: Fiber | null
}

const HOST_ROOT = 3
const HOST_PORTAL = 4
const HOST_COMPONENT = 5

type Node = DeviceInstance | string
type QueryOptions = { includeSelf?: boolean; matchDeepestOnly?: boolean }

let batch = 0

export class DeviceInstance {
  type = ''
  currentProps: Record<string, any> = {}
  currentParent: DeviceInstance | null = null
  currentChildren: Node[] = []
  /** The native view, which is also what a ref to the element receives. */
  refValue: any = null

  constructor(private readonly tree: HostTree) {}

  get props() {
    this.tree.sync()
    return this.currentProps
  }
  get parent() {
    this.tree.sync()
    return this.currentParent
  }
  get children() {
    this.tree.sync()
    return this.currentChildren
  }

  queryAll(predicate: (node: any) => boolean, options: QueryOptions = {}): DeviceInstance[] {
    this.tree.sync()
    batch++
    try {
      return this.collect(predicate, options)
    } finally {
      batch--
    }
  }

  private collect(predicate: (node: any) => boolean, options: QueryOptions): DeviceInstance[] {
    const found = this.currentChildren.flatMap((child) =>
      typeof child === 'string' ? [] : child.collect(predicate, { ...options, includeSelf: true }),
    )
    const shadowed = options.matchDeepestOnly && found.length > 0
    return options.includeSelf && !shadowed && predicate(this) ? [this, ...found] : found
  }

  toJSON(): JsonElement {
    this.tree.sync()
    const { children: _children, ...props } = this.currentProps
    return {
      $$typeof: Symbol.for('react.test.json'),
      type: this.type,
      props,
      children: this.currentChildren.map((c) => (typeof c === 'string' ? c : c.toJSON())),
    }
  }
}

export class HostTree {
  readonly container = new DeviceInstance(this)
  private readonly instances = new WeakMap<object, DeviceInstance>()
  private mounted = new Set<DeviceInstance>()

  /** `getProbe` returns the class component that wraps the rendered element. */
  constructor(private readonly getProbe: () => object | null) {}

  /** Re-reads the tree React has on screen now. */
  sync() {
    if (batch > 0) return
    const previous = this.mounted
    this.mounted = new Set()
    this.container.currentChildren = []
    const probe = this.getProbe()
    const fiber = probe && findCurrentFiber(probe)
    if (fiber) this.visitChildren(fiber, this.container)
    for (const instance of previous) {
      if (!this.mounted.has(instance)) instance.currentParent = null
    }
  }

  private visitChildren(fiber: Fiber, parent: DeviceInstance) {
    let list: DeviceInstance | undefined
    const walk = (first: Fiber | null) => {
      for (let node = first; node; node = node.sibling) {
        if (node.tag === HOST_COMPONENT) {
          const instance = this.attach(node.stateNode, String(node.type), node.memoizedProps ?? {}, parent)
          instance.refValue = node.stateNode
          if (node.type === 'Text') instance.currentChildren = textChildren(node.memoizedProps?.children)
          else this.visitChildren(node, instance)
          if (node.type === 'ListView') list = instance
        } else if (node.tag === HOST_PORTAL) {
          // `List` portals each row into a native cell. Show it under its list.
          const cell = this.attach(node.stateNode.containerInfo.rootView, 'ListCell', {}, list ?? parent)
          cellIndex.set(cell, node.child?.memoizedProps?.index ?? 0)
          this.visitChildren(node, cell)
          list?.currentChildren.sort((a, b) => order(a) - order(b))
        } else {
          walk(node.child)
        }
      }
    }
    walk(fiber.child)
  }

  private attach(key: object, type: string, props: Record<string, any>, parent: DeviceInstance) {
    let instance = this.instances.get(key)
    if (!instance) this.instances.set(key, (instance = new DeviceInstance(this)))
    instance.type = type
    instance.currentProps = props
    instance.currentParent = parent
    instance.currentChildren = []
    parent.currentChildren.push(instance)
    this.mounted.add(instance)
    return instance
  }
}

const cellIndex = new WeakMap<DeviceInstance, number>()
const order = (node: Node) => (typeof node === 'string' ? 0 : (cellIndex.get(node) ?? 0))

function textChildren(children: unknown): string[] {
  const text = [children].flat(Infinity).filter((c) => c != null && typeof c !== 'boolean').join('')
  return text === '' ? [] : [text]
}

/** React keeps two copies of each fiber. Start from the root's current one. */
function findCurrentFiber(instance: object): Fiber | null {
  let top = (instance as { _reactInternals?: Fiber })._reactInternals
  while (top?.return) top = top.return
  if (top?.tag !== HOST_ROOT) return null
  const find = (first: Fiber | null): Fiber | null => {
    for (let node = first; node; node = node.sibling) {
      if (node.stateNode === instance) return node
      const found = find(node.child)
      if (found) return found
    }
    return null
  }
  return find((top.stateNode.current as Fiber).child)
}
