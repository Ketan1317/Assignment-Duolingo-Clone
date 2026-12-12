# Exercise Types Deep Dive (All 5 Mandatory Types)

**Classification Legend:** `[VERIFIED]` Live Duolingo web inspection • `[DOCUMENTED]` Official behavior • `[PROPOSED]` Implementation design  

All 5 mandatory exercise types plug into `<ExerciseRenderer />` via a single `Exercise` + `AnswerPayload` contract and persist uniformly inside `exercises` + `exercise_options` in SQLite.

---

## 1. Multiple Choice (`multiple_choice`)

- **Component Anatomy:**
  - Instruction header (`1.5rem–1.75rem`, `font-weight: 700`, `#3C3C3C` / `#4B4B4B`), optional prompt card/word.
  - Grid or vertical stack of 3–4 tactile option cards (`border: 2px solid #E5E5E5`, `border-bottom: 4px solid #E5E5E5`, `border-radius: 12px`, `padding: 14px 18px`).
  - Left-aligned keyboard shortcut badge (`1`, `2`, `3`, `4`) inside a `30×30px` rounded square (`border: 2px solid #E5E5E5`, `#AFAFAF` text).
- **Interaction Flow & States:**
  - `idle`: Neutral white card (`#FFFFFF`), hover background `#F7F7F7`.
  - `selected`: `#DDF4FF` tint, `#84D8FF` border & bottom lip, `#1899D6` text & number badge.
  - `submitted-correct` / `submitted-incorrect`: Locks selection; footer banner displays `#D7FFB8` or `#FFDFE0`.
- **Keyboard Shortcuts:** Keys `1`–`4` select option; `Enter` triggers `CHECK` / `CONTINUE`.
- **TS Interface:** `{ type: 'multiple_choice'; option_id: number }`
- **DB Representation:** `exercises.exercise_type = 'multiple_choice'`; 3–4 rows in `exercise_options` with `is_correct = 1` on the valid option.
- **Validation & Edge Cases:** Validate `option_id` belongs to `exercise_id` and `is_correct == True`. Reject missing/foreign `option_id` with `422`.

---

## 2. Word Bank Translation (`word_bank`)

- **Component Anatomy:**
  - Prompt speech bubble (mascot illustration + sentence to translate, e.g., `"Coffee with milk, please"`).
  - **Answer Tray:** Two horizontal ruled drop-lines (`border-bottom: 2px solid #E5E5E5`, `min-height: 56px` per line) holding chosen word tiles.
  - **Word Bank Pool:** Centered `flex-wrap` cluster of 3D word tiles (`background: #FFFFFF`, `border: 2px solid #E5E5E5`, `border-bottom: 4px solid #E5E5E5`, `border-radius: 12px`, `padding: 10px 16px`, `font-weight: 700`).
- **Interaction Flow & States:**
  - Tapping a tile in the pool moves it smoothly (`Motion layoutId`) into the Answer Tray, leaving an empty gray placeholder slot (`#E5E5E5` dashed/solid pill of matching width) in the pool so remaining chips never jump unexpectedly.
  - Tapping a tile in the Answer Tray returns it to its original slot in the pool.
  - `"CHECK"` enables as soon as `selectedTileIds.length > 0`.
- **TS Interface:** `{ type: 'word_bank'; option_ids: number[]; tokens: string[] }`
- **DB Representation:** `exercise_options` stores both correct words and 2–3 distractor words; `exercises.accepted_answers_json` stores array(s) of valid ordered token strings (e.g., `[["Café", "con", "leche", "por", "favor"]]`).
- **Validation & Edge Cases:**
  - **Duplicate Words:** Track every tile by unique `option.id` (never by string value alone!) so two `"el"` or `"de"` tiles can be placed independently.
  - Backend joins submitted `tokens` from DB `option_ids` (never trusting client text alone!) and matches against `accepted_answers_json`.

---

## 3. Match Pairs (`match_pairs`)

- **Component Anatomy:**
  - 2-column grid (`grid-cols-2`, `gap: 12px`–`16px`) of 4–5 left cards (Spanish) and 4–5 shuffled right cards (English).
  - Each card has `border: 2px solid #E5E5E5`, `border-bottom: 4px solid #E5E5E5`, `border-radius: 12px`, `min-height: 56px`.
