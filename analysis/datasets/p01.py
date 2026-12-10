"""P01 Concrete: Abrams' law as a linear model on the log scale, and predicting unseen mixtures.

RQ: How much of compressive strength is explained by the water-binder ratio and curing
age, and how accurately can mix composition predict the strength of a mixture never
seen in fitting?
"""
from common import FIGS, Numbers, fig_path, np, ps, st, cv_penalized, one_se, holdout_groups, rmse, rnd, penalized_path
from asda import loaders
import matplotlib.pyplot as plt

KEY = "p01"
d = loaders.concrete()
N = Numbers(KEY)
y_raw = d.compressive_strength.to_numpy()
y = np.log(y_raw)
la = np.log(d.age.to_numpy() / 28)
slag = (d.blast_furnace_slag / (d.cement + d.blast_furnace_slag + d.fly_ash)).to_numpy()
ash = (d.fly_ash / (d.cement + d.blast_furnace_slag + d.fly_ash)).to_numpy()
wb = d.wb.to_numpy()

N.add("NObs", len(d), "{:,}"); N.add("NMix", d.mix.nunique(), "{:,}"); N.add("NMulti", int((d.groupby("mix").size() > 1).sum()), "{:,}")
N.add("NDup", int(d.duplicated().sum()), "{:d}"); N.add("StrMin", y_raw.min(), "{:.1f}"); N.add("StrMax", y_raw.max(), "{:.1f}")
N.add("WBmin", wb.min()); N.add("WBmax", wb.max()); N.add("NAgeTwentyEight", int((d.age == 28).sum()), "{:d}")

# ---------------- held-out mixtures (whole mixtures, ~20%) ----------------
tr, te = holdout_groups(d.mix.to_numpy(), 0.2, rng=413)
N.add("NTrain", len(tr), "{:,}"); N.add("NTest", len(te), "{:,}")

# ---------------- Analysis 1: Abrams' law by OLS ----------------
def design_abrams(idx):
    return np.c_[np.ones(len(idx)), wb[idx], la[idx], la[idx] ** 2, slag[idx], ash[idx]]

A_names = ["Intercept", "w/b", "log(t/28)", "log(t/28)^2", "slag share", "fly-ash share"]
fit = st.ols_fit(design_abrams(tr), y[tr])
b, se, ci = fit["beta"], fit["se"], fit["ci"]
N.add("AbrFitRsq", fit["r2"], "{:.3f}"); N.add("BWB", b[1]); N.add("SeWB", se[1]); N.add("CiWBlo", ci[1, 0]); N.add("CiWBhi", ci[1, 1])
N.add("PctTenth", 100 * (1 - np.exp(0.1 * b[1])), "{:.1f}")
N.add("BSlag", b[4]); N.add("SeSlag", se[4]); N.add("BAsh", b[5]); N.add("SeAsh", se[5])
N.add("Gain", 100 * (np.exp(b[2] * np.log(90 / 28) + b[3] * np.log(90 / 28) ** 2) - 1), "{:.0f}")
N.add("GainSeven", 100 * (1 - np.exp(b[2] * np.log(7 / 28) + b[3] * np.log(7 / 28) ** 2)), "{:.0f}")
# raw-scale comparison (L6 transformation): residual curvature on MPa
fit_raw = st.ols_fit(np.c_[design_abrams(tr)], y_raw[tr])
N.add("RawRsq", fit_raw["r2"], "{:.3f}"); N.add("NNeg", int((fit_raw["fitted"] < 0).sum()), "{:d}")
h = st.hat_diag(design_abrams(tr))
cook = st.cooks_distance(fit["resid"], h, fit["sigma2"], fit["k"])
N.add("MaxCook", cook.max(), "{:.3f}"); N.add("MaxLev", h.max(), "{:.3f}")
N.add("Kappa", st.condition_number(design_abrams(tr)[:, 1:] - design_abrams(tr)[:, 1:].mean(0)), "{:.0f}")
# cluster (mixture) bootstrap for the w/b slope (L9): resample whole mixtures
rng = np.random.default_rng(9)
mix_tr = d.mix.to_numpy()[tr]
uniq = np.unique(mix_tr)
rows = {m: tr[mix_tr == m] for m in uniq}
boot = []
for _ in range(2000):
    pick = np.concatenate([rows[m] for m in rng.choice(uniq, len(uniq))])
    boot.append(np.linalg.lstsq(design_abrams(pick), y[pick], rcond=None)[0][1])
