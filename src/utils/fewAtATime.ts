/** Runs the work a few at a time and keeps the order. All at once would flood the server, one by one takes minutes. */
export async function fewAtATime<T, R>(items: T[], work: (item: T) => Promise<R>, atOnce = 8): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(atOnce, items.length) }, async () => {
      while (next < items.length) {
        const mine = next++;
        results[mine] = await work(items[mine]);
      }
    })
  );
  return results;
}
