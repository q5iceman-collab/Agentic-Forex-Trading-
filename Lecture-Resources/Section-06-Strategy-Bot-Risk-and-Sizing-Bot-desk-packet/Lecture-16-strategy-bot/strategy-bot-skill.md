# Strategy Bot Skill

## 1. When to use it
Run this skill after Scanner Bot confirms a pair in a clean daily trend (status: PAIR) and before Risk and Sizing Bot calculates position size. Strategy Bot writes the exact pullback trade setup from the rule you backtested, nothing more, so it cannot invent a story.

## 2. Inputs
- **Scanner Bot card:** Confirmed pair, direction (LONG or SHORT), and daily trend check status
- **Research Bot status:** CLEAR or NO-TRADE WINDOW for the confirmed pair
- **Daily chart levels (1D timeframe only):**
  - Current 50-day moving average value
  - Whether price has pulled back to the 50-day moving average
  - Most recent daily swing low (for a LONG) or most recent daily swing high (for a SHORT)
  - Current live spread from the Paper Trading panel
- **Free Path inputs:** Paste Scanner Bot's card plus the daily chart levels above into a free AI web chat alongside this skill.
- **Grok Bot Path inputs:** Provide the Scanner Bot card and date/time; Grok Bot reads the daily levels and builds the setup card.

## 3. Steps
Apply the exact tested daily pullback rule (no extra indicators, no stories):
1. **Long setup (daily chart):**
   - **Entry:** Buy limit at the 50-day moving average's current value after price has pulled back to it.
   - **Invalidation and stop-loss:** Just below the most recent daily swing low.
   - **Stop distance in pips:** Entry minus stop-loss, expressed in pips (for EUR/USD, 1 pip = 0.0001).
   - **Take-profit (2R):** Entry plus twice the stop distance.
2. **Short setup (daily chart, exact mirror):**
   - **Entry:** Sell limit at the 50-day moving average's current value after price has pulled back to it.
   - **Invalidation and stop-loss:** Just above the most recent daily swing high.
   - **Stop distance in pips:** Stop-loss minus entry, expressed in pips.
   - **Take-profit (2R):** Entry minus twice the stop distance.
3. **Run the six-point checklist:**
   1. Trend aligned on the daily chart
   2. Pullback reached the 50-day moving average
   3. No no-trade window (Research Bot CLEAR)
   4. Reward-to-risk is exactly 2 (2R)
   5. Spread is acceptable
   6. Stop distance in pips is written down

## 4. Verification
- Never accept the bot's numbers blindly.
- Open the pair on the daily (1D) chart and draw all three levels yourself: entry, invalidation stop-loss, and 2R take-profit.
- Check the live spread yourself in the Paper Trading panel.
- Compare the setup side by side with a similar trade from your 20-trade backtest journal.

## 5. Output format (Fixed Setup Card)
Return ONLY this fixed setup card with the exact same labels every run:

~~~text
STRATEGY BOT SETUP CARD
Date / Time: [YYYY-MM-DD HH:MM]
Path: [Free Path | Grok Bot Path]
Mode: PAPER TRADING ONLY (Daily 1D Chart)
Pair: [e.g., EUR/USD]
Direction: [LONG | SHORT | NONE]
Status: [SETUP | NO SETUP]

LEVELS (fill if SETUP; write N/A if NO SETUP)
- Entry (Limit at 50-day MA): [price]
- Invalidation / Stop-Loss:   [price]
- Stop Distance (pips):       [number]
- Take-Profit (2R):           [price] ([2x stop distance] pips)
- Live Spread Checked:        [number] pips

SIX-POINT CHECKLIST
1. Trend aligned on daily chart:       [PASS | FAIL]
2. Pullback reached 50-day MA:         [PASS | FAIL]
3. No no-trade window (Research Bot):  [PASS | FAIL]
4. Reward-to-risk exactly 2 (2R):      [PASS | FAIL]
5. Spread acceptable:                  [PASS | FAIL]
6. Stop distance in pips written down: [PASS | FAIL]

Failed Check / Reason (if NO SETUP): [None | plain-English reason]
Human Check: [ ] Levels drawn on 1D chart   [ ] Compared with backtest journal
~~~

## 6. Human approval rule
- A **NO SETUP** answer is a normal and good result. Do not force a trade when any check fails.
- Strategy Bot prepares the written setup only. It never sizes the trade and never places an order.
- After you confirm all three levels on the daily chart, pass the SETUP card to **Risk and Sizing Bot** for exact units and guardrails.
- **Honest reminder:** About 2 out of 3 retail forex customers lose money. Practice on a paper account only.
