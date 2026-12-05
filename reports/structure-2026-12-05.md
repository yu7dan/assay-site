# Subnet structure report — 2026-12-05

What changed in the paid set of every Bittensor subnet the recorder reads, since the first observation. Produced by `assay history`; every number below is a recorded measurement, not an estimate.

## Coverage

- **133 of 133** subnets the chain listed at the newest pass
- **132** subnets with enough history to read
- **1** subnet still below three observations: 133 (signet, 1 point)
- observation window: 2026-11-28T16:04Z → 2026-12-05T10:27Z (6.8 days at the widest)
- block window: 9,604,793 → 9,655,187 — the earliest first block and the latest last block, at both ends of every series
- panel window: 2026-12-05T10:10Z → 2026-12-05T10:27Z (0.0 days, blocks 9,654,665 → 9,655,187) — the 133 reads inside the passes that read the panel as it stands now; the store's window above is wider because it also counts reads a narrower record took
- chain: `finney` on 777 of 899 reads; the other 122 predate the field
- **899** chain reads, one per line of the JSONL store — 133 in the 1 full pass, 766 in the earlier records
- **1 pass** of 133 subnets

Which subnets these are: the registered subnets with the most neurons on the chain — netuid 0, the root, excluded — 133 of them at the newest pass. The ranking is size, not anything this project thinks looks interesting, and the same rule picks the panel on every pass.

The chain listed 133 non-root subnets when that pass ranked the panel, and the panel is all of them: this store covers the whole network as the chain reported it.

All 133 subnets were read on every one of the 1 full pass — the panel has not lost or gained a member.

13 earlier records, narrower than the panel, also read 132 panel members (all but 133), so those series start before the panel's first pass. The panel's own window is the full-pass one under Coverage; the store's is the wider number, and the difference is these records.

A subnet that leaves the top set stops being observed until it returns. It stays in the store and is counted here rather than being dropped, because a panel that silently discards its dropouts is not a longitudinal record.

## Moving

