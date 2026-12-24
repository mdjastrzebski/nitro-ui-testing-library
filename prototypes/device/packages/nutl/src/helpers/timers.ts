export const fakeTimersAreEnabled = () => false
export async function advanceFakeTimers(_ms: number) {}
export const flushMicroTasks = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
