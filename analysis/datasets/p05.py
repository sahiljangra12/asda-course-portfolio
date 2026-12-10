"""P05 Online retail: how big is a typical order, how precisely can the average order value
be estimated when a few orders are huge, and do orders arrive like a Poisson process?

Unit of observation: one invoice line; analyses aggregate to one invoice (order) or one trading day.
"""
from common import Numbers, fig_path, np, ps, st, rnd
from asda import loaders

KEY = "p05"
raw = loaders.retail()
N = Numbers(KEY)
N.add("NLines", len(raw), "{:,}"); N.add("NCancel", int(raw.cancelled.sum()), "{:,}")
N.add("NNoCust", int(raw.CustomerID.isna().sum()), "{:,}"); N.add("PctNoCust", 100 * raw.CustomerID.isna().mean(), "{:.1f}")
N.add("NNonPos", int(((raw.Quantity <= 0) | (raw.UnitPrice <= 0)).sum()), "{:,}")
inv = loaders.retail_invoices(raw)
v = inv.value.to_numpy()
N.add("NInv", len(inv), "{:,}"); N.add("NCountry", inv.country.nunique(), "{:d}"); N.add("PctUK", 100 * inv.uk.mean(), "{:.1f}")
N.add("Mean", v.mean(), "{:.0f}"); N.add("Median", np.median(v), "{:.0f}"); N.add("SD", v.std(ddof=1), "{:,.0f}"); N.add("Max", v.max(), "{:,.0f}")
top = np.sort(v)[::-1]
N.add("TopOne", 100 * top[: len(v) // 100].sum() / v.sum(), "{:.1f}")
skew = float(((v - v.mean()) ** 3).mean() / v.std() ** 3)
N.add("Skew", skew, "{:.0f}")

# -------- Analysis 1: log transform and log-normal MLE; Chebyshev --------
mu, sig = st.lognormal_mle(v)
N.add("Mu", mu, "{:.3f}"); N.add("Sig", sig, "{:.3f}"); N.add("Geo", 10 ** mu, "{:.0f}")
qs = [0.1, 0.25, 0.5, 0.75, 0.9, 0.99]
qtab = [{"q": q, "data": float(np.quantile(v, q)), "lognormal": float(10 ** (mu + sig * st.stats.norm.ppf(q)))} for q in qs]
N.add("QNineNine", qtab[-1]["data"], "{:,.0f}"); N.add("QNineNineLN", qtab[-1]["lognormal"], "{:,.0f}")
k = 3
tail = float(np.mean(np.abs(v - v.mean()) >= k * v.std()))
N.add("ChebTail", 100 * tail, "{:.2f}"); N.add("ChebBound", 100 / k ** 2, "{:.1f}")

# -------- Analysis 2: CLT and bootstrap for the average order --------
rng = np.random.default_rng(55)
clt = {}
for n in [10, 100, 1000]:
    means = v[rng.integers(0, len(v), (4000, n))].mean(1)
    cover = float(np.mean(np.abs(means - v.mean()) <= 1.96 * v.std() / np.sqrt(n)))
    sk = float(((means - means.mean()) ** 3).mean() / means.std() ** 3)
    clt[n] = {"cover": cover, "skew": sk}
    N.add(f"Skew{['Ten','Hundred','Thousand'][[10,100,1000].index(n)]}", sk, "{:.2f}")
uk, ot = v[inv.uk.to_numpy()], v[~inv.uk.to_numpy()]
reps = st.bootstrap_two_sample(lambda a, b: np.c_[a.mean(axis=-1) - b.mean(axis=-1), np.median(a, axis=-1) - np.median(b, axis=-1)], ot, uk, B=3000, rng=7)
w = st.welch_from_summary(ot.mean(), ot.var(ddof=1), len(ot), uk.mean(), uk.var(ddof=1), len(uk))
blo, bhi = st.percentile_ci(reps[:, 0]); mlo, mhi = st.percentile_ci(reps[:, 1])
N.add("NUK", len(uk), "{:,}"); N.add("NOther", len(ot), "{:,}"); N.add("MeanUK", uk.mean(), "{:.0f}"); N.add("MeanOther", ot.mean(), "{:.0f}")
N.add("MedUK", np.median(uk), "{:.0f}"); N.add("MedOther", np.median(ot), "{:.0f}")
N.add("DiffMean", w["diff"], "{:.0f}"); N.add("WelchLo", w["ci"][0], "{:.0f}"); N.add("WelchHi", w["ci"][1], "{:.0f}")
N.add("BootLo", blo, "{:.0f}"); N.add("BootHi", bhi, "{:.0f}"); N.add("DiffMed", np.median(ot) - np.median(uk), "{:.0f}"); N.add("MedLo", mlo, "{:.0f}"); N.add("MedHi", mhi, "{:.0f}")

# -------- Analysis 3: orders per day vs Poisson --------
daily = inv.groupby("day").size()
dow = daily.index.dayofweek
pd_all = st.poisson_dispersion(daily.to_numpy())
N.add("NDays", len(daily), "{:d}"); N.add("Lam", pd_all["lambda_hat"], "{:.1f}"); N.add("Disp", pd_all["dispersion"], "{:.1f}")
by = []
for k_ in sorted(set(dow)):
    c = daily[dow == k_].to_numpy(); r = st.poisson_dispersion(c)
    by.append({"dow": int(k_), "n": len(c), "mean": r["lambda_hat"], "disp": r["dispersion"]})
N.add("DispMin", min(b["disp"] for b in by), "{:.1f}"); N.add("DispMax", max(b["disp"] for b in by), "{:.1f}")
N.add("Saturdays", int((dow == 5).sum()), "{:d}")
# within-month check: Nov 2011 weekdays only
nov = daily[(daily.index.month == 11) & (daily.index.year == 2011) & (dow < 5)].to_numpy()
N.add("DispNov", st.poisson_dispersion(nov)["dispersion"], "{:.1f}")

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.3))
lv = np.log10(v)
ax[0].hist(lv, bins=70, density=True, color=ps.BLUE, alpha=.8); g = np.linspace(-0.5, 5.3, 300)
ax[0].plot(g, st.stats.norm.pdf(g, mu, sig), color=ps.ORANGE); ax[0].set(title="(a) Order value, log scale", xlabel=r"$\log_{10}$ order value (GBP)", ylabel="density")
for n, col in [(10, ps.GREY), (100, ps.AQUA), (1000, ps.BLUE)]:
    means = v[rng.integers(0, len(v), (4000, n))].mean(1)
    z = (means - v.mean()) / (v.std() / np.sqrt(n))
    ax[1].hist(np.clip(z, -4, 6), bins=60, density=True, histtype="step", color=col, lw=1.5, label=f"n = {n}")
ax[1].plot(np.linspace(-4, 6, 200), st.stats.norm.pdf(np.linspace(-4, 6, 200)), color=ps.ORANGE, lw=1.2, label="N(0,1)")
ax[1].set(title="(b) Standardized sample means", xlabel=r"$\sqrt{n}(\bar X-\mu)/\sigma$", ylabel="density"); ax[1].legend(fontsize=8)
ax[2].scatter([b["mean"] for b in by], [b["mean"] * b["disp"] for b in by], color=ps.ORANGE, s=40, zorder=3)
for b in by: ax[2].annotate(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][b["dow"]], (b["mean"], b["mean"] * b["disp"]), fontsize=8, xytext=(4, 2), textcoords="offset points")
mx = max(b["mean"] for b in by) * 1.15; ax[2].plot([0, mx], [0, mx], ls="--", color=ps.INK2, lw=1)
ax[2].set(title="(c) Daily orders: variance vs mean", xlabel="mean orders per day", ylabel="variance")
ps.save(fig, fig_path(KEY, "orders"))

N.write({"quantiles": qtab, "clt": clt, "by_dow": by})
print("P05 done")
