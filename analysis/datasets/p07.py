"""P07 Auto MPG: how much of fuel economy does weight explain, and did cars of the 1970s get
more efficient beyond what their weight explains?

Unit of observation: one car model (make, model and year), 1970-1982.
"""
from common import Numbers, fig_path, np, ps, st, cv_penalized, one_se, penalized_path, rnd
from asda import loaders

KEY = "p07"
d = loaders.auto()
N = Numbers(KEY)
N.add("NCars", len(d), "{:d}"); N.add("NDrop", 398 - len(d), "{:d}")
mpg = d.mpg.to_numpy(); gpm = 100 / mpg          # gallons per 100 miles: fuel used, roughly proportional to work done
wt = d.weight.to_numpy() / 1000
N.add("MPGmean", mpg.mean(), "{:.1f}"); N.add("WTmean", 1000 * wt.mean(), "{:,.0f}")
N.add("CorrMPG", np.corrcoef(wt, mpg)[0, 1], "{:.2f}"); N.add("CorrGPM", np.corrcoef(wt, gpm)[0, 1], "{:.2f}")

# -------- Analysis 1: shape of the weight relationship (transformation vs polynomial degree) --------
rows = []
for target, yv in [("mpg", mpg), ("gpm", gpm)]:
    for deg in range(1, 6):
        X = np.c_[np.ones(len(wt)), np.column_stack([(wt - wt.mean()) ** k for k in range(1, deg + 1)])]
        f = st.ols_fit(X, yv); ic = st.gaussian_ic(f["rss"], len(yv), deg + 2)
        cv, se = st.cv_mse(X, yv, lambda A, b, B: B @ np.linalg.lstsq(A, b, rcond=None)[0], K=10, rng=7)
        rows.append({"target": target, "deg": deg, "r2": f["r2"], "aic": ic["aic"], "bic": ic["bic"], "cv": cv, "se": se})
for target, tag in [("mpg", "M"), ("gpm", "G")]:
    rr = [r for r in rows if r["target"] == target]
    N.add(tag + "DegCV", min(rr, key=lambda r: r["cv"])["deg"], "{:d}"); N.add(tag + "DegBIC", min(rr, key=lambda r: r["bic"])["deg"], "{:d}")
    N.add(tag + "RsqOne", rr[0]["r2"], "{:.3f}"); N.add(tag + "RsqTwo", rr[1]["r2"], "{:.3f}")
fg = st.ols_fit(np.c_[np.ones(len(wt)), wt], gpm)
N.add("GSlope", fg["beta"][1], "{:.2f}"); N.add("GSlopeSE", fg["se"][1], "{:.2f}")
# residual spread by thirds of fitted values: MPG fans out, GPM does not (L13)
def spread(f):
    o = np.array_split(np.argsort(f["fitted"]), 3); return f["resid"][o[2]].std() / f["resid"][o[0]].std()
fm = st.ols_fit(np.c_[np.ones(len(wt)), wt], mpg)
N.add("SpreadMPG", spread(fm), "{:.2f}"); N.add("SpreadGPM", spread(fg), "{:.2f}")

# -------- Analysis 2: multiple regression, year effect at fixed weight, collinearity --------
cols = ["weight", "model_year", "cylinders", "displacement", "horsepower", "acceleration"]
X = d[cols].to_numpy().astype(float); X[:, 0] /= 1000
usa = (d.origin == 1).astype(float).to_numpy(); jap = (d.origin == 3).astype(float).to_numpy()
XA = np.c_[np.ones(len(d)), X, usa, jap]
names = ["Intercept", "Weight (1000 lb)", "Model year", "Cylinders", "Displacement (cu in)", "Horsepower", "Acceleration (s)", "Made in USA", "Made in Japan"]
f = st.ols_fit(XA, gpm)
N.add("Rsq", f["r2"], "{:.3f}"); N.add("BYear", f["beta"][2], "{:.3f}"); N.add("SeYear", f["se"][2], "{:.3f}")
N.add("YearPct", 100 * -f["beta"][2] / gpm.mean(), "{:.1f}"); N.add("BWt", f["beta"][1], "{:.2f}"); N.add("SeWt", f["se"][1], "{:.2f}")
f2 = st.ols_fit(np.c_[np.ones(len(d)), X[:, :2]], gpm)
N.add("RsqTwo", f2["r2"], "{:.3f}"); N.add("BYearTwo", f2["beta"][2], "{:.3f}")
f_y = st.ols_fit(np.c_[np.ones(len(d)), d.model_year], gpm); N.add("BYearRaw", f_y["beta"][1], "{:.3f}")
R = np.corrcoef(X[:, [0, 2, 3, 4]].T); N.add("EngCorrMin", R[np.triu_indices(4, 1)].min(), "{:.2f}"); N.add("EngCorrMax", R[np.triu_indices(4, 1)].max(), "{:.2f}")
Zs, _, _ = st.standardize(np.c_[X, usa, jap])
N.add("Kappa", st.condition_number(Zs), "{:.0f}")
vif = []
for j in range(Zs.shape[1]):
    o = np.delete(Zs, j, 1); r2 = st.ols_fit(np.c_[np.ones(len(o)), o], Zs[:, j])["r2"]; vif.append(1 / (1 - r2))