| netuid | subnet | pts | days | blocks | paid miners | Δ | top-1 | Δ | top-1 over the window | paid count, read by read | reading |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 55 | NIOME | 5 | 1.8 | 9,641,875 → 9,655,139 | 1 → 0 | -1 | — → — | — | — | 1 · 1 · 1 · 0 · 0 | stopped paying miners |
| 76 | Ormas | 5 | 1.8 | 9,641,888 → 9,655,149 | 5 → 0 | -5 | 47.9% → — | — | 47.9%–50.2% (4 of 5 reads) | 5 · 2 · 2 · 2 · 0 | stopped paying miners |
| 8 | Vanta | 14 | 6.8 | 9,604,809 → 9,655,109 | 18 → 17 | -1 | 8.7% → 98.3% | +89.6% | 7.0%–98.3% | 18 · 18 · 18 · 18 · 18 · 18 · 18 · 17 · 18 · 18 · 18 · 18 · 15 · 17 | supply base narrowing on both measures |
| 102 | ConnitoAI | 5 | 1.8 | 9,641,953 → 9,655,164 | 28 → 3 | -25 | 3.6% → 33.3% | +29.8% | 3.6%–33.3% | 28 · 28 · 28 · 3 · 3 | supply base narrowing on both measures |
| 77 | Liquidity | 5 | 1.8 | 9,641,888 → 9,655,149 | 10 → 7 | -3 | 25.5% → 42.7% | +17.2% | 22.3%–42.7% | 10 · 10 · 10 · 11 · 7 | supply base narrowing on both measures |
| 97 | Ingot | 5 | 1.8 | 9,641,900 → 9,655,159 | 3 → 2 | -1 | 33.3% → 50.0% | +16.7% | 33.3%–50.0% | 3 · 2 · 2 · 2 · 2 | supply base narrowing on both measures |
| 85 | Vidaio | 5 | 1.8 | 9,641,894 → 9,655,153 | 4 → 3 | -1 | 40.0% → 50.0% | +10.0% | 40.0%–50.0% | 4 · 4 · 4 · 4 · 3 | supply base narrowing on both measures |
| 64 | Chutes | 6 | 6.8 | 9,604,793 → 9,655,142 | 13 → 11 | -2 | 18.8% → 26.5% | +7.7% | 18.8%–26.5% | 13 · 11 · 10 · 10 · 11 · 11 | fewer paid miners |
| 92 | REAX | 5 | 1.8 | 9,641,898 → 9,655,156 | 240 → 229 | -11 | 30.7% → 23.7% | -7.0% | 23.7%–37.9% | 240 · 239 · 239 · 210 · 229 | fewer paid miners |
| 117 | everyframe.studio | 5 | 1.8 | 9,641,988 → 9,655,178 | 23 → 18 | -5 | 13.8% → 20.5% | +6.7% | 13.8%–26.3% | 23 · 22 · 22 · 18 · 18 | fewer paid miners |
| 50 | Synth | 5 | 1.8 | 9,641,870 → 9,655,137 | 92 → 88 | -4 | 14.1% → 19.1% | +5.0% | 14.1%–19.1% | 92 · 94 · 94 · 83 · 88 | fewer paid miners |
| 15 | ORO | 13 | 6.0 | 9,611,786 → 9,655,116 | 78 → 74 | -4 | 94.2% → 95.3% | +1.2% | 93.6%–95.4% | 78 · 81 · 73 · 75 · 74 · 76 · 76 · 81 · 81 · 86 · 86 · 75 · 74 | fewer paid miners |
| 38 | ChronoLLM | 5 | 1.8 | 9,641,861 → 9,655,130 | 8 → 7 | -1 | 47.5% → 47.0% | -0.6% | 47.0%–47.5% | 8 · 7 · 7 · 7 · 7 | fewer paid miners |
| 6 | Numinous | 13 | 6.0 | 9,611,780 → 9,655,108 | 162 → 143 | -19 | 7.2% → 7.7% | +0.5% | 7.2%–8.9% | 162 · 154 · 155 · 152 · 151 · 142 · 144 · 144 · 144 · 138 · 138 · 138 · 143 | fewer paid miners |
| 24 | ms.computer | 13 | 6.0 | 9,611,770 → 9,654,665 | 978 → 938 | -40 | 0.7% → 0.3% | -0.4% | 0.3%–3.2% | 978 · 957 · 943 · 951 · 867 · 942 · 884 · 932 · 932 · 905 · 905 · 814 · 938 | fewer paid miners |
| 83 | CliqueAI | 5 | 1.8 | 9,641,892 → 9,655,152 | 235 → 233 | -2 | 1.6% → 1.8% | +0.2% | 1.3%–1.8% | 235 · 236 · 236 · 234 · 233 | fewer paid miners |
| 39 | Kokoah | 5 | 1.8 | 9,641,862 → 9,655,131 | 10 → 8 | -2 | 34.9% → 35.0% | +0.2% | 34.9%–35.5% | 10 · 10 · 10 · 11 · 8 | fewer paid miners |
| 13 | Data Universe | 13 | 6.0 | 9,611,785 → 9,655,115 | 241 → 232 | -9 | 0.5% → 0.6% | +0.1% | 0.4%–0.6% | 241 · 239 · 240 · 238 · 238 · 234 · 242 · 242 · 242 · 243 · 243 · 244 · 232 | fewer paid miners |
| 101 | Tag101 | 5 | 1.8 | 9,641,906 → 9,655,163 | 243 → 241 | -2 | 0.6% → 0.6% | 0.0% | 0.6%–0.6% | 243 · 241 · 241 · 240 · 241 | fewer paid miners |
| 123 | MANTIS | 5 | 1.8 | 9,641,964 → 9,655,172 | 235 → 234 | -1 | 5.5% → 5.5% | 0.0% | 5.4%–5.5% | 235 · 235 · 235 · 236 · 234 | fewer paid miners |
| 96 | Verathos | 5 | 1.8 | 9,641,900 → 9,655,158 | 13 → 13 | +0 | 24.7% → 48.0% | +23.3% | 24.7%–48.0% | 13 · 13 · 13 · 13 · 13 | more concentrated |
| 18 | Zeus | 13 | 6.0 | 9,611,776 → 9,654,666 | 33 → 33 | +0 | 41.6% → 64.9% | +23.3% | 32.5%–65.3% | 33 · 33 · 33 · 33 · 33 · 32 · 32 · 32 · 32 · 31 · 31 · 31 · 33 | more concentrated |
| 25 | UR | 13 | 6.0 | 9,611,791 → 9,655,122 | 9 → 20 | +11 | 25.4% → 70.1% | +44.7% | 25.4%–70.3% | 9 · 9 · 9 · 10 · 11 · 11 · 11 · 11 · 11 · 11 · 11 · 11 · 20 | mixed — more miners, but more concentrated |
| 1 | Apex | 13 | 6.0 | 9,611,776 → 9,654,666 | 2 → 3 | +1 | 70.1% → 42.1% | -28.0% | 35.1%–70.1% | 2 · 2 · 2 · 3 · 3 · 3 · 4 · 3 · 3 · 3 · 3 · 3 · 3 | supply base widening |
| 2 | DaniLabs | 13 | 6.0 | 9,611,776 → 9,654,666 | 3 → 15 | +12 | 33.6% → 6.7% | -26.9% | 6.3%–50.5% (12 of 13 reads) | 3 · 3 · 2 · 2 · 10 · 0 · 11 · 11 · 11 · 11 · 11 · 16 · 15 | supply base widening |
| 61 | RedTeam | 5 | 1.8 | 9,641,878 → 9,655,141 | 6 → 26 | +20 | 44.9% → 25.1% | -19.9% | 21.3%–44.9% | 6 · 17 · 17 · 17 · 26 | supply base widening |
| 7 | Tensorader | 8 | 3.5 | 9,628,928 → 9,655,109 | 24 → 129 | +105 | 22.7% → 5.7% | -17.1% | 5.1%–22.7% | 24 · 55 · 78 · 78 · 85 · 85 · 103 · 129 | supply base widening |
| 28 | SayGM | 13 | 6.0 | 9,611,792 → 9,655,124 | 120 → 129 | +9 | 22.7% → 7.1% | -15.6% | 6.4%–45.4% | 120 · 120 · 114 · 113 · 120 · 127 · 121 · 126 · 126 · 134 · 134 · 124 · 129 | supply base widening |
| 114 | bitts.io | 5 | 1.8 | 9,641,960 → 9,655,170 | 45 → 66 | +21 | 53.3% → 42.7% | -10.5% | 42.7%–53.3% | 45 · 57 · 57 · 63 · 66 | supply base widening |
| 132 | kitani | 5 | 1.8 | 9,641,993 → 9,655,179 | 45 → 128 | +83 | 13.4% → 6.0% | -7.5% | 6.0%–13.4% | 45 · 65 · 65 · 92 · 128 | supply base widening |
| 118 | Ditto | 5 | 1.8 | 9,641,962 → 9,655,171 | 8 → 10 | +2 | 40.1% → 35.0% | -5.1% | 35.0%–40.1% | 8 · 8 · 8 · 10 · 10 | supply base widening |
| 127 | Zils | 5 | 1.8 | 9,641,985 → 9,655,176 | 5 → 6 | +1 | 29.0% → 24.7% | -4.3% | 24.7%–29.0% | 5 · 5 · 5 · 5 · 6 | supply base widening |
| 81 | Reliquary | 5 | 1.8 | 9,641,891 → 9,655,151 | 20 → 63 | +43 | 13.0% → 10.4% | -2.6% | 10.4%–56.4% | 20 · 9 · 9 · 42 · 63 | supply base widening |
| 56 | Gradients | 5 | 1.8 | 9,641,876 → 9,655,140 | 8 → 8 | +0 | 44.9% → 36.8% | -8.1% | 36.8%–44.9% | 8 · 8 · 8 · 8 · 8 | less concentrated |
| 106 | Nodexo | 5 | 1.8 | 9,641,956 → 9,655,167 | 6 → 6 | +0 | 62.6% → 56.9% | -5.7% | 53.8%–62.6% | 6 · 6 · 6 · 6 · 6 | less concentrated |
| 4 | Targon | 13 | 6.0 | 9,611,780 → 9,655,107 | 2 → 2 | +0 | 71.5% → 68.2% | -3.3% | 68.2%–71.5% (12 of 13 reads) | 2 · 2 · 2 · 2 · 2 · 2 · 2 · 2 · 2 · 2 · 2 · 1 · 2 | less concentrated |
| 11 | TrajectoryRL | 13 | 6.0 | 9,611,783 → 9,655,112 | 0 → 6 | +6 | — → 42.6% | — | 42.0%–75.1% (11 of 13 reads) | 0 · 0 · 2 · 2 · 2 · 2 · 2 · 2 · 2 · 4 · 4 · 5 · 6 | more paid miners, no share to compare against |
| 14 | Cacheon | 13 | 6.0 | 9,611,786 → 9,655,116 | 0 → 3 | +3 | — → 50.4% | — | 50.4%–93.4% (9 of 13 reads) | 0 · 2 · 1 · 3 · 2 · 3 · 3 · 1 · 1 · 3 · 3 · 2 · 3 | more paid miners, no share to compare against |
| 49 | Nepher Robotics | 5 | 1.8 | 9,641,869 → 9,655,136 | 1 → 2 | +1 | — → 95.2% | — | 95.2%–95.2% (1 of 5 reads) | 1 · 1 · 1 · 1 · 2 | more paid miners, no share to compare against |
| 70 | Fugal | 5 | 1.8 | 9,641,990 → 9,655,180 | 0 → 1 | +1 | — → — | — | — | 0 · 1 · 1 · 1 · 1 | more paid miners, no share to compare against |
| 84 | Soren | 5 | 1.8 | 9,641,893 → 9,655,152 | 0 → 6 | +6 | — → 90.9% | — | 90.9%–94.4% (2 of 5 reads) | 0 · 0 · 0 · 2 · 6 | more paid miners, no share to compare against |
| 91 | cascade | 5 | 1.8 | 9,641,896 → 9,655,155 | 1 → 2 | +1 | — → 94.1% | — | 94.1%–94.1% (1 of 5 reads) | 1 · 1 · 1 · 1 · 2 | more paid miners, no share to compare against |
| 110 | Green Compute | 5 | 1.8 | 9,641,958 → 9,655,168 | 0 → 4 | +4 | — → 59.8% | — | 59.8%–59.8% (1 of 5 reads) | 0 · 0 · 0 · 0 · 4 | more paid miners, no share to compare against |
| 129 | Microtensor | 5 | 1.8 | 9,641,988 → 9,655,179 | 0 → 7 | +7 | — → 28.6% | — | 28.6%–30.0% (2 of 5 reads) | 0 · 0 · 0 · 8 · 7 | more paid miners, no share to compare against |
| 131 | Unidroid | 3 | 1.3 | 9,645,693 → 9,655,187 | 0 → 1 | +1 | — → — | — | — | 0 · 1 · 1 | more paid miners, no share to compare against |

