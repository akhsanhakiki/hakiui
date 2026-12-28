# Brief: Tidewell Linen Works, morning board (fictional, made for this sample)

## The five questions
1. **Who:** the production lead of a commercial laundry that washes for four hotels.
2. **When:** 06:05, standing on the wash floor with a phone, or at the desk by the loading door.
3. **Decides next:** which soiled lot goes into the free washer.
4. **Urgency:** the latest time a wash can start and still make that hotel's truck.
5. **Evidence:** what each truck still lacks, and what each washer is doing.

## Facts
| Truck leaves | Hotel | Ordered | Packed | Rest | Wash + finish | Latest start |
|---|---|---|---|---|---|---|
| 07:15 | Marlow Grand | 480 | 480 | ready | - | - |
| 07:40 | Quayside Inn | 260 | 200 | 60 king sheets, not washed | 38 + 35 min | 06:27 |
| 08:30 | Northgate Suites | 610 | 310 | 180 towels in washer 1, 120 soiled | 38 + 40 min | 07:12 |
| 09:15 | Elm Court | 190 | 0 | 190 pieces soiled | 38 + 47 min | 07:50 |

Washers: 1 running Northgate towels, done 06:17. 2 out of service since 05:40 (drain). 3 free. 4 own stock, free 06:31. Total ordered 1,540, packed 990.

## Three directions

**A. The loading dock** (chosen)
- Source: the four box trucks backed up to the dock.
- Ground and palette: dock-door indigo wall over a steam-grey floor. White linen with its blue stripe; aqua means washing; vermilion means short, and paints the one truck that is.
- Type: Big Shoulders Display (dock signage) 24 to 120px; Atkinson Hyperlegible for rows.
- Shape and material: heavy painted frames, near-square corners, flat fills.
- Drawing: each truck's open back, stacked with bundles of ten; a missing bundle is a hole. Washers as portholes.
- Layout and risk: trucks side by side, seen from behind; side view on the phone. Risk: four drawings crowd a narrow screen.

**B. The washroom wall**
- Source: the washer-extractors themselves. White enamel tile, chrome, black numerals. Condensed grotesque.
- Drawing: four drums fill the screen, lots queue beside them as tagged canvas bags. Layout: machines large, trucks as a tag rail.
- Risk: leads with machines, but the question is about trucks.

**C. The night run sheet**
- Source: the morning as a timetable. Near-black ground, phosphor-thin lines, monospace.
- Drawing: a time axis with washers as rows and truck departures as vertical cuts.
- Risk: exact about time, but hard to read from the floor, and "what is missing" becomes a number.

**Why A:** the decision is about what a truck lacks, and A is the only one where that has a shape visible from across the floor.

- **The one action:** start a wash for a chosen lot.
- **Structure:** exceptions first, with each order as countable bundles of ten pieces.

## Versions
`generic.html` is a hand-made imitation of the default dashboard with the same facts plus the invented figures such pages tend to carry. It is not the recorded output of any model.
`good.html` was made with `dashboard` and direction A. Other states: `?state=loading`, `empty`, `error`, `stale`.
