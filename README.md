# ASDA Lab: learn statistics by running it

Fifteen interactive statistics labs, the course's ten final-project datasets worked end to end, and six data stories, built while taking Johns Hopkins course 413/613 *Applied Statistics & Data Science I* (Fall 2026, Prof. Suryanarayana Maddu). Open it, move a slider, and watch the mathematics respond.

**Live site:** https://sahiljangra12.github.io/asda-course-portfolio/

## What is here

- **15 labs, in learning order.** Each has the idea in plain words with its formula, a live experiment, three missions to try and one question to check yourself: binomial, random variables in NHANES data, earthquakes and the Poisson, the central limit theorem, hypothesis tests, Poisson maximum likelihood, S&P 500 returns, the bootstrap, Bayesian updating, the 2D Gaussian, simple and multiple regression with ridge, bias-variance with cross-validation, ridge against lasso (paths, sparsity and the L1 diamond, Lecture 17), and logistic regression with a hidden layer for XOR (Lecture 18).
- **Lectures.** All 18 lectures in seven modules, each summarised in my own words with its key formula.
- **Datasets.** All ten final-project datasets from the course page (P01 Concrete, P02 Airfoil, P03 Air Quality, P04 Hillstrom, P05 Online Retail, P06 Project STAR, P07 Auto MPG, P08 Digits, P09 Kepler, P10 Stanford Bunny) plus the Lecture 16 Office data. Each has the story, key facts, the course methods used and two or three interactive analyses (A/B tests, bootstrap, Bayesian posteriors, regression with ridge and lasso chosen by cross-validation, logistic regression, the CLT, covariance ellipses).
- **6 data stories.** NHANES, Prussian horse kicks, Michelson's speed of light, Palmer penguins, diabetes progression and iris.

## How it works

Plain HTML, CSS and JavaScript with no build step and no charting library.

| File | Purpose |
|---|---|
| `docs/assets/js/stats.js` | Distributions, seeded random numbers, least squares, ridge, t quantiles |
| `docs/assets/js/charts.js` | SVG chart helper with hover tooltips |
| `docs/assets/js/labs.js` | The fifteen labs |
| `docs/assets/js/ml.js` | Lasso (coordinate descent), ridge, K-fold CV, logistic regression (Newton/IRLS), a small neural network |
| `docs/assets/js/datasets.js` | The eleven dataset pages |
| `docs/assets/data/*.json` | Compact data files built by `analysis/build_datasets.py` |
| `docs/assets/js/learn.js` | The idea, missions and quiz for each lab |
| `docs/assets/js/reports.js` | The six reports; every figure in the text is computed from the data |
| `docs/assets/js/data.js` | The eight datasets |

The course notebooks are in Python. Their analyses are re-implemented here in JavaScript and were checked against the notebook outputs (for example, the penguin regression gives intercept -5780.83 g and slope 49.69 g/mm, and the ten-predictor diabetes model matches every coefficient and standard error).

To rebuild the dataset files, put the original downloads in `analysis/raw/` (see `analysis/SOURCES.md`) and run `python3 analysis/build_datasets.py`.

To run locally: `python3 -m http.server` in the `docs` folder, then open http://localhost:8000.

## Credits

The course, its choice of examples and its datasets are Prof. Maddu's. Lecture notes, assignments, solutions and exams belong to the course and are not included in this repository.

Data: CDC/NCHS NHANES 2017-2018 (used unweighted); Bortkiewicz's horse-kick data; Michelson (1879); Palmer penguins (Gorman, Williams and Fraser, 2014); diabetes (Efron et al., 2004, via scikit-learn); iris (Fisher, 1936); USGS earthquake catalogue (magnitude 6.85+, 1900-2025, downloaded 21 Nov 2026); S&P 500 daily closes from FRED (2 Jan 2024 to 5 Oct 2026). KaTeX (MIT), Barlow (SIL OFL).
