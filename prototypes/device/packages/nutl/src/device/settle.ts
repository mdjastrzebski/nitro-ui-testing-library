/** Lets React and the native side finish the work the last action queued. */
export async function settle() {
  for (let turn = 0; turn < 2; turn++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
  }
}

/** JS runs on the main thread and updates commit on their own, so there's no React `act()`. */
export async function act<T>(callback: () => T | Promise<T>): Promise<T> {
  const result = await callback()
  await settle()
  return result
}
