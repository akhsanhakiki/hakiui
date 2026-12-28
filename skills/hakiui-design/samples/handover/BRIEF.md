# Brief: Handover (fictional product, made for this sample)

- **What it is:** a shift rota for small cafés.
- **Who reads the page:** a café owner who makes the rota on Sunday night, on a phone or an old laptop.
- **The one action:** draft a first week.
- **Facts the page may state:**
  - Draft next week from last week's rota, then move what changed.
  - Staff offer and take shifts themselves. The owner approves each swap.
  - Hours export as a CSV for payroll.
  - Free for up to 5 staff. $12 a month per café after that.
- **What we do not have:** customer logos, testimonials, usage numbers. The page must not imply them.

## Directions considered

| Direction | Comes from | Verdict |
|---|---|---|
| The page is the rota | The object the owner already makes every week | Built: `rota.html` |
| One working day, 05:40 to 21:00 | The moment the rota breaks | Built: `day.html` |
| Till receipt that prints the week | The café counter | Dropped: receipts are about money, and the shape is a cliché |

`generic.html` is a hand-made imitation of the default AI look, with the same facts. It is not the recorded output of any model.
