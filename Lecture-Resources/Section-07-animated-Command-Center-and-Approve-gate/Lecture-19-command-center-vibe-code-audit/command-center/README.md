# FX Command Center v2 (paper / simulation only)

Companion dashboard for **Forex Automation for Beginners**, Section 7 (L19 and L20).
It reads one file, `desk-packet.json`, produced by the four bots (Research, Scanner,
Strategy, Risk and Sizing) and keeps the final decision with you at the Approve gate.

**Paper money only. You press Approve. Bots never place orders.** Pressing Approve
records a line in the local journal; you then place the trade yourself on
TradingView Paper Trading.

## Files

| File | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The dashboard. No external fonts, scripts or images. |
| `desk-packet.json` | Sample Approve case (CLEAR, PAIR, SETUP 6/6, PASS). The dashboard treats it as a **sample**, so Approve stays locked. Replace it with today's packet. |
| `desk-packet-veto.json` | Sample VETO case (Risk and Sizing Bot returns VETO with a reason). |
| `run_local.py` | Optional launcher: serves this folder on 127.0.0.1 so the page can auto-load the packet. |
| `start_dashboard.bat` | Windows double-click shortcut for `run_local.py`. |

## The daily flow (start here)

1. Open the dashboard and load today's `desk-packet.json` (auto-load, Load Packet or Paste JSON).
2. Press the big **Start Today's Analysis** button. Four steps run one after another. Each step reads one block of the packet and checks it:
   Research Bot block (status, calendar events, headlines), Scanner Bot block (top pair and scores), Strategy Bot block (entry, stop-loss, 2R take-profit and the six checks), Risk and Sizing Bot block (units, guardrails, status).
   The steps read the file. The page does not scan the internet or the economic calendar.
3. **Today's Result: Trade Plan** shows the pair and direction, entry, stop-loss (exit if wrong), take-profit (exit if right) and the position size.
   On a VETO, REDUCE or NO SETUP day it shows **NO TRADE TODAY: Gate Locked** and the exact reason instead.
4. **Approve & Log Paper Trade** writes your decision in the local journal. **Connect to Paper Trade** opens the TradingView handoff window:
   copy-ready ticket values, a **Copy Trade Ticket** button and a link to the TradingView chart for your pair (for example FX:EURUSD).
   You place the paper order yourself. Both buttons stay locked unless the gate is open.

Use the **Light / Dark** button in the top bar to switch the look. Your choice is saved in this browser's local storage.

## Sample packets cannot be approved

The built-in samples (**Sample PASS**, **Sample VETO**, and the fallback Start uses when no packet is loaded) and the two sample files that ship in this folder are marked
**SAMPLE PACKET (Demo Only)**. You can still see the Trade Plan card and watch the gate work, but **Approve & Log Paper Trade** and **Connect to Paper Trade** stay locked.
A packet counts as a sample when its `created` time is the shipped sample time or one of its headlines is "Example headline".
Your own packet from your own bots has its own time and headlines, so it is treated as real.

## Three ways to load a packet

1. **Auto-load (optional Python 3):** double-click `start_dashboard.bat` (or run `python run_local.py`).
   The page opens on 127.0.0.1 and reads `desk-packet.json` from this folder. Press **Refresh Packet** after a new one is saved.
2. **Load Packet:** click it and pick any `desk-packet.json` on your computer.
3. **Paste JSON (Import Packet):** free path. Paste the blocks your free AI chat returned and click **Load Packet** in the window.

Opening `index.html` by double-click works too; browsers do not let a page read other
files on its own, so use Load Packet or Paste JSON in that case.
A Grok Bot routine runs in the cloud, so the `desk-packet.json` it produces is something you save into this folder or paste in; the routine does not write to your drive by itself.

## The packet (schema desk-packet/1)

Header: `schema`, `created`, `path` (free or grok-bot), `paper_only: true`.
Blocks and their status values:

- `research.status` per pair: CLEAR or NO-TRADE WINDOW
- `scanner.status`: PAIR or NO CLEAN TREND
- `strategy.status`: SETUP or NO SETUP, with six checks: trend, pullback, no_window, rr_2, spread, stop_pips_written
- `risk.status`: PASS, REDUCE or VETO, with balance, risk_pct, stop_pips, pip_value_per_unit, units, dollar_risk, effective_leverage, reason

The dashboard refuses a packet that is not valid JSON (it names the line), has
`paper_only` other than true, misses a block, uses an unknown status, or holds a
field that looks like a key, password, account number or trade instruction.

## The Approve gate

Approve turns on only when **all** of these are true:
`paper_only` is true, research is CLEAR for the pair, scanner is PAIR, strategy is
SETUP with all 6 checks true, risk is PASS, and the packet is not a sample. Anything else keeps it locked and shows why.

**REDUCE is not an approval.** The Risk and Sizing Bot returns REDUCE when the size you asked for broke a cap
(1 percent risk per trade, two losing trades per day, 5 : 1 leverage), so it cut the size and wrote the smaller units and the reason.
The gate stays locked on REDUCE. To trade the smaller size, run the Risk and Sizing Bot again with the smaller size as its input, check the new units by hand,
and load the new packet. Approve it only if it returns PASS. Never edit a status value to make the button turn on.

## The journal

Each Approve adds one line with the same columns as the twenty-trade backtest sheet: date, pair, direction (Side), entry, stop, target, stop distance in pips, result in R,
spread cost in R and a note, plus the units you traded. When the paper trade ends, press **TP +2R** or **Stop -1R**, type the spread in pips and add a note.
Spread cost is the spread divided by the stop distance, in R. **Export CSV** saves the journal as a file on your computer. Everything is kept in this browser's local storage only.

## Strategy shown

Daily chart only: 50 MA and 200 MA trend filter, buy limit at the 50 MA after a pullback
(shorts mirror it), stop-loss at the invalidation level, take-profit fixed at 2R.
The candles on the chart are illustrative and drawn around the packet's levels; always
confirm on your own TradingView chart.

## Risk guardrails (what-if sliders)

Units = dollar risk / (stop pips x pip value per unit). 100,000 units = 1.00 lot.
Caps: 1% risk per trade, two losing trades per day, 5 : 1 effective leverage
(position value / balance). The sliders are practice only and never change the packet or the gate.
Drag Risk per trade above 1 percent to see a REDUCE result.

## Code audit (do this before you trust it)

Search the files for: http, fetch, XMLHttpRequest, WebSocket, key, token, password, order, broker.
Some matches are harmless words in the page text or in the packet safety check (for example "order type" on the ticket, "broker" in "never connects to a broker", or the check that refuses a packet containing a field called key or password).
What matters is the code. Expected results in `app.js`:

- `fetch(`: one hit, `fetch("./desk-packet.json")`, a same-folder read used only on 127.0.0.1.
- `http`: two hits, the check that the page runs on the local launcher (`"http:"`) and the one web address in the file, the TradingView chart link
  `https://www.tradingview.com/chart/?symbol=FX:...` that the paper-trade ticket uses. It is only put on a link that opens in a new tab when you click it; the page itself never requests it.
- `XMLHttpRequest` and `WebSocket`: no hits.
- The CSV export builds a file in memory (`Blob`) and saves it to your computer. It sends nothing.
- The launcher binds to 127.0.0.1 only. No other network calls, no keys, no broker code, nothing that sends a trade.
