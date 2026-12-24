/* Deals items out one by one, each to the shortest column so far, so all columns end at about the same place.
   Adding items to the end of the list never moves the earlier ones. */
export function balance(items, count, heightOf) {
  const columns = Array.from({ length: count }, () => []);
  const heights = columns.map(() => 0);
  for (const item of items) {
    const c = heights.indexOf(Math.min(...heights));
    columns[c].push(item);
    heights[c] += heightOf(item);
  }
  return columns;
}