## Unchanged

18 subnet(s) finished the window with the same paid count they started it with, and a top-1 share the reading calls no direction: 71 (Leadpoet), 116 (Carbon), 34 (Yugos), 19 (blockmachine), 51 (lium.io), 125 (Refinery), 30 (Endure Network), 12 (Horde), 32 (ItsAI), 82 (Noah), 107 (Minos), 5 (Hone), 3 (Teutonic), 37 (Aurelius), 53 (engy), 63 (Enigma), 108 (ChipForge), 111 (Claims).

17 subnet(s) gained paid miners while the share held inside that range — the count moved and the structure did not: 88 (Investing) 49 → 53, 41 (Almanac) 110 → 151, 89 (InfiniteQuant) 29 → 31, 42 (CADmind) 5 → 7, 67 (Harnyx) 122 → 129, 124 (Swarm) 9 → 11, 105 (Beam) 159 → 162, 45 (AlphaRidge.ai) 198 → 231, 79 (MVTRX) 244 → 248, 75 (Hippius) 41 → 65, 54 (Yanez) 79 → 85, 22 (Desearch) 243 → 246, 80 (OpenRoboto) 21 → 23, 62 (Ridges) 39 → 40, 31 (rec4ll) 245 → 250, 33 (ReadyAI) 245 → 246, 58 (Attune) 56 → 58. They are listed here rather than in the table above because the reading is about structure; the count is in the CSV.