boot = np.array(boot)
lo, hi = st.percentile_ci(boot)
N.add("BootSE", boot.std(ddof=1)); N.add("BootLo", lo); N.add("BootHi", hi)
N.add("SeRatio", boot.std(ddof=1) / se[1], "{:.1f}")

fig, ax = ps.subplots(1, 3, figsize=(11, 3.3))
ax[0].scatter(fit_raw["fitted"], fit_raw["resid"], s=6, alpha=.45, color=ps.BLUE)
ax[0].axhline(0, color=ps.INK2, lw=1); ax[0].set(title="(a) OLS on raw MPa", xlabel="fitted strength (MPa)", ylabel="residual (MPa)")
ax[1].scatter(fit["fitted"], fit["resid"], s=6, alpha=.45, color=ps.BLUE)
ax[1].axhline(0, color=ps.INK2, lw=1); ax[1].set(title="(b) OLS on log strength", xlabel="fitted log strength", ylabel="residual")
z = np.sort(fit["resid"] / np.sqrt(fit["sigma2"] * (1 - h)))
q = st.stats.norm.ppf((np.arange(1, len(z) + 1) - 0.5) / len(z))
ax[2].scatter(q, z, s=6, color=ps.BLUE); ax[2].plot([-3.5, 3.5], [-3.5, 3.5], color=ps.ORANGE, lw=1.2)
ax[2].set(title="(c) Normal Q-Q, log model", xlabel="theoretical quantile", ylabel="studentized residual")
ps.save(fig, fig_path(KEY, "diagnostics"))

fig, ax = ps.subplots(1, 2, figsize=(10, 3.4))
g = np.linspace(0.25, 0.9, 100)
for age, col in [(3, ps.GREY), (7, ps.AQUA), (28, ps.BLUE), (90, ps.ORANGE)]:
    l = np.log(age / 28)
    m = (d.age == age).to_numpy()
    ax[0].scatter(wb[m & (slag + ash == 0)], y_raw[m & (slag + ash == 0)], s=8, color=col, alpha=.5)
    ax[0].plot(g, np.exp(b[0] + b[1] * g + b[2] * l + b[3] * l * l), color=col, label=f"{age} days")
ax[0].set(title="(a) Strength vs water-binder ratio", xlabel="water / binder", ylabel="strength (MPa)"); ax[0].legend()
ax[1].hist(boot, bins=40, color=ps.BLUE, alpha=.8); ax[1].axvline(b[1], color=ps.INK, lw=1.5)
for v in (lo, hi): ax[1].axvline(v, color=ps.ORANGE, ls="--", lw=1.2)
ax[1].set(title="(b) Mixture bootstrap of the w/b slope", xlabel=r"$\hat\beta_{w/b}$ (log MPa per unit)", ylabel="resamples")
ps.save(fig, fig_path(KEY, "abrams"))

# ---------------- Analysis 2: prediction of unseen mixtures ----------------
ing = ["cement", "blast_furnace_slag", "fly_ash", "water", "superplasticizer", "coarse_aggregate", "fine_aggregate"]
Xlin = np.c_[d[ing].to_numpy(), la]
pairs = [(i, j) for i in range(Xlin.shape[1]) for j in range(i, Xlin.shape[1])]
Xq = np.c_[Xlin, np.column_stack([Xlin[:, i] * Xlin[:, j] for i, j in pairs])]
groups_tr = d.mix.to_numpy()[tr]
N.add("PQuad", Xq.shape[1], "{:d}")


def ols_pred(Xa, ya, Xb):
    Za, Zb, _, _ = st.standardize(Xa, Xb)
    b0, bb = st.ridge(Za, ya, 1e-8)
    return b0 + Zb @ bb


