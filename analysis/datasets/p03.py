"""P03 Air quality: can cheap sensors, calibrated by regression, stand in for the reference CO
analyser, and does a calibration fitted early in the year still hold months later?

Unit of observation: one hour at one roadside station (Italy, March 2004 - April 2005).
"""
from common import Numbers, fig_path, np, ps, st, cv_penalized, one_se, rmse, rnd
from asda import loaders

KEY = "p03"
d = loaders.airquality()
N = Numbers(KEY)
SENS = ["PT08.S1(CO)", "PT08.S2(NMHC)", "PT08.S3(NOx)", "PT08.S4(NO2)", "PT08.S5(O3)"]
WX = ["T", "RH", "AH"]
N.add("NHours", len(d), "{:,}"); N.add("Start", d.ts.min().strftime("%d %B %Y"), "{}"); N.add("End", d.ts.max().strftime("%d %B %Y"), "{}")
miss = d[["CO(GT)", "NMHC(GT)", "NOx(GT)", "NO2(GT)", "C6H6(GT)"] + SENS + WX].isna().mean()
N.add("MissCO", 100 * miss["CO(GT)"], "{:.1f}"); N.add("MissNMHC", 100 * miss["NMHC(GT)"], "{:.1f}"); N.add("MissSens", 100 * miss[SENS[0]], "{:.1f}")
cal = d.dropna(subset=["CO(GT)"] + SENS + WX).reset_index(drop=True)
N.add("NCal", len(cal), "{:,}")
y = cal["CO(GT)"].to_numpy()
X = cal[SENS + WX].to_numpy()
N.add("COmean", y.mean(), "{:.2f}"); N.add("COsd", y.std(ddof=1), "{:.2f}")
N.add("CorrSone", np.corrcoef(cal[SENS[0]], y)[0, 1], "{:.2f}")
R = np.corrcoef(cal[SENS].to_numpy().T)
N.add("SensCorrMin", np.abs(R[np.triu_indices(5, 1)]).min(), "{:.2f}"); N.add("SensCorrMax", np.abs(R[np.triu_indices(5, 1)]).max(), "{:.2f}")

# -------- time split: fit on the first months, test on the rest --------
cut = np.datetime64("2004-11-01")
early = (cal.ts < cut).to_numpy()
tr, te = np.flatnonzero(early), np.flatnonzero(~early)
N.add("NEarly", len(tr), "{:,}"); N.add("NLate", len(te), "{:,}")
rng = np.random.default_rng(5)
perm = rng.permutation(len(y)); rtr, rte = perm[:len(tr)], perm[len(tr):]


def ols_pred(Xa, ya, Xb):
    A = np.c_[np.ones(len(Xa)), Xa]
    b = np.linalg.lstsq(A, ya, rcond=None)[0]
    return np.c_[np.ones(len(Xb)), Xb] @ b


res = {}
for name, cols in [("one", [0]), ("five", list(range(5))), ("all", list(range(8)))]:
    pt = ols_pred(X[tr][:, cols], y[tr], X[te][:, cols])
    pr = ols_pred(X[rtr][:, cols], y[rtr], X[rte][:, cols])
    res[name] = {"time_rmse": rmse(y[te], pt), "rand_rmse": rmse(y[rte], pr), "time_bias": float(np.mean(pt - y[te]))}
for k, tag in [("one", "One"), ("five", "Five"), ("all", "All")]:
    N.add(tag + "Time", res[k]["time_rmse"]); N.add(tag + "Rand", res[k]["rand_rmse"]); N.add(tag + "Bias", res[k]["time_bias"])

# full OLS on the early period with CIs and collinearity
fe = st.ols_fit(np.c_[np.ones(len(tr)), (X[tr] - X[tr].mean(0)) / X[tr].std(0)], y[tr])
N.add("EarlyRsq", fe["r2"], "{:.3f}")
N.add("Kappa", st.condition_number((X[tr][:, :5] - X[tr][:, :5].mean(0)) / X[tr][:, :5].std(0)), "{:.0f}")
coef = {"names": ["Intercept", "S1 (CO)", "S2 (NMHC)", "S3 (NOx)", "S4 (NO2)", "S5 (O3)", "Temperature", "Rel. humidity", "Abs. humidity"],
        "beta": rnd(fe["beta"]), "se": rnd(fe["se"])}