4 subnet(s) moved their paid count by nothing, but at least one end of their window paid fewer than two miners — a share of a set that size is fixed before it is read, so there is no concentration for the reading to call a direction: 17 (404—GEN) paid 1 then 1; 35 (TTedu) paid 1 then 1; 90 (KubeTEE) paid 1 then 1; 121 (sundae_bar) paid 1 then 1.

**7 paid exactly one miner on every read** — 9 (iota), 43 (Graphite), 57 (Roa), 65 (True Performance Network), 66 (conjectures), 68 (NOVA), 120 (Affine). A paid set of one has no concentration to hold: that single UID took the whole miner payout each time, which is what a set of one means rather than something the window measured. The registered count is in the CSV, and that is the number to read beside this one.

**41 more paid no miner at all** — 0 UIDs earned on every read: 10 (Pareton), 16 (bitads), 20 (Witness), 21 (AdTAO), 23 (Trishool), 26 (Pocket), 27 (Komms), 29 (hoτfloaτ), 36 (Weir), 40 (Ralph), 44 (Score), 46 (Instant), 47 (Optia), 48 (Quantum Compute), 52 (Dojo), 59 (agent-arena), 60 (Bitsec.ai), 69 (Herald), 72 (coldev), 73 (Elenost), 74 (Gittensor), 78 (Sentinel), 86 (OnSale), 87 (Provenonce), 93 (Bitcast), 94 (Cathedral), 95 (Actual), 98 (NeverPlayAlone), 99 (Axonry), 100 (Cortex), 103 (Terza Inference), 104 (TAOstatus), 109 (armeni), 112 (THOR), 113 (Elo), 115 (MoirAI), 119 (CapabilityForge Next), 122 (CookingTAO), 126 (Attelier), 128 (ByteLeap), 130 (sha). They are listed separately because stability is the wrong word for them: a subnet whose miner payout is zero on every read has no payout structure to hold, and the zero is the observation.

