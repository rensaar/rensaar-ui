# ChartStates

Every chart's loading, empty and error states.

## Rules
- The card keeps its header (title and description) in every state, and the body keeps `chart-min-height`, so nothing jumps when the data arrives. The legend is hidden until there is data.
- **Loading:** one Skeleton block the size of the plot, `aria-busy` on the body.
- **No data:** the EmptyState's icon tile (`chart-column`) and one line that says when data will appear. Use the full EmptyState with an action only when the person can do something about it.
- **Error:** the `triangle-alert` tile, "We couldn't load this chart", Try again. The rest of the page stays.
