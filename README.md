# Xavier Neal | Critical facilities portfolio

[Website](https://xavierneal.dev/) | [Technical work samples](https://github.com/xavier-neal/critical-facilities-engineering-portfolio) | [Resume](https://xavierneal.dev/resume/)

The site pairs a power and cooling simulation with an electrical drawing study, a chiller outage exercise and an interactive operator round. All simulated readings and timings are illustrative.

## Operations projects

- [Building management simulation](https://xavierneal.dev/operations/) compares five scripted fault cases against baseline readings. Select pump failover and jump to 20 seconds to see restored flow with lost redundancy.
- [Maintenance desk](https://xavierneal.dev/operations/#maintenance) records a snapshot when a ticket opens. Reopening the same active fault selects that ticket. Save notes before changing orders. Records stay in browser storage on the current device. Download the text handoff to keep a copy.
- [Shift cases and training gallery](https://xavierneal.dev/cases/) show the evidence and unresolved questions behind three simulated handoffs.
- [Project overview](https://xavierneal.dev/xavier-neal-projects.pdf) is a one-page PDF with direct links.

The monitoring scenarios use illustrative time series. The service schedule uses simulated historical dates relative to the first session and is independent of the monitor. No real equipment or external work order system is connected.

## Local development

Use Node 26 and npm. Run npm ci, then npm run dev. Run npm run build and npm run preview to check production output. Pushes to main deploy through GitHub Pages.

Run `npm test` to check fault timing, sensor comparisons, maintenance dates and ticket transitions.

## Updating the portfolio

Edit src/data/profile.ts for training, jobs, education and links. Keep public/xavier-neal-resume.pdf synchronized with the resume page. When changing the synthetic readings in Rounds.astro, update OPS-001 in the work sample repository as well.