- **Interaction Flow & States:**
  - Tap left card → highlighted `#DDF4FF` (`#84D8FF` border). Tapping same card again deselects it.
  - Tap right card → immediate local pair check against `match_pair_key` (or optimistic check):
    - **Match:** Brief `#D7FFB8` / `#58CC02` flash (`300ms`), then card transitions to disabled/faded (`opacity: 0.45`, `#F7F7F7`, `pointer-events: none`).
    - **Mismatch:** Brief `#FFDFE0` / `#FF4B4B` shake (`350ms`), increments local `mistakeCount`, clears selection so learner can keep matching.
  - **Completion:** Once all 4 pairs are matched, `"CHECK"` / `"CONTINUE"` completes and submits all matched `(left_id, right_id)` pairs to `POST /api/sessions/{id}/answer` (recording `is_correct = (mistakeCount == 0)` or deducting 1 heart if mistakes occurred).
- **TS Interface:** `{ type: 'match_pairs'; pairs: Array<{ left_id: number; right_id: number }> }`
- **DB Representation:** `exercise_options` rows have `side = 'left' | 'right'` and shared `match_pair_key` (e.g., `'water'`).
- **Edge Cases:** Server shuffles left and right columns independently on `/start`; server verifies every pair shares the same `match_pair_key` and covers all `N` pairs.

---

## 4. Fill in the Blank (`fill_in_blank`)

- **Component Anatomy:**
  - Sentence card showing prompt with an inline highlighted blank slot (`min-width: 96px`, `border-bottom: 2px solid #AFAFAF`, `background: #F7F7F7` or `#DDF4FF` once filled), e.g., `"Yo bebo _____ por la mañana."`
  - Below: 3–4 tactile word option chips (or inline selection cards).
- **Interaction Flow & States:**
  - Clicking an option fills the inline blank slot visually with `#1899D6` bold text and highlights the selected chip.
  - Keyboard `1`–`4` picks option; `Enter` submits.
- **TS Interface:** `{ type: 'fill_in_blank'; option_id: number }`
- **DB Representation:** `exercises.prompt_text` contains `_____` placeholder; `exercise_options` holds choices with `is_correct = 1` on the target word.
- **Edge Cases:** Prevent submitting before an option fills the blank; render English translation hint beneath the sentence for learner clarity.

---

## 5. Type the Answer (`type_answer`)

- **Component Anatomy:**
  - Prompt sentence + optional speaker button.
  - Large rounded textarea (`background: #F7F7F7`, `border: 2px solid #E5E5E5`, `border-radius: 12px`, `padding: 16px`, `font-size: 18px`, `min-height: 120px`, focus border `#84D8FF` + `#FFFFFF` bg).
  - Below textarea: clickable **Spanish accent helper bar** (`á`, `é`, `í`, `ó`, `ú`, `ü`, `ñ`, `¿`, `¡`) that inserts characters at the cursor position so English-keyboard evaluators can type accents effortlessly!
- **Interaction Flow & States:**
  - Typing >= 1 non-whitespace character activates `"CHECK"`.
  - `Enter` (without `Shift`) submits answer; `Shift+Enter` inserts newline if needed.
- **TS Interface:** `{ type: 'type_answer'; text: string }`
- **DB Representation:** `exercises.accepted_answers_json` stores array of valid answer variants (e.g., `["Un café, por favor", "Un café por favor"]`).
- **Backend Normalization & Validation Strategy (`validator_service.py`):**
  1. Unicode NFC normalization → lowercase → collapse multiple spaces → strip punctuation (`.,!?¡¿'"`).
  2. Exact normalized match against any string in `accepted_answers_json` → **Correct**.
  3. Accent-stripped (`NFKD` diacritic removal) match → **Correct** with gentle hint `"Pay attention to the accents!"` (matching Duolingo behavior).
  4. Levenshtein distance `<= 1` on strings `>= 5` chars → **Correct** with `"You have a small typo"` feedback note.
  5. Otherwise → **Incorrect** (`hearts -= 1`), display canonical `accepted_answers[0]`.
