// Exposes the tree the real NitroUI renderer mounted, in the shape of
// test-renderer's `TestInstance`, so queries and matchers run unchanged.
import type { MountedElement, MountedTree } from 'nitro-ui-renderer/testing'
import type { JsonElement } from 'test-renderer'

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

  constructor(private readonly getTree: () => MountedTree | null) {}

  /** Re-reads the tree React has on screen now. */
  sync() {
    if (batch > 0) return
    const previous = this.mounted
    this.mounted = new Set()
    this.container.currentChildren = []
    this.visit(this.getTree()?.getElements() ?? [], this.container)
    for (const instance of previous) {
      if (!this.mounted.has(instance)) instance.currentParent = null
    }
  }

  private visit(elements: MountedElement[], parent: DeviceInstance) {
    for (const element of elements) {
      const instance = this.attach(element.view, element.type, element.props, parent)
      if (element.type !== 'ListCell') instance.refValue = element.view
      if (element.type === 'Text') instance.currentChildren = textChildren(element.props.children)
      else this.visit(element.children, instance)
    }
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

function textChildren(children: unknown): string[] {
  const text = [children].flat(Infinity).filter((c) => c != null && typeof c !== 'boolean').join('')
  return text === '' ? [] : [text]
}
