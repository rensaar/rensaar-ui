# JobProgress

Long work — exports, layout runs, cable sizing — that people can leave and come back to.

## States
Running (steps with a spinner on the active one, a progress bar, time left, Cancel), done (what was made, with Open and Download) and failed (the reason in plain words, Show on canvas, Try again).

## Rules
- `.rw-job` sits bottom right above the zoom controls, at `toast-width`. Minimise turns it into the status-bar item (spinner, label, a small progress bar, percentage); clicking that item opens the job again.
- Steps use `circle-check` in `color-success` when done, `.rw-spinner` when active and `circle-dashed` when waiting. Times and counts are tabular.
- Running jobs announce politely (`role="status"`); a failure is `role="alert"` and says what to do. Never "Something went wrong".
- Jobs carry on if people leave the editor. A finished job also arrives in the notification centre.
- Cancel asks for nothing when no work is lost; it asks for confirmation when partial output would be thrown away.
