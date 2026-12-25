# Research Bot Skill

## 1. When to use it
Run this skill before each trading session, or before reviewing any chart setup on your watched forex pairs. It gives you a sourced news briefing and tells you which pairs are inside a high-impact news window.

## 2. Inputs
- **Watched pairs:** EUR/USD, GBP/USD, USD/JPY (replace with your own watchlist)
- **Check time and timezone:** Current date, time, and UTC offset (for example, Fri Dec 18, 2026 at 08:00 UTC)
- **Free path inputs:** Copy and paste this week's High Importance events from the TradingView Economic Calendar (time, country, importance, actual, forecast, previous) plus 3 real headline links you have already seen.
- **Grok Bot path inputs:** Watched pairs and check time only (Grok Bot reads the public economic calendar and news links itself).

## 3. Steps
1. Read all High Importance economic calendar events for this week affecting any currency in the watched pairs (EUR, USD, GBP, JPY).
2. Gather 3 relevant, real headlines with their exact source URLs. Never invent a headline or a URL.
3. For each currency, write a short lean of `strong`, `weak`, or `neutral` with a one-line reason. Label every lean clearly as `OPINION`.
4. For every High Importance event, calculate a **no-trade window** from **2 hours before** the event time to **2 hours after** the event time.
5. Compare the current check time against every no-trade window. Mark each watched pair as `NO-TRADE WINDOW` if either of its two currencies is inside a window, or `CLEAR` if neither currency is inside a window.

## 4. How to check the result
Before acting on the briefing card (on both the Free Path and the Grok Bot Path):
1. Open the TradingView Economic Calendar (`https://www.tradingview.com/economic-calendar/`) filtered to High Importance for the week.
2. Confirm at least **2 events and their exact times** match the card.
3. Open at least **2 source links** from the card and confirm the summary matches the real page.
4. **Reject any claim that has no source link.** Cross it out and do not use it.

## 5. What to return
Return one fixed briefing card using the exact same labels every day:
- Header: Check date, time, timezone, and watched pairs
- Block 1: High-Impact Events This Week (grouped or tagged by currency)
- Block 2: Three Sourced Headlines (title + source + clickable URL)
- Block 3: Currency Leans (OPINION ONLY: `strong`, `weak`, or `neutral` + short reason)
- Block 4: No-Trade Windows (2 hours before to 2 hours after each high-impact event)
- Block 5: Pair Status (`CLEAR` or `NO-TRADE WINDOW` for each watched pair)
- Footer reminder: Research Bot reads news after it is published and cannot predict a surprise.

## 6. What needs approval
- Research Bot is **read-only**. It never places trades, changes orders, or sends external messages.
- Any decision to skip or take a paper trade based on this briefing requires your own review and approval after completing the calendar and link check.