Of the 132 subnets with enough history to read, 2 stopped paying their miners entirely, 18 held their structure, 17 gained paid miners while the share held, 4 had a window end with no share to compare, 7 paid exactly one miner on every read, 41 paid no miner on any read, 5 narrowed on both measures, 13 paid fewer miners, 2 became more concentrated, 1 paid more miners into a more concentrated set, 9 paid more miners with no earlier share to compare against, 10 widened, 3 became less concentrated. Among the 45 that moved, the paid-set count moved by a median of 3 UIDs, from 0 to 105 — a zero there means the count held while the concentration shifted. How much that means depends on the size of the paid set: one miner joining a set of three is a different event from one miner joining a set of nine hundred, so the counts sit in the table beside the reading. For 26 of the 45 rows the final paid count appears in no earlier read, so the Δ there rests on one observation rather than on the window; the column beside it prints every read, which is what separates a fall across the window from two samples of a count that moves. Over 6.8 days this is not a finding about the network; it becomes one as the window lengthens.

## What a single read would have got wrong

Each of these subnets had a direction earlier in the window that the window has since overturned. Both readings are correct about the reads they were computed from; only the series says which one survived.

- **netuid 77** (Liquidity): after 4 of 5 reads it looked like *supply base widening*. Over the full 1.8 days the reading is *supply base narrowing on both measures*.
- **netuid 18** (Zeus): after 4 of 13 reads it looked like *less concentrated*. Over the full 6.0 days the reading is *more concentrated*.
- **netuid 2** (DaniLabs): after 3 of 13 reads it looked like *supply base narrowing on both measures*. Over the full 6.0 days the reading is *supply base widening*.
- **netuid 28** (SayGM): after 3 of 13 reads it looked like *supply base narrowing on both measures*. Over the full 6.0 days the reading is *supply base widening*.
- **netuid 81** (Reliquary): after 3 of 5 reads it looked like *supply base narrowing on both measures*. Over the full 1.8 days the reading is *supply base widening*.
- **netuid 4** (Targon): after 12 of 13 reads it looked like *supply base narrowing on both measures*. Over the full 6.0 days the reading is *less concentrated*.

