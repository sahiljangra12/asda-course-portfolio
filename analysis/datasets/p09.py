"""P09 Kepler: which measured properties of a transit separate confirmed planets from false
positives, and how well can logistic regression score the objects still unconfirmed?

Unit of observation: one Kepler Object of Interest (a periodic dip in one star's brightness).
"""
from common import Numbers, fig_path, np, ps, st, rnd
from asda import loaders

KEY = "p09"
raw = loaders.kepler()
N = Numbers(KEY)
cnt = raw.koi_disposition.value_counts()
N.add("NKOI", len(raw), "{:,}"); N.add("NConf", int(cnt["CONFIRMED"]), "{:,}"); N.add("NFP", int(cnt["FALSE POSITIVE"]), "{:,}"); N.add("NCand", int(cnt["CANDIDATE"]), "{:,}")
F = ["koi_period", "koi_duration", "koi_depth", "koi_prad", "koi_model_snr", "koi_impact", "koi_teq", "koi_steff"]
LOG = ["koi_period", "koi_duration", "koi_depth", "koi_prad", "koi_model_snr", "koi_teq"]
names = ["log10 period", "log10 duration", "log10 depth", "log10 radius", "log10 SNR", "impact (capped 1.5)", "log10 eq. temperature", "star temp (1000 K)"]


def feats(df):
    ok = df[F].notna().all(axis=1) & (df[LOG] > 0).all(axis=1)
    s = df[ok]
    Xf = np.c_[np.log10(s[LOG].to_numpy()), np.minimum(s.koi_impact, 1.5), s.koi_steff / 1000]
    Xf = Xf[:, [0, 1, 2, 3, 4, 6, 5, 7]]          # reorder to match `names`
    return s, Xf


lab = raw[raw.koi_disposition != "CANDIDATE"]
s, X = feats(lab); yv = (s.koi_disposition == "CONFIRMED").astype(float).to_numpy()
N.add("NUsed", len(yv), "{:,}"); N.add("NDropped", len(lab) - len(yv), "{:,}"); N.add("PctConf", 100 * yv.mean(), "{:.1f}")
big = s.koi_prad.to_numpy() > 20
N.add("NBig", int(big.sum()), "{:,}"); N.add("PctBigConf", 100 * yv[big].mean(), "{:.1f}")
rng = np.random.default_rng(9); te = rng.random(len(yv)) < 0.25; tr = ~te
Ztr, Zte, mu, sd = st.standardize(X[tr], X[te])

# lambda by 10-fold CV log-loss on the training set
lams = [0.01, 0.1, 1, 10, 100, 1000]; folds = st.kfold_indices(int(tr.sum()), 10, rng=9); ytr = yv[tr]
cv = []
for lam in lams:
    ll = 0
    for f in folds:
        m = np.setdiff1d(np.arange(len(ytr)), f)
        r = st.logistic_fit_penalized(st.add_intercept(Ztr[m]), ytr[m], lam=lam)
        ll += st.log_loss(ytr[f], st.logistic_predict(st.add_intercept(Ztr[f]), r["beta"])) * len(f)
    cv.append(ll / len(ytr))
lam = lams[int(np.argmin(cv))]
fit = st.logistic_fit_penalized(st.add_intercept(Ztr), ytr, lam=lam)
p = st.logistic_predict(st.add_intercept(Zte), fit["beta"]); yte = yv[te]
N.add("Lam", lam, "{:g}"); N.add("AUC", st.auc_score(yte, p), "{:.3f}"); N.add("LogLoss", st.log_loss(yte, p), "{:.3f}")
acc = np.mean((p >= 0.5) == yte); N.add("Acc", 100 * acc, "{:.1f}"); N.add("Base", 100 * max(yte.mean(), 1 - yte.mean()), "{:.1f}")
tp = np.sum((p >= 0.5) & (yte == 1)); fp = np.sum((p >= 0.5) & (yte == 0))
N.add("TPR", 100 * tp / yte.sum(), "{:.1f}"); N.add("FPR", 100 * fp / (1 - yte).sum(), "{:.1f}"); N.add("Prec", 100 * tp / (tp + fp), "{:.1f}")
orr = np.exp(fit["beta"][1:]); se = fit["se"][1:]
order = np.argsort(-np.abs(fit["beta"][1:]))
for i, j in enumerate(order[:3]):
    t = ["One", "Two", "Three"][i]
    N.add("Top" + t, names[j], "{}"); N.add("TopOR" + t, orr[j], "{:.2f}")
