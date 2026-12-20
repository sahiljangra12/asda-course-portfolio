# ASDA Lab: learn statistics by running it

Fifteen interactive statistics labs, the course's ten final-project datasets worked end to end, and six data stories, built while taking Johns Hopkins course 413/613 *Applied Statistics & Data Science I* (Fall 2026, Prof. Suryanarayana Maddu). Open it, move a slider, and watch the mathematics respond.

**Live site:** https://sahiljangra12.github.io/asda-course-portfolio/

## What is here

- **15 labs, in learning order.** Each has the idea in plain words with its formula, a live experiment, three missions to try and one question to check yourself: binomial, random variables in NHANES data, earthquakes and the Poisson, the central limit theorem, hypothesis tests, Poisson maximum likelihood, S&P 500 returns, the bootstrap, Bayesian updating, the 2D Gaussian, simple and multiple regression with ridge, bias-variance with cross-validation, ridge against lasso (paths, sparsity and the L1 diamond, Topic 17), and logistic regression with a hidden layer for XOR (Topic 18).
- **Topics.** All 20 course topics in eight modules, including classification metrics, Poisson regression and GLMs (Topic 19) and neural networks as learned features (Topic 20). Each has its own guide: the basics in plain words, key terms, a step-by-step animation that shows the idea, a real-life example you can change (birthday problem, medical screening, election polls, A/B tests, house prices, penguin measurements, batting averages and more), every formula read aloud in words, common mistakes and a check question.
- **Datasets.** All ten final-project datasets from the course page (P01 Concrete, P02 Airfoil, P03 Air Quality, P04 Hillstrom, P05 Online Retail, P06 Project STAR, P07 Auto MPG, P08 Digits, P09 Kepler, P10 Stanford Bunny) plus the Topic 16 Office data. Each page follows a project rubric: a focused research question with why it matters and what the variables can and cannot establish; data understanding (source, unit, variables, choices about missing or unusual data); a playground to chart any variable; two or three interactive analyses, each naming the topic concepts it uses and why; interpretation with uncertainty, validation and limits; and a LaTeX report.
- **Reports.** A LaTeX report for each of P01–P10 (`reports/`, PDFs in `docs/reports/`). Every number in a report is a macro written by the same Python script that writes the site's numbers, so the two agree.
- **Hands-on extras.** Each project page opens with a *predict before you look* challenge (guess a key result, then see it on a number line with the formula explained). P08 has a drawing pad read by ten logistic neurons trained in your browser; P10 has a 3-D bunny you can turn, with its principal axes and 1-SD ellipsoid.
- **Start here.** `#start` is a thirteen-chapter path for someone with no statistics background: each chapter asks a plain question, runs a simulation that answers it, gives one sentence to keep and the words to remember, and offers the same idea in a few lines of Python.
- **Code space.** `#code` and every topic page have a Python cell that runs in the browser (Pyodide and NumPy, vendored in `docs/assets/vendor/pyodide/`), with `hist`, `line`, `scatter`, `bar` and `load("p07")` helpers and one starter program per topic.
- **Films and backdrops.** Every dataset has a narrated short film (`docs/assets/film/`, rendered from `docs/film.html`) and a full-screen animated backdrop (`backdrops.js`). All pictures and animations are drawn in code for this site; there are no stock photographs. The narration is a synthetic voice and the music is generated.
- **Dataset stories.** Every dataset page follows the layout of the group's Hillstrom final-project site: a question for the reader with an animated scene, big key numbers, then numbered steps (the data with its raw rows, explore, the questions with a prediction, the idea as a simulation on the dataset's own data, one step per question with a formal question–method–reasons–solution panel and the live analysis, a check on ourselves, limits, the answer, and how to re-run it), with a step navigator and a Present mode.
- **Simulations.** Every topic has a button-driven simulation in the style of the final-project site (flip, draw, shuffle, resample, train) with live counters underneath, plus the original step-by-step animation as a second tab.
- **Exams.** The three final-exam practice sheets (Topics 1–7, 8–14 and 15–20), rewritten in my own words: True/False parts you answer before revealing a Rule → Apply → Connect justification, written parts with step-by-step solutions, progress saved in the browser, links to each topic, and a list of recurring traps. A written-heavy **mock final** (ten questions of my own, mostly compute-interpret-explain). A guide to **reading plots and tables** (`#exams/reading`): 24 kinds of plot and 17 kinds of table an exam question can be built on, each with how to read it, the reasoning to write and statements to judge; its figures are drawn by `analysis/exam_figures.py`. A printable LaTeX **formulas and tables** sheet (`reports/sheets/`, PDF in `docs/sheets/`).
- **Look and feel.** A light, projector-friendly editorial design (oxblood, forest and ochre on warm paper, Source Serif 4 headings) with a Projector mode (button or P key) for larger type, an animated scene for every dataset drawn in code (real digit scans and the real bunny point cloud), site-wide search (press / or Ctrl+K), a sticky "on this page" bar, animated charts that draw themselves on first view, counters that tween when results change, and reveal-on-scroll; all motion switches off with the system's reduced-motion setting.
- **Concepts.** Every idea used on the dataset pages, with its formula in LaTeX, a plain-words reading, a lab to try it and the datasets that use it.
- **6 data stories.** NHANES, Prussian horse kicks, Michelson's speed of light, Palmer penguins, diabetes progression and iris.

