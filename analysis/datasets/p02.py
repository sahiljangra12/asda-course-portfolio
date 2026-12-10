"""P02 Airfoil self-noise: how complex must the noise spectrum model be, and does a physical
rescaling of frequency (the Strouhal number) help predict blades the model has not seen?

Unit of observation: one frequency band of one wind-tunnel configuration (angle, chord,
velocity, boundary-layer thickness). 1,503 rows = 106 spectra, so rows are grouped.
"""
from common import Numbers, fig_path, np, ps, st, cv_penalized, one_se, rmse, rnd
from asda import loaders

KEY = "p02"
d = loaders.airfoil()
N = Numbers(KEY)
cfg = d.groupby(["angle", "chord", "velocity", "thickness"], sort=False).ngroup().to_numpy()
y = d.sound.to_numpy()
lf = np.log10(d.frequency.to_numpy())
st_num = np.log10(d.frequency * d.thickness / d.velocity).to_numpy()      # log10 Strouhal number
N.add("NObs", len(d), "{:,}"); N.add("NCfg", cfg.max() + 1, "{:d}"); N.add("NFreq", d.frequency.nunique(), "{:d}")
N.add("SoundMin", y.min(), "{:.1f}"); N.add("SoundMax", y.max(), "{:.1f}")
N.add("CorrLF", np.corrcoef(lf, y)[0, 1], "{:.2f}"); N.add("CorrSt", np.corrcoef(st_num, y)[0, 1], "{:.2f}")

others = np.c_[d.angle, d.chord, d.velocity, np.log10(d.thickness)]


def design(x, deg):
    return np.c_[np.ones(len(x)), np.column_stack([x ** k for k in range(1, deg + 1)]), others]


# -------- Analysis 1: polynomial degree in frequency; AIC, BIC and grouped CV --------
rows = []
for deg in range(1, 9):
    for name, x in [("freq", lf), ("strouhal", st_num)]:
        X = design((x - x.mean()) / x.std(), deg)
        f = st.ols_fit(X, y)
        ic = st.gaussian_ic(f["rss"], len(y), X.shape[1] + 1); aic, bic = ic["aic"], ic["bic"]

        def fp(Xa, ya, Xb):
            return Xb @ np.linalg.lstsq(Xa, ya, rcond=None)[0]
        cvg, seg = st.cv_mse(X, y, fp, K=10, rng=2, groups=cfg)
        cvr, ser = st.cv_mse(X, y, fp, K=10, rng=2)
        rows.append({"x": name, "deg": deg, "r2": f["r2"], "aic": aic, "bic": bic, "cv_group": cvg, "se_group": seg, "cv_random": cvr})
sel = {}
for name in ["freq", "strouhal"]:
    rr = [r for r in rows if r["x"] == name]
    sel[name] = {"aic": min(rr, key=lambda r: r["aic"])["deg"], "bic": min(rr, key=lambda r: r["bic"])["deg"], "cv": min(rr, key=lambda r: r["cv_group"])["deg"]}
    best = min(rr, key=lambda r: r["cv_group"])
    tag = "F" if name == "freq" else "S"
    N.add(tag + "DegAIC", sel[name]["aic"], "{:d}"); N.add(tag + "DegBIC", sel[name]["bic"], "{:d}"); N.add(tag + "DegCV", sel[name]["cv"], "{:d}")
    N.add(tag + "CVRMSE", np.sqrt(best["cv_group"]), "{:.2f}"); N.add(tag + "RandRMSE", np.sqrt(best["cv_random"]), "{:.2f}")
    N.add(tag + "Rsq", best["r2"], "{:.3f}")

# chosen model: Strouhal polynomial at the CV degree; coefficients and diagnostics
deg = sel["strouhal"]["cv"]
xs = (st_num - st_num.mean()) / st_num.std()
X = design(xs, deg)
f = st.ols_fit(X, y)
names = ["Intercept"] + [f"St^{k}" for k in range(1, deg + 1)] + ["angle (deg)", "chord (m)", "velocity (m/s)", "log10 thickness"]
N.add("BVel", f["beta"][deg + 3]); N.add("SeVel", f["se"][deg + 3]); N.add("BAng", f["beta"][deg + 1]); N.add("SeAng", f["se"][deg + 1])
N.add("BChord", f["beta"][deg + 2] / 10, "{:.2f}"); N.add("SeChord", f["se"][deg + 2] / 10, "{:.2f}")
N.add("SigmaHat", np.sqrt(f["sigma2"]), "{:.2f}")
# heteroscedasticity check (L13): residual SD in thirds of the fitted values
o = np.argsort(f["fitted"])
thirds = np.array_split(o, 3)
sds = [f["resid"][t].std(ddof=1) for t in thirds]
N.add("SdLow", sds[0], "{:.2f}"); N.add("SdHigh", sds[2], "{:.2f}")
h = st.hat_diag(X)
N.add("MaxCook", st.cooks_distance(f["resid"], h, f["sigma2"], f["k"]).max(), "{:.3f}")