# lasso on the early months, lambda by 10-fold CV within the early period
lams = np.logspace(-1, 3.5, 25)
mse, se = cv_penalized(X[tr], y[tr], "lasso", lams, K=10, rng=4)
b, b1 = one_se(lams, mse, se)
Ztr, Zte, _, _ = st.standardize(X[tr], X[te])
l0, lb = st.lasso(Ztr, y[tr], lams[b1])
N.add("LassoKept", int((np.abs(lb) > 1e-10).sum()), "{:d}"); N.add("LassoTime", rmse(y[te], l0 + Zte @ lb))
kept = [coef["names"][j + 1] for j in np.flatnonzero(np.abs(lb) > 1e-10)]
# monthly bias of the all-variable early calibration
p_all = ols_pred(X[tr], y[tr], X)
cal["resid"] = p_all - y
mb = cal.groupby("month").agg(bias=("resid", "mean"), sd=("resid", "std"), n=("resid", "size")).reset_index()
N.add("BiasMax", mb.bias.abs().max(), "{:.2f}"); N.add("BiasMonth", mb.loc[mb.bias.abs().idxmax(), "month"], "{}")

# -------- daily rhythm (CIs, Welch) --------
prof = d.groupby(["weekend", "hour"])["CO(GT)"].agg(["mean", "std", "count"]).reset_index()
wd = prof[~prof.weekend].set_index("hour"); we = prof[prof.weekend].set_index("hour")
N.add("PeakHour", int(wd["mean"].idxmax()), "{:d}"); N.add("PeakCO", wd["mean"].max()); N.add("LowHour", int(wd["mean"].idxmin()), "{:d}"); N.add("LowCO", wd["mean"].min())
a = d[(~d.weekend) & (d.hour == 8)]["CO(GT)"].dropna(); bb = d[(d.weekend) & (d.hour == 8)]["CO(GT)"].dropna()
w = st.welch_from_summary(a.mean(), a.var(), len(a), bb.mean(), bb.var(), len(bb))
N.add("RushDiff", w["diff"]); N.add("RushLo", w["ci"][0]); N.add("RushHi", w["ci"][1]); N.add("RushT", w["t"], "{:.1f}")

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.3))
ax[0].scatter(cal[SENS[0]], y, s=3, alpha=.25, color=ps.BLUE); ax[0].set(title="(a) Reference CO vs CO sensor", xlabel="sensor S1 response", ylabel=r"CO (mg/m$^3$)")
ax[1].bar(range(len(mb)), mb.bias, color=[ps.BLUE if m < "2004-11" else ps.ORANGE for m in mb.month])
ax[1].axhline(0, color=ps.INK2, lw=1); ax[1].set_xticks(range(0, len(mb), 3), [m[2:] for m in mb.month[::3]], rotation=0)
ax[1].set(title="(b) Monthly bias (fit on blue)", xlabel="month", ylabel="mean (predicted - true)")
for lab, t, col in [("weekdays", wd, ps.ORANGE), ("weekends", we, ps.BLUE)]:
    half = 1.96 * t["std"] / np.sqrt(t["count"])
    ax[2].plot(t.index, t["mean"], color=col, label=lab); ax[2].fill_between(t.index, t["mean"] - half, t["mean"] + half, color=col, alpha=.2)
ax[2].set(title="(c) Hourly mean CO, 95% CI", xlabel="hour of day", ylabel=r"CO (mg/m$^3$)"); ax[2].legend()
ps.save(fig, fig_path(KEY, "calibration"))

N.write({"coef": coef, "time_vs_random": res, "lasso_kept": kept, "monthly_bias": {"month": mb.month.tolist(), "bias": rnd(mb.bias, 3), "n": mb.n.tolist()},
         "cut": "2004-11-01"})
print("P03 done", res, kept)
