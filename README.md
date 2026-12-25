# Agentic Forex Trading: Course Resource Guide

Companion resource files for the book **Agentic Forex Trading with Grok Bot AI for Beginners** and the Udemy course **Turbocharged Forex Trading with Grok Bot AI for Beginners**.

Video course on Udemy: [Turbocharged Forex Trading with Grok Bot AI for Beginners](https://www.udemy.com/course/turbocharged-forex-trading-with-grok-bot-ai-for-beginners/?referralCode=D592DCDB16906241333F)

This is the resource guide named in the book and the course. Download these files to follow along and recreate every lecture demo: the course map, worksheets, checklists, glossary pages, the paper trade journal and results calculator, the four bot skill texts, the desk-packet JSON files, the dashboard prompt, and the finished Command Center app.

**How to use the bot files:** save each bot skill text (`*-skill.md`) as that bot's instructions in Grok Bot or your AI chat, fill in the templates and worksheets as you go, record your twenty backtest trades in the journal spreadsheet, and load the sample desk packets into the Command Center to see the PASS and VETO cases.

## How to download

- **Everything at once:** click the green **Code** button at the top of this repository, then **Download ZIP**. Unzip it and open the `Lecture-Resources` folder.
- **One file:** open the lecture folder from the index below, click the file, then click the **Download raw file** button (the download icon at the top right of the file view).
- **One folder:** open the lecture folder and use **Download ZIP** from the Code button while viewing that folder, or download the files one by one.

## How the folders are organized

All files are in [Lecture-Resources/](Lecture-Resources/), with one folder per section and one folder per lecture, in course order:

```
Lecture-Resources/
  Section-01-.../
    Lecture-01-.../
    Lecture-02-.../
  Section-02-.../
    ...
```

Lecture 19 also contains a `command-center` folder with the finished Command Center files already unzipped, so you can open them directly on GitHub. The same files are inside `forex-command-center-local.zip` in that lecture.

To run the Command Center, download the Lecture 19 files, unzip `forex-command-center-local.zip` (or use the `command-center` folder), and follow its `README.md`. On Windows you can double-click `start_dashboard.bat`; otherwise run `python run_local.py`. It runs only on your own computer.

The full file list with byte sizes is in [MANIFEST.md](MANIFEST.md). Checksums are in [md5.txt](md5.txt).

## Index

### [Section-01-Welcome-your-two-paths-and-your-paper-desk](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk): Section 1: Welcome, your two paths and your paper desk

- **[Lecture 1: Welcome to forex with a team of AI bots](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-01-welcome-to-forex-with-a-team-of-ai-bots)**
  - [`welcome-to-forex-with-a-team-of-ai-bots-Course-Map.pdf`](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-01-welcome-to-forex-with-a-team-of-ai-bots/welcome-to-forex-with-a-team-of-ai-bots-Course-Map.pdf): Course map (PDF) (434,415 bytes)

- **[Lecture 2: What you'll learn: the course map](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-02-what-youll-learn-the-course-map)**
  - [`what-youll-learn-the-course-map-Course-Map.pdf`](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-02-what-youll-learn-the-course-map/what-youll-learn-the-course-map-Course-Map.pdf): Course map (PDF) (421,507 bytes)
  - [`what-youll-learn-the-course-map-Course-Map.png`](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-02-what-youll-learn-the-course-map/what-youll-learn-the-course-map-Course-Map.png): Course learning flowchart (PNG) (927,916 bytes)

- **[Lecture 3: AI bots, the free path, the Grok Bot path and the safety rules](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-03-ai-bots-free-path-grok-bot-path-safety-rules)**
  - [`ai-bots-the-free-path-the-grok-bot-path-and-the-safety-rules-Free-versus-Paid-Sheet.pdf`](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-03-ai-bots-free-path-grok-bot-path-safety-rules/ai-bots-the-free-path-the-grok-bot-path-and-the-safety-rules-Free-versus-Paid-Sheet.pdf): Free versus paid sheet (434,471 bytes)
  - [`ai-bots-the-free-path-the-grok-bot-path-and-the-safety-rules-Safety-Rules-Card.pdf`](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-03-ai-bots-free-path-grok-bot-path-safety-rules/ai-bots-the-free-path-the-grok-bot-path-and-the-safety-rules-Safety-Rules-Card.pdf): Safety rules card (433,723 bytes)

- **[Lecture 4: Open TradingView and turn on Paper Trading](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-04-open-tradingview-and-turn-on-paper-trading)**
  - [`open-tradingview-and-turn-on-paper-trading-Setup-Checklist.pdf`](Lecture-Resources/Section-01-Welcome-your-two-paths-and-your-paper-desk/Lecture-04-open-tradingview-and-turn-on-paper-trading/open-tradingview-and-turn-on-paper-trading-Setup-Checklist.pdf): TradingView and Paper Trading setup checklist (436,278 bytes)

### [Section-02-Forex-from-zero](Lecture-Resources/Section-02-Forex-from-zero): Section 2: Forex from zero

- **[Lecture 5: Currency pairs, long and short: how a forex trade works](Lecture-Resources/Section-02-Forex-from-zero/Lecture-05-currency-pairs-long-and-short)**
  - [`currency-pairs-long-and-short-Forex-Glossary.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-05-currency-pairs-long-and-short/currency-pairs-long-and-short-Forex-Glossary.pdf): Forex glossary (420,187 bytes)
  - [`currency-pairs-long-and-short-Long-and-Short-Worked-Examples.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-05-currency-pairs-long-and-short/currency-pairs-long-and-short-Long-and-Short-Worked-Examples.pdf): Long and short worked examples (434,129 bytes)

- **[Lecture 6: Pips and lots: measuring a trade in money](Lecture-Resources/Section-02-Forex-from-zero/Lecture-06-pips-and-lots)**
  - [`pips-and-lots-Pip-Practice-Sheet.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-06-pips-and-lots/pips-and-lots-Pip-Practice-Sheet.pdf): Pip practice sheet (418,045 bytes)
  - [`pips-and-lots-Pip-Value-Table.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-06-pips-and-lots/pips-and-lots-Pip-Value-Table.pdf): Pip value table (417,851 bytes)

- **[Lecture 7: Spreads, brokers and the trading sessions](Lecture-Resources/Section-02-Forex-from-zero/Lecture-07-spreads-brokers-and-sessions)**
  - [`spreads-brokers-and-sessions-Broker-Checklist.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-07-spreads-brokers-and-sessions/spreads-brokers-and-sessions-Broker-Checklist.pdf): Broker checklist (433,851 bytes)
  - [`spreads-brokers-and-sessions-Forex-Glossary.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-07-spreads-brokers-and-sessions/spreads-brokers-and-sessions-Forex-Glossary.pdf): Forex glossary (424,510 bytes)
  - [`spreads-brokers-and-sessions-Session-Clock.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-07-spreads-brokers-and-sessions/spreads-brokers-and-sessions-Session-Clock.pdf): Session clock (418,005 bytes)
  - [`spreads-brokers-and-sessions-Spread-Cost-Calculator.pdf`](Lecture-Resources/Section-02-Forex-from-zero/Lecture-07-spreads-brokers-and-sessions/spreads-brokers-and-sessions-Spread-Cost-Calculator.pdf): Spread cost calculator sheet (434,176 bytes)

### [Section-03-Leverage-charts-and-your-first-paper-trade](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade): Section 3: Leverage, charts and your first paper trade

- **[Lecture 8: Leverage and margin: the double-edged sword](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-08-leverage-and-margin)**
  - [`leverage-and-margin-CIRO-Margin-List.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-08-leverage-and-margin/leverage-and-margin-CIRO-Margin-List.pdf): CIRO margin list (434,265 bytes)
  - [`leverage-and-margin-Forex-Glossary.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-08-leverage-and-margin/leverage-and-margin-Forex-Glossary.pdf): Forex glossary (425,514 bytes)
  - [`leverage-and-margin-Worksheet.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-08-leverage-and-margin/leverage-and-margin-Worksheet.pdf): Leverage and margin worksheet (434,198 bytes)

- **[Lecture 9: Reading charts: candlesticks, trends and two moving averages](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-09-reading-charts)**
  - [`reading-charts-Cheat-Sheet.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-09-reading-charts/reading-charts-Cheat-Sheet.pdf): Chart reading cheat sheet (434,663 bytes)
  - [`reading-charts-Forex-Glossary.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-09-reading-charts/reading-charts-Forex-Glossary.pdf): Forex glossary (428,015 bytes)
  - [`reading-charts-Ten-Practice-Charts.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-09-reading-charts/reading-charts-Ten-Practice-Charts.pdf): Ten practice charts (442,414 bytes)

- **[Lecture 10: Stop-loss, take-profit and your first paper trade](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-10-first-paper-trade)**
  - [`first-paper-trade-Expectancy-Table.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-10-first-paper-trade/first-paper-trade-Expectancy-Table.pdf): Expectancy table (434,160 bytes)
  - [`first-paper-trade-Forex-Glossary.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-10-first-paper-trade/first-paper-trade-Forex-Glossary.pdf): Forex glossary (424,314 bytes)
  - [`first-paper-trade-Journal-Template.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-10-first-paper-trade/first-paper-trade-Journal-Template.pdf): Journal template (PDF) (433,668 bytes)
  - [`first-paper-trade-Trade-Ticket-Worksheet.pdf`](Lecture-Resources/Section-03-Leverage-charts-and-your-first-paper-trade/Lecture-10-first-paper-trade/first-paper-trade-Trade-Ticket-Worksheet.pdf): Leverage and margin worksheet (433,882 bytes)

### [Section-04-Test-before-you-trust-twenty-trade-backtest](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest): Section 4: Test before you trust: a twenty-trade backtest and journal

- **[Lecture 11: Bar Replay: test a rule without seeing the future](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-11-bar-replay)**
  - [`bar-replay-Rule-Checklist-Card.pdf`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-11-bar-replay/bar-replay-Rule-Checklist-Card.pdf): Rule checklist card (433,779 bytes)
  - [`bar-replay-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-11-bar-replay/bar-replay-Step-by-Step-Guide.pdf): Step-by-step guide (434,384 bytes)

- **[Lecture 12: Log twenty trades in a paper trade journal](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-12-paper-trade-journal)**
  - [`paper-trade-journal-Honesty-Rules-Card.pdf`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-12-paper-trade-journal/paper-trade-journal-Honesty-Rules-Card.pdf): Honesty rules card (386,702 bytes)
  - [`paper-trade-journal-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-12-paper-trade-journal/paper-trade-journal-Step-by-Step-Guide.pdf): Step-by-step guide (386,956 bytes)
  - [`paper-trade-journal-template.xlsx`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-12-paper-trade-journal/paper-trade-journal-template.xlsx): Paper trade journal template (spreadsheet) (8,368 bytes)

- **[Lecture 13: Read your results: win rate, average R, drawdown and expectancy](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-13-read-your-results)**
  - [`read-your-results-Decision-Card.pdf`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-13-read-your-results/read-your-results-Decision-Card.pdf): Fail, more-data or move-on decision card (3,604 bytes)
  - [`read-your-results-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-13-read-your-results/read-your-results-Step-by-Step-Guide.pdf): Step-by-step guide (3,335 bytes)
  - [`read-your-results-calculator.xlsx`](Lecture-Resources/Section-04-Test-before-you-trust-twenty-trade-backtest/Lecture-13-read-your-results/read-your-results-calculator.xlsx): Results calculator (spreadsheet) (13,877 bytes)

### [Section-05-Research-Bot-and-Scanner-Bot](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot): Section 5: Research Bot and Scanner Bot

- **[Lecture 14: Research Bot: read the news, the calendar and the mood of the market](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-14-research-bot)**
  - [`research-bot-Calendar-Checking-Card.pdf`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-14-research-bot/research-bot-Calendar-Checking-Card.pdf): Calendar checking card (3,309 bytes)
  - [`research-bot-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-14-research-bot/research-bot-Step-by-Step-Guide.pdf): Step-by-step guide (3,827 bytes)
  - [`research-bot-briefing-card-template.md`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-14-research-bot/research-bot-briefing-card-template.md): Research Bot briefing card template (2,153 bytes)
  - [`research-bot-skill.md`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-14-research-bot/research-bot-skill.md): Research Bot skill text (2,960 bytes)

- **[Lecture 15: Scanner Bot: find pairs in a clean trend](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-15-scanner-bot)**
  - [`scanner-bot-Chart-Check-Card.pdf`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-15-scanner-bot/scanner-bot-Chart-Check-Card.pdf): Chart check card (3,258 bytes)
  - [`scanner-bot-Scoring-Card.pdf`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-15-scanner-bot/scanner-bot-Scoring-Card.pdf): Scanner scoring card (3,880 bytes)
  - [`scanner-bot-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-15-scanner-bot/scanner-bot-Step-by-Step-Guide.pdf): Step-by-step guide (3,228 bytes)
  - [`scanner-bot-skill.md`](Lecture-Resources/Section-05-Research-Bot-and-Scanner-Bot/Lecture-15-scanner-bot/scanner-bot-skill.md): Scanner Bot skill text (3,091 bytes)

### [Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet): Section 6: Strategy Bot, Risk and Sizing Bot and the desk packet

- **[Lecture 16: Strategy Bot: turn a trend into a written trade setup](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-16-strategy-bot)**
  - [`strategy-bot-Rules-Sheet.pdf`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-16-strategy-bot/strategy-bot-Rules-Sheet.pdf): Strategy rules sheet (3,734 bytes)
  - [`strategy-bot-Setup-Card-Template.pdf`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-16-strategy-bot/strategy-bot-Setup-Card-Template.pdf): Setup card template (3,997 bytes)
  - [`strategy-bot-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-16-strategy-bot/strategy-bot-Step-by-Step-Guide.pdf): Step-by-step guide (3,524 bytes)
  - [`strategy-bot-skill.md`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-16-strategy-bot/strategy-bot-skill.md): Strategy Bot skill text (4,086 bytes)

- **[Lecture 17: Risk and Sizing Bot: exact units, pip value and leverage guardrails](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-17-risk-and-sizing-bot)**
  - [`risk-and-sizing-bot-Guardrail-Sheet.pdf`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-17-risk-and-sizing-bot/risk-and-sizing-bot-Guardrail-Sheet.pdf): Guardrail sheet (4,297 bytes)
  - [`risk-and-sizing-bot-Position-Size-Worksheet.xlsx`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-17-risk-and-sizing-bot/risk-and-sizing-bot-Position-Size-Worksheet.xlsx): Position size worksheet (spreadsheet) (6,993 bytes)
  - [`risk-and-sizing-bot-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-17-risk-and-sizing-bot/risk-and-sizing-bot-Step-by-Step-Guide.pdf): Step-by-step guide (4,344 bytes)
  - [`risk-and-sizing-bot-skill.md`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-17-risk-and-sizing-bot/risk-and-sizing-bot-skill.md): Risk and Sizing Bot skill text (3,228 bytes)

- **[Lecture 18: The desk packet: one JSON file that connects the bots to the dashboard](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-18-desk-packet)**
  - [`desk-packet-Field-Reference-Sheet.pdf`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-18-desk-packet/desk-packet-Field-Reference-Sheet.pdf): Desk packet field reference sheet (4,404 bytes)
  - [`desk-packet-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-18-desk-packet/desk-packet-Step-by-Step-Guide.pdf): Step-by-step guide (4,211 bytes)
  - [`desk-packet-sample-pass.json`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-18-desk-packet/desk-packet-sample-pass.json): Sample desk packet: PASS case (1,327 bytes)
  - [`desk-packet-sample-veto.json`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-18-desk-packet/desk-packet-sample-veto.json): Sample desk packet: VETO case (1,427 bytes)
  - [`desk-packet-template.json`](Lecture-Resources/Section-06-Strategy-Bot-Risk-and-Sizing-Bot-desk-packet/Lecture-18-desk-packet/desk-packet-template.json): desk-packet.json template (1,355 bytes)

### [Section-07-animated-Command-Center-and-Approve-gate](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate): Section 7: The animated Command Center and the Approve gate

- **[Lecture 19: Vibe code and audit your animated Command Center](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit)**
  - [`command-center-Code-Audit-Checklist.pdf`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center-Code-Audit-Checklist.pdf): Command Center code audit checklist (85,197 bytes)
  - [`command-center-Dashboard-Description-Prompt.txt`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center-Dashboard-Description-Prompt.txt): Dashboard description prompt (the vibe-coding text) (4,781 bytes)
  - [`command-center-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center-Step-by-Step-Guide.pdf): Step-by-step guide (888,138 bytes)
  - [`forex-command-center-local.zip`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/forex-command-center-local.zip): Finished Command Center app (zip: HTML, CSS, JS, sample packets, local launcher) (39,136 bytes)
  - [`command-center/README.md`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/README.md): Command Center guide: how to run it locally and audit it (7,712 bytes)
  - [`command-center/app.js`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/app.js): Command Center app code (65,386 bytes)
  - [`command-center/desk-packet-veto.json`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/desk-packet-veto.json): Sample desk packet (VETO) used by the dashboard (1,427 bytes)
  - [`command-center/desk-packet.json`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/desk-packet.json): Sample desk packet (PASS) used by the dashboard (1,327 bytes)
  - [`command-center/index.html`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/index.html): Command Center page (open this in your browser) (13,474 bytes)
  - [`command-center/run_local.py`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/run_local.py): Local launcher (Python), serves the dashboard on 127.0.0.1 only (3,014 bytes)
  - [`command-center/start_dashboard.bat`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/start_dashboard.bat): Windows shortcut that starts the local launcher (392 bytes)
  - [`command-center/styles.css`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-19-command-center-vibe-code-audit/command-center/styles.css): Command Center styling (32,984 bytes)

- **[Lecture 20: Run the full pipeline through the Approve gate](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-20-full-pipeline-approve-gate)**
  - [`full-pipeline-Run-Order-Card.pdf`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-20-full-pipeline-approve-gate/full-pipeline-Run-Order-Card.pdf): Full pipeline run-order card (45,886 bytes)
  - [`full-pipeline-Step-by-Step-Guide.pdf`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-20-full-pipeline-approve-gate/full-pipeline-Step-by-Step-Guide.pdf): Step-by-step guide (749,268 bytes)
  - [`full-pipeline-Trade-Journal.xlsx`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-20-full-pipeline-approve-gate/full-pipeline-Trade-Journal.xlsx): Trade journal (spreadsheet, same template as the backtest) (8,368 bytes)
  - [`full-pipeline-demo-pass-packet.json`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-20-full-pipeline-approve-gate/full-pipeline-demo-pass-packet.json): Demo desk packet: PASS / Approve case (1,496 bytes)
  - [`full-pipeline-demo-veto-packet.json`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-20-full-pipeline-approve-gate/full-pipeline-demo-veto-packet.json): Demo desk packet: VETO case (1,511 bytes)

- **[Lecture 21: Congratulations and what to do next](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-21-congratulations-next-steps)**
  - [`congratulations-next-steps-Recap-Card.pdf`](Lecture-Resources/Section-07-animated-Command-Center-and-Approve-gate/Lecture-21-congratulations-next-steps/congratulations-next-steps-Recap-Card.pdf): One-page recap card (45,982 bytes)

Total: 71 resource files, 14,553,274 bytes, in 21 lectures across 7 sections.

## Disclaimer

These materials are for education only and are not financial advice. Everything in this course and book is **paper trading only**: practice with simulated money, and never risk real money on anything you have not tested. Forex trading involves substantial risk of loss. Past or simulated results do not guarantee future results.
