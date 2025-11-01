export const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

type AsyncFn<T> = () => Promise<T>;

export async function retryPromise<T>(
  fn: AsyncFn<T>,
  attempts: number,
  delayMs: number
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (attempts <= 1) throw err;
    await sleep(delayMs);
    return retryPromise(fn, attempts - 1, delayMs);
  }
}