## Learning and practice

The home page lets you compare 10,000 sample averages with a normal curve, adjust the regression line for 342 Palmer penguins and explore Bayes’ rule using a simulated inbox. Choose **Learn** for topic guides or the beginner pathway, **Experiment** for the 15 labs, **Explore** for datasets and stories, **Code** for the Python editor and **Practice** for self-tests and exam preparation.

Each topic includes a prediction, a simulation with live results and a related dataset. Use **Save for comparison** before changing a parameter. The snapshot stays available while the experiment is open. Escape closes the full-screen view. Question buttons prepare a draft with the displayed values in the shared Ask widget. The student decides when to submit it.

The [practice page](https://sahiljangra12.github.io/asda-course-portfolio/#exams) groups 20 lesson checks with 40 additional applications in `questions.js`. The topic grid shows the last result for each question. The 15 lab checks have a separate count. Each set keeps the original answers for its own score, while the review queue reflects the latest attempts across sets and lessons. The three daily questions rotate with the local date. Mixed practice prioritises missed and unseen questions from five distinct topics. Practice papers have their own score and storage.

The [formula notebook](https://sahiljangra12.github.io/asda-course-portfolio/#notebook) uses the 53 expressions in the lessons. Search the index, save formulas, write individual topic notes and export them together as Markdown. Free text stays in form fields and is never interpreted as HTML. Progress, notebook entries and display settings use browser local storage. Clearing site data removes them. Lesson times are estimates.

## How it works

Plain HTML, CSS and JavaScript with no build step and no charting library.

| File | Purpose |
|---|---|
| `docs/assets/js/studio.js` | Navigation, sample means, illustrated topic index and local progress |
| `docs/assets/js/experiments.js` | Predictions, interpretations, comparison tools and contextual questions |
| `docs/assets/js/stats.js` | Distributions, seeded random numbers, least squares, ridge, t quantiles |
| `docs/assets/js/charts.js` | SVG chart helper with hover tooltips |
| `docs/assets/js/labs.js` | The fifteen labs |
| `docs/assets/js/ml.js` | Lasso (coordinate descent), ridge, K-fold CV, logistic regression (Newton/IRLS), a small neural network |
| `docs/assets/js/datasets.js` | The eleven dataset pages and the concept library |
| `docs/assets/js/topics.js` | The 20 topic guides and their interactive examples |
| `docs/assets/js/play.js` | Predict-first challenges, the digit drawing pad and the 3-D bunny viewer |
| `docs/assets/js/fx.js`, `docs/assets/css/fx.css` | Motion and visual layer: background, reveals, tilt, counters, chart entrance |
| `analysis/asda/` | Python estimators (`stats_tools.py`), loaders with documented cleaning, report number writer |
| `analysis/datasets/p01.py`–`p10.py` | One analysis script per dataset: figures, `reports/pXX/numbers.tex` and `docs/assets/data/pXX_results.json` |
| `analysis/tests/` | Unit tests for the estimators, data sanity tests, and `js_check.js` (browser code against Python) |
| `docs/assets/data/*.json` | Compact data files built by `analysis/build_datasets.py` |
| `docs/assets/js/learn.js` | The idea, missions and quiz for each lab |
| `docs/assets/js/reports.js` | The six reports; every figure in the text is computed from the data |
| `docs/assets/js/data.js` | The eight datasets |

The course notebooks are in Python. Their analyses are re-implemented here in JavaScript and were checked against the notebook outputs (for example, the penguin regression gives intercept -5780.83 g and slope 49.69 g/mm, and the ten-predictor diabetes model matches every coefficient and standard error).

To rebuild everything, put the original downloads in `analysis/raw/` (see `analysis/SOURCES.md`), then:

```
python3 analysis/build_datasets.py          # compact data for the site
python3 analysis/datasets/run_all.py        # analyses, figures, report numbers
python3 analysis/exam_figures.py            # figures for the exam reading guide
python3 -m pytest analysis                  # unit and data sanity tests
node analysis/tests/js_check.js             # browser estimators against Python
cd reports/p01 && latexmk -pdf p01.tex      # each report
```

To run locally: `python3 -m http.server` in the `docs` folder, then open http://localhost:8000.

## Credits

The course, its choice of examples and its datasets are Prof. Maddu's. Course notes, assignments, solutions and exams belong to the course and are not included in this repository.

Data: CDC/NCHS NHANES 2017-2018 (used unweighted); Bortkiewicz's horse-kick data; Michelson (1879); Palmer penguins (Gorman, Williams and Fraser, 2014); diabetes (Efron et al., 2004, via scikit-learn); iris (Fisher, 1936); USGS earthquake catalogue (magnitude 6.85+, 1900-2025, downloaded 21 Nov 2026); S&P 500 daily closes from FRED (2 Jan 2024 to 5 Oct 2026). KaTeX (MIT), Barlow and Source Serif 4 (SIL OFL).