This is the reason the tool records instead of sampling. A snapshot cannot be wrong — it has nothing to be wrong about yet.

## How to read this

`paid miners` is the number of UIDs that earned anything in the epoch observed. `top-1` is the largest single supplier's share of that paid set. A paid set shrinking while top-1 rises is the shape a subnet would have if it came to depend on one operator. The longest series here is netuid 8's 14 reads over 6.8 days, and that cannot show that it has.

`top-1` and `Δ` are the first and last read. `top-1 over the window` is every read: the lowest and highest share seen, which is why it can be wider than the pair beside it. Where it is, the subnet's concentration moved in both directions during the window and the delta describes two endpoints rather than a trend.

A word for the direction is only printed when top-1 moves by more than **10 points** between the first and last read, or by more than **2 points** the other way; a smaller movement prints as no direction, and the Δ beside it is still the measured change. The two bands are not the same size, and neither is read from a subnet's code — no subnet defines what "more concentrated" means, so this is the report's own line for when the word is worth printing, stated here so a label can be checked against the numbers next to it. Every read is in the CSV for a reader who would draw that line somewhere else.

A share is only read off a paid set of **two or more miners**. With nobody paid the profile records 0.0 and with exactly one paid miner that miner holds 1.0 — both are arithmetic, not observations about concentration, so those reads print `—` and the window range says how many reads it was taken from. That is why a row can show a paid count that moved and no `Δ` for top-1: the count was measured at both ends and the share was not.

**stopped paying miners** describes the last read, not the distance between two of them: the subnet paid at least one miner earlier in the window, paid none at the last read, and still had miners registered at that read — so the zero is in the payout, not in the read. That separates it from a subnet that paid nobody on every read, which had no miner payout to lose. 2 subnets ended the window that way: netuid 55 (NIOME: 1 paid at an earlier read, 249 miners still registered at the last), netuid 76 (Ormas: 5 paid at an earlier read, 250 miners still registered at the last).

`blocks` is the chain height at those two reads, for that subnet. It is the pair to quote when citing a row: the values beside it were read from the state of the chain at that height, and Coverage's range is the whole panel's, not this subnet's. A side with no recorded block reads `—` rather than borrowing its neighbour's.

`paid count, read by read` is the paid-set count at every read, oldest first — the same values the pair and its `Δ` are two of. It is there because a Δ is one number and does not say how many reads it is made of: `978 → 867` can be a fall that happened over four reads or the gap between two samples of a count that never repeats, and the row showed `-111` either way. Nothing is computed from it here — a reader compares it with the Δ beside it, and with the CSV below.

