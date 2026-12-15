# Breadcrumb

Where the current page sits; above the page title on nested pages only.

## Rules
13px, muted links, the current page in `color-text-strong` with `aria-current="page"`. Beyond three levels, keep the first and the last two and replace the rest with one "…" button (`.rw-crumb-more`, `control-xs` tall, ghost) whose menu lists the hidden levels in order. Its accessible name says how many ("Show 2 more levels").