N.add("ORRad", orr[3], "{:.2f}"); N.add("ORSNR", orr[4], "{:.2f}"); N.add("ORDepth", orr[2], "{:.2f}"); N.add("ORDepthLo", np.exp(fit["beta"][3] - 1.96 * se[2]), "{:.2f}"); N.add("ORDepthHi", np.exp(fit["beta"][3] + 1.96 * se[2]), "{:.2f}")
# simpler model by AIC: radius + SNR only, vs all eight (unpenalised, training set)
full = st.logistic_fit(st.add_intercept(Ztr), ytr); small = st.logistic_fit(st.add_intercept(Ztr[:, [3, 4]]), ytr)
N.add("AICFull", -2 * full["loglik"] + 2 * 9, "{:,.0f}"); N.add("AICSmall", -2 * small["loglik"] + 2 * 3, "{:,.0f}")
ps_ = st.logistic_predict(st.add_intercept(Zte[:, [3, 4]]), small["beta"]); N.add("AUCSmall", st.auc_score(yte, ps_), "{:.3f}")
# calibration on the test set: mean predicted vs observed share in deciles of p
bins = np.quantile(p, np.linspace(0, 1, 11)); idx = np.clip(np.digitize(p, bins[1:-1]), 0, 9)
calib = [{"pred": float(p[idx == k].mean()), "obs": float(yte[idx == k].mean()), "n": int((idx == k).sum())} for k in range(10)]
N.add("CalibMax", max(abs(c["pred"] - c["obs"]) for c in calib) * 100, "{:.1f}")
# candidates
cs, Xc = feats(raw[raw.koi_disposition == "CANDIDATE"])
pc = st.logistic_predict(st.add_intercept((Xc - mu) / sd), fit["beta"])
N.add("NCandUsed", len(pc), "{:,}"); N.add("CandHigh", int((pc >= 0.9).sum()), "{:,}"); N.add("CandLow", int((pc < 0.1).sum()), "{:,}"); N.add("CandMean", 100 * pc.mean(), "{:.0f}")

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.3))
ax[0].scatter(X[:, 0][yv == 0], np.minimum(X[:, 3][yv == 0], 3), s=3, alpha=.3, color=ps.BLUE, label="false positive")
ax[0].scatter(X[:, 0][yv == 1], np.minimum(X[:, 3][yv == 1], 3), s=3, alpha=.3, color=ps.ORANGE, label="confirmed")
ax[0].axhline(np.log10(20), ls="--", color=ps.INK2, lw=1); ax[0].set(title="(a) Radius vs orbital period", xlabel=r"$\log_{10}$ period (days)", ylabel=r"$\log_{10}$ radius ($R_\oplus$)"); ax[0].legend(markerscale=4, fontsize=8)
th = np.linspace(0, 1, 201); tpr = [np.mean(p[yte == 1] >= t) for t in th]; fpr = [np.mean(p[yte == 0] >= t) for t in th]
ax[1].plot(fpr, tpr, color=ps.BLUE, label=f"8 features, AUC {st.auc_score(yte, p):.3f}")
ax[1].plot([np.mean(ps_[yte == 0] >= t) for t in th], [np.mean(ps_[yte == 1] >= t) for t in th], color=ps.GREY, label=f"radius + SNR, AUC {st.auc_score(yte, ps_):.3f}")
ax[1].plot([0, 1], [0, 1], ls="--", color=ps.INK2, lw=1); ax[1].set(title="(b) ROC, test set", xlabel="false positive rate", ylabel="true positive rate"); ax[1].legend(fontsize=8)
ax[2].plot([c["pred"] for c in calib], [c["obs"] for c in calib], "o-", color=ps.BLUE); ax[2].plot([0, 1], [0, 1], ls="--", color=ps.INK2, lw=1)
ax[2].set(title="(c) Calibration, test deciles", xlabel="mean predicted P(planet)", ylabel="observed share confirmed")
ps.save(fig, fig_path(KEY, "classify"))

N.write({"names": names, "beta": rnd(fit["beta"]), "se": rnd(fit["se"]), "cv": {"lam": lams, "logloss": rnd(cv, 5)}, "calib": calib,
         "cand_hist": np.histogram(pc, bins=20, range=(0, 1))[0].tolist()})
print("P09 done")