**This is not investment advice and says nothing about price.** A narrowing supply base is not proof of a defect — the commodity may simply need fewer operators now. A widening one is not a reason to hold anything. Both are observations about structure.

## The data under this page

Every observation this report is computed from is written beside this file, by the same command that wrote it: `series-2026-12-05.csv`, one row per chain read, timestamps in UTC, with its column dictionary in `series-2026-12-05.columns.md`.

A copy of this page that did not travel with those two files can recreate both:

```
assay history --all --csv --out series-2026-12-05.csv
assay history --csv-docs --out series-2026-12-05.columns.md
```

The columns are the measurements themselves, not the readings above. The readings are derived; the CSV is what a reader can check them against.

When Coverage prints two windows, quote the panel window: that is the one the table is computed from, and the store's is only longer because of a narrower earlier record.

A citation of this page should carry the hash of its export, not only its date: series-2026-12-05.csv — 899 rows, last block 9,655,187 — has sha256 0c0d214e6595bf8a3f2d59ec8306db289e41d890950f0ae3a944231412415b2f. The file name carries a day, not a frozen document: re-running the report later the same day rewrites it with the reads that have since arrived, over a window that ends at a later block. A citation of a single number should name the block it was read at instead — every table row prints its own pair — and any copy of the export can be checked against the hash above, without this tool, with: shasum -a 256 series-2026-12-05.csv

### What each column is

| column | meaning |
| --- | --- |
| `netuid` | Subnet id on the network read. |
| `observed_at_utc` | When the metagraph was read, UTC to the minute. |
| `block` | Chain block at that read; empty when the node reported none. |
| `name` | Subnet name as the chain reported it then — not a stable label. |
| `registered_miners` | Miner UIDs registered in the metagraph at that read. |
| `validators` | Validator UIDs in the metagraph at that read. |
| `earning_miners` | Registered miners whose incentive was above zero. |
| `earning_fraction` | earning_miners / registered_miners. |
| `earning_gini` | Gini of incentive across the paid miners only. 0 = those paid split it evenly; 1 = one of them took all of it. This is the column the scan ranks on. |
| `top1_of_earning` | The largest paid miner's incentive / the sum over paid miners. A share of the paid set, not of total emission. With `earning_miners` 0 or 1 the value is fixed by arithmetic — 0.0 and 1.0 respectively — so it is not a reading of concentration; the report prints those as — and the code that computes a range from this column drops them. |
| `incentive_gini_all` | Gini across every registered miner, the idle majority included. Mostly structural — hundreds of registered UIDs earn nothing — so it is context, never a ranking signal. |
| `earning_uids` | Space-separated UIDs of the miners that earned, ascending. |
| `network` | Chain the read came from — `finney`, `test`, or whatever `--network` was given. Empty on rows written before 0.9.13, which did not record it; empty means not recorded, not "mainnet". |
| `pass` | Which recording pass this row was taken in, numbered from 1 oldest first. A pass is one recorder invocation — every read within 20 minutes of the one before it — so the rows sharing a number were read together. A report's panel window comes from the passes that read the whole panel, which is the number of subnets in the widest pass; with this column that is a count over the rows rather than a rule the reader has to infer from minute-round timestamps. |
| `network_subnets` | Non-root subnets the chain listed when this pass ranked its panel — the denominator of every coverage claim. The panel is a prefix of that list, so `network_subnets` equal to the widest pass means the store holds the whole network and a larger number means it does not. Empty on rows taken before 0.9.47 and on passes that read named netuids without ranking the registry: empty means not recorded, never zero. |

The same table prints on its own with `assay history --csv-docs`, so a copy of the CSV does not have to travel with the page that cites it.

_Generated by assay-bittensor 0.9.52 on 2026-12-05 18:27 +0800 (2026-12-05T10:27Z) — the version that wrote this page; the sha256 above is the rows it wrote. Observation times are the recorder's, not a market's._

