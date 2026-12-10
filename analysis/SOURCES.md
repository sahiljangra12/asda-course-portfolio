# Dataset sources

`build_datasets.py` reads these files from `analysis/raw/` (not committed) and writes `docs/assets/data/*.json`.
Each was downloaded on 9–10 December 2026 from the URL the course starter notebook uses.

| File in `raw/` | Dataset | Source |
|---|---|---|
| `concrete.csv` | P01 Concrete compressive strength | Yeh (1998), UCI ML Repository 165 (CC BY 4.0); copy used by the final project (Rdatasets `modeldata::concrete`, identical) |
| `airfoil.zip` | P02 NASA airfoil self-noise | https://archive.ics.uci.edu/static/public/291/airfoil+self+noise.zip |
| `air_quality.zip` | P03 Air quality | https://archive.ics.uci.edu/static/public/360/air+quality.zip |
| `hillstrom.csv` | P04 Hillstrom email experiment | https://raw.githubusercontent.com/AdityaDabrase/ab-testing-email-marketing/main/data/raw/hillstrom.csv |
| `online_retail.zip` | P05 Online retail | https://archive.ics.uci.edu/static/public/352/online+retail.zip |
| `STAR.csv` | P06 Project STAR | https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/AER/STAR.csv |
| `auto-mpg.data` | P07 Auto MPG | https://archive.ics.uci.edu/ml/machine-learning-databases/auto-mpg/auto-mpg.data |
| (scikit-learn) | P08 Handwritten digits | `sklearn.datasets.load_digits` |
| `kepler_koi_cumulative.csv` | P09 Kepler objects of interest | NASA Exoplanet Archive TAP: `SELECT kepid, kepoi_name, koi_disposition, koi_period, koi_depth, koi_duration, koi_prad, koi_steff, koi_kepmag, koi_model_snr, koi_impact, koi_teq FROM cumulative` |
| `bunny.tar.gz` | P10 Stanford bunny | https://graphics.stanford.edu/pub/3Dscanrep/bunny.tar.gz |
| `schrute.csv`, `office_ratings.csv` | The Office (Lecture 16) | https://github.com/bradlindblad/schrutepy (data/schrute.csv); TidyTuesday 2020-03-17 office_ratings.csv |
