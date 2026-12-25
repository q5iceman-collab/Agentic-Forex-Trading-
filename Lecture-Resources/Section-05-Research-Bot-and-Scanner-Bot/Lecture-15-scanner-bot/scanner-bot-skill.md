# Scanner Bot Skill

## 1. When to use it
Run this skill after Research Bot finishes its daily briefing and before Strategy Bot writes any trade plan. Scanner Bot checks all seven major forex pairs against the exact trend lines you tested in your backtest.

## 2. Inputs
- **The seven major pairs:** EUR/USD, GBP/USD, USD/JPY, USD/CHF, AUD/USD, USD/CAD, NZD/USD
- **Research Bot status for each pair:** CLEAR or NO-TRADE WINDOW (from today's Research Bot briefing card)
- **Session and check time:** Current date, time, and session (best liquidity is during the London and New York overlap)
- **Free Path inputs:** Paste each pair's daily chart readings from the TradingView Data Window (last daily close, 50 daily moving average, 200 daily moving average, last two daily swing highs and lows, and current spread), or paste a daily chart screenshot.
- **Grok Bot Path inputs:** The seven major pairs, Research Bot statuses, and check time (Grok Bot gathers the daily readings itself).

## 3. Steps
For each of the seven major pairs, run these exact five checks:
1. **Check 1 (Price vs 50 & 200 Daily MAs):** Price closes above both the 50 and 200 daily moving averages for a long, or below both for a short.
2. **Check 2 (50 MA vs 200 MA):** The 50 daily moving average is above the 200 daily moving average for a long, or below it for a short.
3. **Check 3 (Daily Swing Structure):** The daily chart shows higher highs and higher lows for a long, or lower highs and lower lows for a short.
4. **Check 4 (Research Bot Window):** No active Research Bot no-trade window for that pair (CLEAR).
5. **Check 5 (Low Session Spread):** The pair has a low spread in the current session (for example, at or below 1.5 pips during the London and New York overlap).

Then score each pair out of 5, pick the one clean 5/5 pair with the tightest spread to inspect first, and set the overall status to PAIR or NO CLEAN TREND.

## 4. How to check the result
- **On the Grok Bot Path:** Spot-check at least **2 pairs** against your own daily charts.
- **On both paths:**
  1. Open the top pair on a daily chart.
  2. Confirm price relative to the 50 and 200 daily moving averages.
  3. Draw the last two swing highs and swing lows directly on the chart.
  4. Open the Paper Trading panel and read the **real live spread** yourself, because a bot cannot be trusted with a live quote.
  5. **Golden rule:** If the chart disagrees with the bot, **the chart wins**.

## 5. What to return
Return one fixed Scanner Bot scoring card with the exact same labels every session:
- Header: Check date, time, session, and path used
- 7-pair scoring table: Pair, Direction (Long/Short), Check 1, Check 2, Check 3, Check 4, Check 5, and Score out of 5 (PASS or FAIL for every check)
- Top pair to look at first (or None if no pair qualifies)
- Overall Status: PAIR or NO CLEAN TREND

## 6. What needs approval
- Scanner Bot is **read-only**. It never places trades, modifies orders, or overrides your chart.
- You must confirm the top pair on your live daily chart and Paper Trading panel before handing it to Strategy Bot.
