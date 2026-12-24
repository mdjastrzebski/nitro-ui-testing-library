import { Android, iOS, type HybridObject } from 'nitro-core'

export * from '#nitro/NutlDriver'

/** Sends real touches and key input to the app's own window. Coordinates are window points. */
@iOS({ language: 'swift', implementation: { className: 'HybridNutlDriver' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridNutlDriver' } })
export declare class NutlDriver extends HybridObject {
  public constructor()
  tap(x: number, y: number): Promise<void>
  drag(fromX: number, fromY: number, toX: number, toY: number, steps: number): Promise<void>
  /** Types into the focused input, like a keyboard. */
  insertText(text: string): void
  deleteBackward(): void
}
