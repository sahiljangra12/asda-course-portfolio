"""P04 Hillstrom: does an email cause visits and purchases, which email works better, and for whom?

Unit of observation: one customer, randomly assigned to men's email, women's email or no email.
"""
from common import Numbers, fig_path, np, ps, st, rnd
from asda import loaders

KEY = "p04"
d = loaders.hillstrom()
N = Numbers(KEY)
N.add("NCust", len(d), "{:,}")
for a, tag in [("mens", "M"), ("womens", "W"), ("none", "C")]:
    s = d[d.arm == a]
    N.add("N" + tag, len(s), "{:,}"); N.add("Visit" + tag, 100 * s.visit.mean()); N.add("Conv" + tag, 100 * s.conversion.mean())
    N.add("Spend" + tag, s.spend.mean(), "{:.3f}")
N.add("Buyers", int(d.conversion.sum()), "{:d}"); N.add("HistMed", d.history.median(), "{:.2f}")
N.add("ShareMensOnly", 100 * ((d.mens == 1) & (d.womens == 0)).mean(), "{:.1f}")

# balance check: randomisation should equalise pre-treatment variables
bal = {}
for v in ["recency", "history", "mens", "womens", "newbie"]:
    m = d.groupby("arm")[v].mean()
    bal[v] = m.to_dict()
N.add("BalHist", max(bal["history"].values()) - min(bal["history"].values()), "{:.2f}")

# -------- Analysis 1: A/B tests, frequentist --------
tests = {}
for out in ["visit", "conversion"]:
    for a in ["mens", "womens"]:
        t = d[d.arm == a][out]; c = d[d.arm == "none"][out]
        tests[f"{out}_{a}"] = st.two_proportion_z(t.sum(), len(t), c.sum(), len(c))
tm = d[d.arm == "mens"].conversion; tw = d[d.arm == "womens"].conversion
tests["conversion_mens_vs_womens"] = st.two_proportion_z(tm.sum(), len(tm), tw.sum(), len(tw))
for a in ["mens", "womens"]:
    t = d[d.arm == a].spend; c = d[d.arm == "none"].spend
    tests[f"spend_{a}"] = st.welch_from_summary(t.mean(), t.var(), len(t), c.mean(), c.var(), len(c))
for key, tag in [("visit_mens", "VM"), ("visit_womens", "VW"), ("conversion_mens", "CM"), ("conversion_womens", "CW"), ("conversion_mens_vs_womens", "CMW")]:
    r = tests[key]
    N.add(tag + "Diff", 100 * r["diff"]); N.add(tag + "Lo", 100 * r["ci"][0]); N.add(tag + "Hi", 100 * r["ci"][1]); N.add(tag + "Z", r["z"], "{:.2f}")
    N.add(tag + "P", r["p_value"], "{:.2g}" if r["p_value"] >= 1e-4 else "{:.1e}")
for key, tag in [("spend_mens", "SM"), ("spend_womens", "SW")]:
    r = tests[key]
    N.add(tag + "Diff", r["diff"], "{:.3f}"); N.add(tag + "Lo", r["ci"][0], "{:.3f}"); N.add(tag + "Hi", r["ci"][1], "{:.3f}"); N.add(tag + "T", r["t"], "{:.2f}")
# power: smallest conversion lift detectable with 80% power at these arm sizes
pc = d[d.arm == "none"].conversion.mean(); n_arm = int((d.arm == "none").sum())
lifts = np.linspace(0.0005, 0.01, 200)
pw = np.array([st.power_two_proportions(pc, pc + l, n_arm) for l in lifts])
N.add("MDE", 100 * lifts[np.argmax(pw >= 0.8)], "{:.2f}")

# -------- Analysis 2: Bayesian --------
post = {}
for a in ["mens", "womens", "none"]:
    s = d[d.arm == a].conversion
    post[a] = st.beta_posterior(int(s.sum()), len(s))
pmw = st.prob_greater(post["mens"], post["womens"], rng=1)[0]
pwn = st.prob_greater(post["womens"], post["none"], rng=1)[0]
N.add("PostMW", "$>$99.9" if pmw > 0.999 else f"{100*pmw:.1f}", "{}"); N.add("PostWN", "$>$99.9" if pwn > 0.999 else f"{100*pwn:.2f}", "{}")
for a, tag in [("mens", "M"), ("womens", "W"), ("none", "C")]:
    sm = st.beta_summary(*post[a])
    N.add("CrLo" + tag, 100 * sm["lo"], "{:.2f}"); N.add("CrHi" + tag, 100 * sm["hi"], "{:.2f}")

# -------- Analysis 3: who responds? logistic regression with interactions; buyer spend bootstrap --------
mo = ((d.mens == 1) & (d.womens == 0)).astype(float).to_numpy()
wo = ((d.womens == 1) & (d.mens == 0)).astype(float).to_numpy()
M = (d.arm == "mens").astype(float).to_numpy(); W = (d.arm == "womens").astype(float).to_numpy()
hi = (d.history >= d.history.median()).astype(float).to_numpy()
Xl = np.c_[np.ones(len(d)), M, W, mo, wo, d.newbie, hi, M * mo, W * wo]
names = ["Intercept", "Men's email", "Women's email", "Bought only men's", "Bought only women's", "New customer", "Past spend >= median",
         "Men's email x only-men's buyer", "Women's email x only-women's buyer"]
