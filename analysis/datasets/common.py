"""Helpers shared by the dataset scripts."""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from asda import plotstyle as ps  # noqa: E402
from asda import stats_tools as st  # noqa: E402
from asda.report_io import FIGS, Numbers, rnd  # noqa: E402

ps.apply()


def fig_path(key, name):
    return str(FIGS / f"{key}_{name}")


def penalized_path(Z, y, kind, lams):
    """Coefficient path for ridge or lasso on standardised Z (lecture objective: RSS + lam * penalty)."""
    out, warm = [], None
    for lam in lams:
        if kind == "ridge":
            b0, b = st.ridge(Z, y, lam)
        else:
            b0, b = st.lasso(Z, y, lam, beta_init=warm)
            warm = b
        out.append(b)
    return np.array(out)


def cv_penalized(X, y, kind, lams, K=5, rng=0, groups=None):
    """K-fold CV MSE (and SE across folds) of ridge/lasso/OLS along a lambda grid; scaling inside folds."""
    folds = st.kfold_indices(len(y), K, rng=rng, groups=groups)
    fold_mse = np.zeros((len(lams), K))
    for k, te in enumerate(folds):
        tr = np.setdiff1d(np.arange(len(y)), te)
        Ztr, Zte, _, _ = st.standardize(X[tr], X[te])
        warm = None
        for i, lam in enumerate(lams):
            if kind == "ridge":
                b0, b = st.ridge(Ztr, y[tr], lam)
            else:
                b0, b = st.lasso(Ztr, y[tr], lam, beta_init=warm, tol=1e-6, max_iter=3000)
                warm = b
            fold_mse[i, k] = np.mean((y[te] - b0 - Zte @ b) ** 2)
    sizes = np.array([len(f) for f in folds])
    mse = (fold_mse * sizes).sum(1) / sizes.sum()
    se = fold_mse.std(1, ddof=1) / np.sqrt(K)
    return mse, se


def one_se(lams, mse, se):
    """Index of the best lambda and of the largest lambda within one SE of the best."""
    b = int(np.argmin(mse))
    ok = np.flatnonzero(mse <= mse[b] + se[b])
    return b, int(ok[np.argmax(np.asarray(lams)[ok])])


def holdout_groups(groups, frac=0.2, rng=0):
    """Split whole groups into train/test (test share ~frac)."""
    rng = np.random.default_rng(rng)
    g = np.unique(groups)
    test_g = rng.choice(g, size=int(round(frac * len(g))), replace=False)
    te = np.isin(groups, test_g)
    return np.flatnonzero(~te), np.flatnonzero(te)


def rmse(a, b):
    return float(np.sqrt(np.mean((np.asarray(a) - np.asarray(b)) ** 2)))


def pct(x, d=1):
    return f"{100 * x:.{d}f}"
