"""Unit tests for the functions added for the ASDA Lab dataset analyses."""
import numpy as np
from scipy import stats
from sklearn.linear_model import LogisticRegression

from asda import stats_tools as st

RNG = np.random.default_rng(613)


def test_two_proportion_z_matches_chi_square():
    r = st.two_proportion_z(120, 1000, 90, 1000)
    chi2 = stats.chi2_contingency([[120, 880], [90, 910]], correction=False)
    assert np.isclose(r["z"] ** 2, chi2.statistic)
    assert np.isclose(r["p_value"], chi2.pvalue)
    assert r["ci"][0] < r["diff"] < r["ci"][1]


def test_welch_from_summary_matches_scipy():
    a, b = RNG.normal(1, 2, 80), RNG.normal(0, 1, 50)
    r = st.welch_from_summary(a.mean(), a.var(ddof=1), 80, b.mean(), b.var(ddof=1), 50)
    s = stats.ttest_ind(a, b, equal_var=False)
    assert np.isclose(r["t"], s.statistic) and np.isclose(r["p_value"], s.pvalue)


def test_penalized_logistic_matches_sklearn():
    X = RNG.normal(size=(400, 3))
    y = (RNG.uniform(size=400) < 1 / (1 + np.exp(-(0.5 + X @ [1, -2, 0.5])))).astype(float)
    lam = 4.0
    ours = st.logistic_fit_penalized(st.add_intercept(X), y, lam=lam)
    sk = LogisticRegression(C=1 / lam, tol=1e-12, max_iter=10000).fit(X, y)
    assert np.allclose(ours["beta"], np.r_[sk.intercept_, sk.coef_[0]], atol=1e-5)


def test_weighted_logistic_equals_expanded_data():
    X = np.array([[0.0], [1.0], [2.0]])
    k, n = np.array([3, 10, 20]), np.array([30, 30, 30])
    agg = st.logistic_fit_penalized(st.add_intercept(X), k / n, weights=n)
    Xe = np.repeat(X, n, axis=0)
    ye = np.concatenate([np.r_[np.ones(ki), np.zeros(ni - ki)] for ki, ni in zip(k, n)])
    full = st.logistic_fit(st.add_intercept(Xe), ye)
    assert np.allclose(agg["beta"], full["beta"]) and np.allclose(agg["se"], full["se"])


def test_poisson_dispersion_near_one_for_poisson_data():
    d = st.poisson_dispersion(RNG.poisson(20, 5000))
    assert abs(d["lambda_hat"] - 20) < 0.3 and abs(d["dispersion"] - 1) < 0.06


def test_lognormal_mle_recovers_parameters():
    x = 10 ** RNG.normal(2.4, 0.5, 20000)
    mu, sd = st.lognormal_mle(x)
    assert abs(mu - 2.4) < 0.02 and abs(sd - 0.5) < 0.02


def test_ols_fit_matches_scipy_linregress():
    x = RNG.normal(size=200)
    y = 1 + 2 * x + RNG.normal(size=200)
    f = st.ols_fit(st.add_intercept(x[:, None]), y)
    lr = stats.linregress(x, y)
    assert np.isclose(f["beta"][1], lr.slope) and np.isclose(f["se"][1], lr.stderr)
    assert np.isclose(f["r2"], lr.rvalue ** 2)


def test_cv_mse_of_true_mean_model_is_noise_variance():
    X = np.zeros((3000, 1))
    y = RNG.normal(0, 2, 3000)
    m, se = st.cv_mse(X, y, lambda Xt, yt, Xv: np.full(len(Xv), yt.mean()), K=5, rng=1)
    assert abs(m - 4) < 0.25 and se > 0