# -------- Analysis 2: interactions + ridge/lasso, grouped vs random CV --------
base = np.c_[xs, xs ** 2, xs ** 3, others]
pairs = [(i, j) for i in range(base.shape[1]) for j in range(i, base.shape[1])]
Xi = np.c_[base, np.column_stack([base[:, i] * base[:, j] for i, j in pairs])]
lams = np.logspace(-2, 3, 26)
mse_g, se_g = cv_penalized(Xi, y, "lasso", lams, K=10, rng=3, groups=cfg)
mse_r, se_r = cv_penalized(Xi, y, "lasso", lams, K=10, rng=3)
bg, bg1 = one_se(lams, mse_g, se_g)
Z, _, _ = st.standardize(Xi)
b0, bl = st.lasso(Z, y, lams[bg])
N.add("PInter", Xi.shape[1], "{:d}"); N.add("LassoLam", lams[bg], "{:.3g}"); N.add("LassoKept", int((np.abs(bl) > 1e-10).sum()), "{:d}")
N.add("LassoGroupRMSE", np.sqrt(mse_g[bg]), "{:.2f}"); N.add("LassoRandRMSE", np.sqrt(mse_r.min()), "{:.2f}")
N.add("Optimism", 100 * (1 - np.sqrt(mse_r.min()) / np.sqrt(mse_g[bg])), "{:.0f}")

# figures
fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.3))
c = d.velocity.to_numpy()
for v, col in zip(sorted(set(c)), [ps.GREY, ps.AQUA, ps.BLUE, ps.ORANGE]):
    m = c == v
    ax[0].scatter(lf[m], y[m], s=5, color=col, alpha=.5, label=f"{v:g} m/s")
    ax[1].scatter(st_num[m], y[m], s=5, color=col, alpha=.5)
ax[0].set(title="(a) Sound vs log frequency", xlabel=r"$\log_{10}$ frequency (Hz)", ylabel="sound pressure (dB)"); ax[0].legend(markerscale=2)
ax[1].set(title="(b) Sound vs log Strouhal number", xlabel=r"$\log_{10}(f\delta/U)$", ylabel="sound pressure (dB)")
for name, col in [("freq", ps.GREY), ("strouhal", ps.BLUE)]:
    rr = [r for r in rows if r["x"] == name]
    ax[2].plot([r["deg"] for r in rr], [np.sqrt(r["cv_group"]) for r in rr], "o-", color=col, label=f"{'frequency' if name == 'freq' else 'Strouhal'}, grouped CV")
    ax[2].plot([r["deg"] for r in rr], [np.sqrt(r["cv_random"]) for r in rr], "o--", color=col, alpha=.6, label="random CV")
ax[2].set(title="(c) Choosing the polynomial degree", xlabel="degree", ylabel="10-fold CV RMSE (dB)"); ax[2].legend(fontsize=7.5)
ps.save(fig, fig_path(KEY, "spectrum"))

fig, ax = ps.subplots(1, 2, figsize=(10, 3.3))
ax[0].scatter(f["fitted"], f["resid"], s=5, alpha=.45, color=ps.BLUE); ax[0].axhline(0, color=ps.INK2, lw=1)
ax[0].set(title=f"(a) Residuals, Strouhal degree {deg}", xlabel="fitted (dB)", ylabel="residual (dB)")
ax[1].plot(np.log10(lams), np.sqrt(mse_g), color=ps.BLUE, label="grouped by configuration")
ax[1].fill_between(np.log10(lams), np.sqrt(mse_g - se_g), np.sqrt(mse_g + se_g), color=ps.BLUE, alpha=.15)
ax[1].plot(np.log10(lams), np.sqrt(mse_r), color=ps.ORANGE, label="random rows")
ax[1].axvline(np.log10(lams[bg]), color=ps.AQUA, ls="--", lw=1.2)
ax[1].set(title=f"(b) Lasso with {Xi.shape[1]} terms: 10-fold CV", xlabel=r"$\log_{10}\lambda$", ylabel="CV RMSE (dB)"); ax[1].legend()
ps.save(fig, fig_path(KEY, "models"))

N.write({"degrees": rows, "chosen": {"deg": deg, "names": names, "beta": rnd(f["beta"]), "se": rnd(f["se"])},
         "lasso_cv": {"lam": rnd(lams, 5), "group": rnd(mse_g, 4), "random": rnd(mse_r, 4)}, "cfg": cfg.tolist()})
print("P02 done", sel)