models = {}
models["Abrams (5 terms)"] = np.exp(design_abrams(te) @ b)
models["Linear, 8 inputs"] = np.exp(ols_pred(Xlin[tr], y[tr], Xlin[te]))
lam_r = np.logspace(-2, 4, 30); lam_l = np.logspace(-2, 2, 30)
mse_r, se_r = cv_penalized(Xq[tr], y[tr], "ridge", lam_r, K=10, rng=1, groups=groups_tr)
mse_l, se_l = cv_penalized(Xq[tr], y[tr], "lasso", lam_l, K=10, rng=1, groups=groups_tr)
br, _ = one_se(lam_r, mse_r, se_r); bl, bl1 = one_se(lam_l, mse_l, se_l)
Ztr, Zte, _, _ = st.standardize(Xq[tr], Xq[te])
r0, rb = st.ridge(Ztr, y[tr], lam_r[br]); models["Quadratic ridge"] = np.exp(r0 + Zte @ rb)
l0, lb = st.lasso(Ztr, y[tr], lam_l[bl1]); models["Quadratic lasso"] = np.exp(l0 + Zte @ lb)
N.add("LamRidge", lam_r[br], "{:.3g}"); N.add("LamLasso", lam_l[bl1], "{:.3g}"); N.add("LamLassoMin", lam_l[bl], "{:.3g}"); N.add("LassoKept", int((np.abs(lb) > 1e-10).sum()), "{:d}")
N.add("KappaQuad", st.condition_number(Ztr), "{:.2g}")
table = []
for name, p in models.items():
    table.append({"model": name, "rmse": rmse(y_raw[te], p), "mape": float(np.mean(np.abs(p - y_raw[te]) / y_raw[te])),
                  "r2": float(1 - np.sum((y_raw[te] - p) ** 2) / np.sum((y_raw[te] - y_raw[te].mean()) ** 2))})
tags = ["Abr", "Lin", "Rid", "Las"]
for t, row in zip(tags, table):
    N.add(t + "RMSE", row["rmse"], "{:.2f}"); N.add(t + "MAPE", 100 * row["mape"], "{:.1f}"); N.add(t + "Rsq", row["r2"], "{:.3f}")

fig, ax = ps.subplots(1, 2, figsize=(10, 3.4))
ax[0].plot(np.log10(lam_l), np.sqrt(mse_l), color=ps.BLUE, label="lasso")
ax[0].fill_between(np.log10(lam_l), np.sqrt(mse_l - se_l), np.sqrt(mse_l + se_l), color=ps.BLUE, alpha=.15)
ax[0].axvline(np.log10(lam_l[bl]), color=ps.AQUA, ls="--", lw=1.2, label="lowest CV"); ax[0].axvline(np.log10(lam_l[bl1]), color=ps.ORANGE, ls="--", lw=1.2, label="one-SE rule")
ax[0].set(title="(a) Grouped 10-fold CV, lasso", xlabel=r"$\log_{10}\lambda$", ylabel="CV RMSE (log MPa)"); ax[0].legend()
best = models["Quadratic lasso"]
ax[1].scatter(y_raw[te], best, s=8, color=ps.BLUE, alpha=.6); ax[1].plot([0, 85], [0, 85], color=ps.ORANGE, lw=1)
ax[1].set(title="(b) Held-out mixtures, quadratic lasso", xlabel="measured strength (MPa)", ylabel="predicted (MPa)")
ps.save(fig, fig_path(KEY, "prediction"))

N.write({"abrams": {"names": A_names, "beta": rnd(b), "se": rnd(se), "ci": rnd(ci), "cov": rnd(np.linalg.inv(design_abrams(tr).T @ design_abrams(tr)) * fit["sigma2"], 8), "sigma2": fit["sigma2"]},
         "boot": rnd(boot, 4), "table": table, "train": tr.tolist(), "test": te.tolist(),
         "cv_lasso": {"lam": rnd(lam_l, 6), "mse": rnd(mse_l, 6), "se": rnd(se_l, 6)}})
print("P01 done", {r["model"]: round(r["rmse"], 2) for r in table})
