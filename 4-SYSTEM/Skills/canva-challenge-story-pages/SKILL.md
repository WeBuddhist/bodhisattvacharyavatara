---
name: canva-challenge-story-pages
description: Add daily Bodhisattva-Challenge story pages to the Canva Instagram Story design from the Dalai Lama track day files and the day<N>.png pictures, or re-centre pictures on existing pages. Use when asked to make, continue or fix Canva challenge story pages.
---

# canva-challenge-story-pages

Builds one Canva story page per challenge day by duplicating the previous page and replacing only the date, headline, verse and picture. Page number equals day number. A correct page looks like its neighbours in font, size and position, matches its day file character for character, and has the drawing exactly midway between the headline and the verse.

---

## Inputs

| Input | Where it comes from |
|---|---|
| Page range | The human, e.g. "make 171 to 180". If missing, ask. |
| Canva design | "Tibetan Bodhisattva Daily Challenge Story - Instagram Story" (design ID `DAHNqpY68AM`). Ask the human for the edit link if it is not already open. |
| Pictures | `day<N>.png` in the Canva folder <https://www.canva.com/folder/FAHP8jTaXGo> ("Photos for Challenge sharing") |
| Text | `3-TRANSFORMATIONS/Plans/Dalai Lama/Chapter-<C> D<s>-D<e>/Day-<N>-Ch<C>-V<start>-<end>.md` |
| Previous page | Page N−1 of the design: layout model and the date to continue from |

If a day file, a section in it, or a picture is missing, stop and report which. Never invent text and never generate a substitute picture.

The human must be signed in to Canva in the browser being driven. Do not sign in for them.

## Output

Pages `<first>`–`<last>` of the Canva design, each following its previous page. No vault file is written or changed.

---

## Output file format

Each page (canvas 1080×1920):

```
Date      ཟླ་<month>ཚེས་<day>ཉིན་གྱི་བྱང་ཆུབ་སེམས་དཔའི་ཉམས་ལེན།
Headline  text under "## ཉམས་ལེན་དངོས།:" in the day file
Picture   day<N>.png, background removed
Verse     four lines under "## ཚིགས་བཅད་དངོས།:" in the day file
Reference སྤྱོད་འཇུག <chapter>།<verse>
Footer    unchanged from the duplicated page
```

| Element | Value |
|---|---|
| Picture width × height | 907.9 × 495.2 px |
| Picture X | 85.1 px |
| Picture Y | Per page, from the centring rule (about 583–680) |
| Picture crop | Centred: top and bottom trimmed equally |
| Verse box | Width 623.1, X 289. Only for lines that would wrap: width 783.1, X 129 (right edge stays put) |

---

## Rules

1. **Date continues by one day** from the previous page. At the end of a month, or if the previous page's date looks irregular, ask the human: do not calculate Tibetan skipped or doubled days.
2. **All numbers are in Tibetan numerals**, including the date and the verse reference.
3. **Text is verbatim** from the day file. Drop the `^<chapter>-<verse>` block ID; it only supplies the reference number.
4. **Font, size and position match the previous page.** Change the verse box only as in the table above.
5. **Picture is vertically centred:** the visible space between headline and drawing equals the space between drawing and verse, within 10 px. Measure from the drawing's ink, not the picture's frame. Headlines of two and three lines need different Y values.
6. **Headline line breaks are balanced:** no single short word alone on the last line.
7. **Touch only the requested pages.** Report problems on other pages and wait for approval before changing them.
8. **Keep the human's edits.** If a page differs from how it was left (for example a smaller headline font), fit the picture to it; do not revert it.
9. **Never edit the day files** while building pages.

---

## Procedure

### Setup

1. Read `Day-<N>` files for the whole range and note each headline, verse and reference.
2. Open the design in the browser. Set the viewport to 1280×900 and the editor zoom to 33%. Take a screenshot before any click by coordinate, and again after any panel opens or closes: toolbar buttons move between pictures.

### Build each page

3. **Duplicate** page N−1.
4. **Date:** double-click the date, select all, type the new line.
5. **Headline:** double-click it, select all, type the text with manual line breaks.
6. **Verse:** replace it line by line (triple-click a line, type), then the reference line the same way. Do not select all in the verse box: it disturbs the right-aligned reference. If a line wraps, undo and widen the box per the table.
7. **Picture:** open the Canva folder panel, add `day<N>.png`, run **BG Remover**.
8. In **Position → Arrange**, set width, height, X and Y (start with Y 649.9). Press Return after each value; a newline inside the typed text does not apply it, and the value can land on the next object selected.
9. In **Position → Layers**, delete the old picture carried over from page N−1, so only the new one remains.
10. **Centre the crop:** setting the size trims only the bottom, which can cut off feet. Double-click the picture, drag it inside the crop frame until top and bottom are trimmed equally, confirm, and check in a screenshot.

### Centre the pictures

11. Close all side panels and run [`scripts/canva-measure.js`](scripts/canva-measure.js) in the browser's JavaScript tool. Then run `await __run(<from>, <to>)` over the pages, at most about 55 pages per call.
12. Run `__targets([<requested pages>])`. It lists `page>newY` for each page more than 10 px off.
13. Select the first listed picture and open **Position**. For each listed page: `await __go(N)`, click the picture, `await __check(N)`, triple-click the Y field, type the new value, press Return. `__check` throws when the wrong object is selected, which stops a batch before it does damage. Batches of about 10 pages work well.
14. Re-run the script, `__run` and `__report()`. Fix anything listed under `off`. Check pages listed under `missing` or `unreadable` by eye.

The script only reads the page. All edits are made with real clicks and typing, never by scripting the design.

### Finish

15. Compare each page's date, headline, verse, reference and picture number against its day file.
16. Reset the viewport and report: pages made, any layout exception (widened verse box, rebalanced headline), and anything left unfinished. Canva can write to or clear the computer's clipboard during automated clicks; tell the human to check it before pasting.

### Known traps

- A click meant for **Position** can hit **Animate** and add an animation. Remove it if the panel that opens is not Position.
- Canva may keep the previous picture's Y shown in the panel after deselection; trust `__check`, not the field.
- If the script finds no pages, the zoom or viewport differs from step 2.

---

## Completion check

- [ ] Every requested page exists and its page number equals its day number
- [ ] Date, headline, verse and reference match the day file, with Tibetan numerals
- [ ] Each page has only its own `day<N>.png`, background removed, crop centred
- [ ] Picture is within 10 px of centre between headline and verse
- [ ] No verse line wraps and no headline leaves a lone word
- [ ] No page outside the requested range was changed
- [ ] Browser viewport reset and the clipboard warning given
