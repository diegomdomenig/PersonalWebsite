---
title: "A Fading Edge: Trading Kalshi's Truth Social Post-Count Markets with a Public Nowcast, and Why Other Public-Data Strategies Lose"
authors: ['Diego Domenig']
abstract: "Kalshi lists weekly ladders on how many Truth Social posts Donald Trump makes, settled on Roll Call's Factbase count. A nowcast built only from public data (the running count plus a negative-binomial projection of the remaining posts from recent posting rates), traded as a taker whenever its probability beats the quote by at least 3¢ after fees, earned +20.5% per dollar risked in the June–December 2026 test period (95% CI +7.7% to +35.5%; 528 one-contract trades in 25 weekly events; wild-cluster p = 0.005, Benjamini–Hochberg q = 0.019 across 19 tests). The evidence is thinner than these numbers suggest. The same rule was flat in the February–May training period (+0.4%); the return fell from +38.5% in the first half of the test period to +8.4% (CI includes zero) in the second; the model's log-loss gain over the market is not significant; the analysis plan was written after the test data existed; and the whole backtest earned $55 at one contract per signal. We describe the strategy in full and estimate that a live test would need about 19 weeks to confirm an edge of the full-test-period size, but more than two years to confirm the late-2026 one. Every other public-data strategy we tested on temperature, gas, company-metric, Polymarket post-count and mention markets lost money or was indistinguishable from zero after adjustment for multiple testing. Kalshi paid the bracket containing the official climate-report value in all but 7 of 15,844 temperature events; the material settlement risks are definitions, revisions and timing."
date: 2026-12-14
status: 'working-paper'
pdf: '/papers/a-fading-edge.pdf'
project: 'prediction-markets'
tags: ['prediction markets', 'nowcasting', 'kalshi']
---

This is the short, results-first version. A longer technical report with full methods, robustness checks
and a settlement audit, and the code for both, are in the
[project repository](https://github.com/diegomdomenig/PredictionMarkets/tree/main/papers/public-settlement).