N.add("VIFmax", max(vif), "{:.1f}"); N.add("VIFwt", vif[0], "{:.1f}")
h = st.hat_diag(XA); cook = st.cooks_distance(f["resid"], h, f["sigma2"], f["k"])
N.add("MaxCook", cook.max(), "{:.3f}"); N.add("CookCar", d.car_name.iloc[int(np.argmax(cook))].title(), "{}")

# -------- Analysis 3: ridge and lasso paths --------
lams = np.logspace(-1, 4, 40)
P = np.c_[X, usa, jap]
Zp, _, _ = st.standardize(P)
path_l = penalized_path(Zp, gpm, "lasso", lams); path_r = penalized_path(Zp, gpm, "ridge", lams)
mse, se = cv_penalized(P, gpm, "lasso", lams, K=10, rng=7); b, b1 = one_se(lams, mse, se)
kept = [names[j + 1] for j in np.flatnonzero(np.abs(path_l[b1]) > 1e-10)]
N.add("LassoKept", len(kept), "{:d}"); N.add("LassoLam", lams[b1], "{:.3g}")
N.add("LassoCV", np.sqrt(mse[b1]), "{:.3f}"); N.add("OLSCV", np.sqrt(mse[0]), "{:.3f}")
order = [names[1 + j] for j in np.argsort([np.argmax(np.abs(path_l[::-1, j]) > 1e-10) for j in range(path_l.shape[1])])]

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.3))
ax[0].scatter(1000 * wt, mpg, s=8, color=ps.BLUE, alpha=.55); ax[0].set(title="(a) MPG vs weight", xlabel="weight (lb)", ylabel="miles per gallon")
yr = d.model_year.to_numpy()
sc = ax[1].scatter(1000 * wt, gpm, s=8, c=yr, cmap="viridis", alpha=.75)
gx = np.linspace(wt.min(), wt.max(), 50); ax[1].plot(1000 * gx, fg["beta"][0] + fg["beta"][1] * gx, color=ps.ORANGE)
ax[1].set(title="(b) Gallons per 100 miles vs weight", xlabel="weight (lb)", ylabel="gallons / 100 mi"); fig.colorbar(sc, ax=ax[1], label="model year")
for j in range(path_l.shape[1]):
    ax[2].plot(np.log10(lams), path_l[:, j], lw=1.4, label=names[j + 1])
ax[2].axvline(np.log10(lams[b1]), ls="--", color=ps.INK2, lw=1)
ax[2].set(title="(c) Lasso path (standardized)", xlabel=r"$\log_{10}\lambda$", ylabel="coefficient per SD"); ax[2].legend(fontsize=6.5, ncol=2)
fig.subplots_adjust(wspace=0.5)
ps.save(fig, fig_path(KEY, "weight"))

tab = ["\\begin{tabular}{lccc}\\toprule Term & Estimate & SE & 95\\% CI\\\\\\midrule"]
for j, nm in enumerate(names):
    tab.append(f"{nm} & {f['beta'][j]:.3f} & {f['se'][j]:.3f} & ({f['ci'][j,0]:.3f}, {f['ci'][j,1]:.3f})\\\\")
tab.append("\\bottomrule\\end{tabular}")
from asda.report_io import REPORTS
(REPORTS / KEY).mkdir(exist_ok=True); (REPORTS / KEY / "table.tex").write_text("\n".join(tab) + "\n")
N.add("BYearSE", -f["beta"][2], "{:.3f}")
N.write({"degrees": rows, "ols": {"names": names, "beta": rnd(f["beta"]), "se": rnd(f["se"]), "ci": rnd(f["ci"])}, "vif": rnd(vif, 2),
         "lasso": {"lam": rnd(lams, 4), "path": rnd(path_l, 4), "ridge": rnd(path_r, 4), "cv": rnd(mse, 5), "se": rnd(se, 5), "kept": kept, "entry_order": order}})
print("P07 done", kept, order)
