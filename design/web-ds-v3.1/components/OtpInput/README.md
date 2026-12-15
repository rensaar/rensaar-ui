# OtpInput

Six boxes for a sign-in or verification code, sent by email or SMS.

## Rules
- One `<input inputmode="numeric" maxlength="1">` per digit at `otp-cell-width` × `otp-cell-height`, with digits at `font-size-2xl` in tabular figures. A short rule splits them 3 + 3. The first box carries `autocomplete="one-time-code"`, so the code can be filled from a message.
- Typing moves to the next box; Backspace in an empty box moves back; paste fills every box from the first. Non-digits are ignored.
- Submit on the sixth digit; don't make people press a button. Show `.rw-spinner` while checking, and keep the boxes readable.
- Wrong code: every box takes the danger edge, the message says what to do, and focus returns to the first box with the boxes cleared.
- Resend is a link with a countdown ("Send a new code in 0:42"); during the countdown it's text, not a disabled link.
- The group has an accessible name, and each box says "Digit 3 of 6".