lf = st.logistic_fit(Xl, d.conversion.to_numpy())
orr = np.exp(lf["beta"]); lo = np.exp(lf["beta"] - 1.96 * lf["se"]); hi_ = np.exp(lf["beta"] + 1.96 * lf["se"])
N.add("ORM", orr[1]); N.add("ORMlo", lo[1]); N.add("ORMhi", hi_[1]); N.add("ORW", orr[2]); N.add("ORWlo", lo[2]); N.add("ORWhi", hi_[2])
N.add("ORInt", orr[7]); N.add("ORIntlo", lo[7]); N.add("ORInthi", hi_[7]); N.add("ORIntW", orr[8]); N.add("ORIntWlo", lo[8]); N.add("ORIntWhi", hi_[8])
N.add("ORNew", orr[5]); N.add("ORHist", orr[6])
# subgroup forest (L7-8): men's email effect on conversion by past-purchase category
groups = {"Bought only men's": mo == 1, "Bought only women's": wo == 1, "Bought both": ((d.mens == 1) & (d.womens == 1)).to_numpy()}
forest = {}
for g, m in groups.items():
    for a in ["mens", "womens"]:
        t = d[m & (d.arm == a).to_numpy()].conversion; c = d[m & (d.arm == "none").to_numpy()].conversion
        r = st.two_proportion_z(t.sum(), len(t), c.sum(), len(c)); forest[f"{g}|{a}"] = {"diff": r["diff"], "lo": r["ci"][0], "hi": r["ci"][1], "n": len(t) + len(c)}
# bootstrap of mean spend among buyers, men's vs none (L9)
bm = d[(d.arm == "mens") & (d.spend > 0)].spend.to_numpy(); bc = d[(d.arm == "none") & (d.spend > 0)].spend.to_numpy()
reps = st.bootstrap_two_sample(lambda a, b: a.mean(axis=-1) - b.mean(axis=-1), bm, bc, B=5000, rng=3)
blo, bhi = st.percentile_ci(reps)
N.add("BuyM", len(bm), "{:d}"); N.add("BuyC", len(bc), "{:d}"); N.add("BuyDiff", bm.mean() - bc.mean()); N.add("BuyLo", blo); N.add("BuyHi", bhi)

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.3))
arms = [("none", "No email", ps.GREY), ("mens", "Men's", ps.BLUE), ("womens", "Women's", ps.ORANGE)]
for i, (a, lab, col) in enumerate(arms):
    s = d[d.arm == a]
    for j, out in enumerate(["visit", "conversion"]):
        p = s[out].mean(); h = 1.96 * np.sqrt(p * (1 - p) / len(s))
        (ax[0] if j == 0 else ax[1]).errorbar(i, 100 * p, yerr=100 * h, fmt="o", color=col, ms=7, capsize=4)
ax[0].set(title="(a) Visit rate, 95% CI", ylabel="%", xticks=[0, 1, 2], xticklabels=[a[1] for a in arms])
ax[1].set(title="(b) Purchase rate, 95% CI", ylabel="%", xticks=[0, 1, 2], xticklabels=[a[1] for a in arms])
xs = np.linspace(0.003, 0.016, 400)
for a, lab, col in arms:
    ax[2].plot(100 * xs, st.stats.beta.pdf(xs, *post[a]), color=col, label=lab)
ax[2].set(title="(c) Posterior of each purchase rate", xlabel="purchase rate (%)", ylabel="density"); ax[2].legend()
ps.save(fig, fig_path(KEY, "abtest"))

fig, ax = ps.subplots(1, 2, figsize=(10, 3.3))
labs = list(forest.keys())
for i, k in enumerate(labs):
    f = forest[k]; col = ps.BLUE if k.endswith("mens") and not k.endswith("womens") else ps.ORANGE
    ax[0].errorbar(100 * f["diff"], i, xerr=[[100 * (f["diff"] - f["lo"])], [100 * (f["hi"] - f["diff"])]], fmt="o", color=col, capsize=3)
ax[0].axvline(0, color=ps.INK2, lw=1); ax[0].set_yticks(range(len(labs)), [k.replace("|mens", ", men's email").replace("|womens", ", women's email") for k in labs], fontsize=8)
ax[0].set(title="(a) Effect on purchase rate by history", xlabel="email minus none (percentage points)")
ax[1].hist(reps, bins=50, color=ps.BLUE, alpha=.8); [ax[1].axvline(v, color=ps.ORANGE, ls="--") for v in (blo, bhi)]
ax[1].set(title="(b) Bootstrap: buyers' mean spend, men's - none", xlabel="difference ($)", ylabel="resamples")
ps.save(fig, fig_path(KEY, "who"))

N.write({"balance": bal, "logit": {"names": names, "beta": rnd(lf["beta"]), "se": rnd(lf["se"])}, "forest": forest, "power": {"lift": rnd(lifts, 5), "power": rnd(pw, 4), "n": n_arm, "p0": pc}})
print("P04 done")
