# Xavier Neal | Critical facilities portfolio

[Website](https://xavier-neal.github.io/) | [Technical work samples](https://github.com/xavier-neal/critical-facilities-engineering-portfolio) | [Resume](https://xavier-neal.github.io/resume/)

The site pairs a power and cooling simulation with an electrical drawing study, a chiller outage exercise and an interactive operator round. All simulated readings and timings are illustrative.

## Local development

Use Node 26 and npm. Run npm ci, then npm run dev. Run npm run build and npm run preview to check production output. Pushes to main deploy through GitHub Pages.

## Updating the portfolio

Edit src/data/profile.ts for training, jobs, education and links. Keep public/xavier-neal-resume.pdf synchronized with the resume page. When changing the synthetic readings in Rounds.astro, update OPS-001 in the work sample repository as well.
