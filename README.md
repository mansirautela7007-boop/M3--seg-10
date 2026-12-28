# Segment 10: Module 3 Assessment

**Open it:** in Terminal, inside this folder, run `python3 -m http.server 8000`, then open <http://localhost:8000> in Chrome.

**Check it quickly:** open <http://localhost:8000/?review>. This unlocks every step and adds a jump menu and next/back buttons. Learners must not get this address, because it allows second tries.

| To change | Edit |
|---|---|
| Questions, answers, reasons, duty list, Part B tasks | `js/stages.js` |
| Spoken lines | `js/lines.js`, and replace the clip with the same name in `assets/vo/` |
| Pictures | Save them in `assets/img/` (names and prompts are in `image-prompts.md`) |
| Look of the test screens | `css/seg10.css` (the other CSS files come from Segment 5) |

**Marking rules in Part A:** 20 items, one mark each. An item with several parts (S3, L1, L4, R6) needs every part right. In W2, "Bring" and "now" must be highlighted, "me" is optional, and "the" or "tape" makes it wrong.

**Sent to the platform** (`saa-bridge.js`): each answer as `m3_test_<item>`, for example `m3_test_l1` or `m3_test_b4_diary`; the Part A score as `m3_test_part_a_score`; and "complete" after step 8. Voice recordings are not sent. They are in the file the learner saves at the end.
