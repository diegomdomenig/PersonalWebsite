---
title: 'Resting Bids on Favourites a Week Before the End: A Simulated Edge in Kalshi Event Contracts'
authors: ['Diego Domenig']
abstract: "One week before a Kalshi market's scheduled end, post a limit bid one cent above the best bid on the favourite side (the side whose mid is at least 50 cents) and hold any fill to settlement. In a simulation on 400 such orders in 261 events (2024–2026, twelve non-game categories), filled bids returned +7.6% per dollar [+3.8, +11.2] after fees with optimistic fills and +7.8% with pessimistic fills. The evidence is weaker than that headline. Only the 2026 estimate differs from zero (+11.9% [+6.2, +16.9], against +4.4% [−1.0, +9.4] in 2024–25); the analysis plan was written after the data existed; and fills are simulated from hourly quotes and the trade tape, not traded. Bids one month out earn less (+3.6%), one day and three months out nothing distinguishable from zero, and longshot-side bids lose (−35.3% at one week). Bids at 95 cents and above earn +2.6% per fill with one loss in 315 fills, but a loss rate of 2.8% would erase that. The source of the return is the price level, not the maker role: favourites are slightly underpriced at one week to one month, and a resting bid avoids the spread and fee that make the same position lose for a taker. Larger fills earn less, so capacity is small. Kalshi's close_time leaks outcomes; horizons must be measured from the scheduled end."
date: 2026-12-14
status: 'working-paper'
pdf: '/papers/resting-bids-on-favourites.pdf'
project: 'prediction-markets'
tags: ['prediction markets', 'market making', 'kalshi']
---

This is the short, results-first version. A longer technical report with full methods and robustness
checks, *Price Level or Maker Role? Horizon, Mispricing and Who Earns in Event Contracts*, and the code
that produces every number are in the
[project repository](https://github.com/diegomdomenig/PredictionMarkets/tree/main/papers/makers-horizon).
