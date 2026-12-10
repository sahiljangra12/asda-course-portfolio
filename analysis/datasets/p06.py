"""P06 Project STAR: did random assignment to a small class raise test scores in kindergarten
to grade 3, by how much, and does a teacher's aide in a regular class help?

Unit of observation: one child in one grade (the data are one row per child).
"""
from common import Numbers, fig_path, np, ps, st, rnd
from asda import loaders

KEY = "p06"
raw = loaders.star()
N = Numbers(KEY)
N.add("NChild", len(raw), "{:,}")
G = ["k", "1", "2", "3"]; GN = {"k": "K", "1": "One", "2": "Two", "3": "Three"}
CL = {"small": 0, "regular": 1, "regular+aide": 2}


def grade(g):
    s = raw.dropna(subset=["star" + g, "read" + g, "math" + g]).copy()
    s["score"] = (s["read" + g] + s["math" + g]) / 2
    s["cls"] = s["star" + g].map(CL)
    s["girl"] = (s.gender == "female").astype(float)
    s["afam"] = (s.ethnicity == "afam").astype(float)
    s["free"] = (s["lunch" + g] == "free").astype(float)
    s["lunch_na"] = s["lunch" + g].isna().astype(float)
    s["school"] = s["schoolid" + g]
    return s


res = {}
for g in G:
    s = grade(g); sd = s.score.std(ddof=1)
    out = {"n": len(s), "sd": sd}
    for c, tag in [(0, "small"), (2, "aide")]:
        a, b = s[s.cls == c].score, s[s.cls == 1].score
        w = st.welch_from_summary(a.mean(), a.var(), len(a), b.mean(), b.var(), len(b))
        out[tag] = {"diff": w["diff"], "lo": w["ci"][0], "hi": w["ci"][1], "t": w["t"], "p": w["p_value"], "es": w["diff"] / sd, "eslo": w["ci"][0] / sd, "eshi": w["ci"][1] / sd}
    X0 = np.c_[np.ones(len(s)), (s.cls == 0), (s.cls == 2)].astype(float)
    X1 = np.c_[X0, s.girl, s.afam, s.free, s.lunch_na]
    f0, f1 = st.ols_fit(X0, s.score.to_numpy()), st.ols_fit(X1, s.score.to_numpy())
    out["ols0"] = {"beta": rnd(f0["beta"]), "se": rnd(f0["se"])}; out["ols1"] = {"beta": rnd(f1["beta"]), "se": rnd(f1["se"]), "r2": f1["r2"]}
    # school cluster bootstrap of the small-class coefficient (children in a school share teachers and classes)
    rng = np.random.default_rng(6); sch = s.school.to_numpy(); us = np.unique(sch); idx = {u: np.flatnonzero(sch == u) for u in us}
    yv = s.score.to_numpy(); bs = []
    for _ in range(1000):
        pick = np.concatenate([idx[u] for u in rng.choice(us, len(us))])
        bs.append(np.linalg.lstsq(X1[pick], yv[pick], rcond=None)[0][1])
    out["cluster_se"] = float(np.std(bs, ddof=1)); out["n_school"] = len(us)
    # balance: share of girls / African American / free lunch by class type
    out["balance"] = {k: s.groupby("cls")[k].mean().round(4).tolist() for k in ["girl", "afam", "free"]}
    res[g] = out
    t = GN[g]
    N.add("N" + t, len(s), "{:,}"); N.add("Small" + t, out["small"]["diff"], "{:.1f}"); N.add("SmallLo" + t, out["small"]["lo"], "{:.1f}"); N.add("SmallHi" + t, out["small"]["hi"], "{:.1f}")
    N.add("ES" + t, out["small"]["es"], "{:.2f}"); N.add("Aide" + t, out["aide"]["diff"], "{:.1f}"); N.add("AideLo" + t, out["aide"]["lo"], "{:.1f}"); N.add("AideHi" + t, out["aide"]["hi"], "{:.1f}")
    N.add("BSmallZero" + t, f0["beta"][1], "{:.1f}"); N.add("BSmall" + t, f1["beta"][1], "{:.1f}"); N.add("SeSmall" + t, f1["se"][1], "{:.2f}")
    N.add("SeClust" + t, out["cluster_se"], "{:.2f}"); N.add("SeRatio" + t, out["cluster_se"] / f1["se"][1], "{:.1f}"); N.add("Rsq" + t, f1["r2"], "{:.3f}")
    N.add("NSchool" + t, len(us), "{:d}")
    N.add("BAfam" + t, f1["beta"][4], "{:.1f}"); N.add("BFree" + t, f1["beta"][5], "{:.1f}"); N.add("BGirl" + t, f1["beta"][3], "{:.1f}")
kk = res["k"]["balance"]
N.add("GirlSmall", 100 * kk["girl"][0], "{:.1f}"); N.add("GirlReg", 100 * kk["girl"][1], "{:.1f}"); N.add("FreeSmall", 100 * kk["free"][0], "{:.1f}"); N.add("FreeReg", 100 * kk["free"][1], "{:.1f}")
# attrition: children who started in K, still tested in grade 3, by K class
k0 = raw.dropna(subset=["stark"])
att = {c: [int(((k0.stark == c) & k0["read" + g].notna()).sum()) for g in G] for c in CL}
N.add("KeptSmall", 100 * att["small"][3] / att["small"][0], "{:.0f}"); N.add("KeptReg", 100 * att["regular"][3] / att["regular"][0], "{:.0f}")
N.add("NewInOne", int((raw.stark.isna() & raw.star1.notna()).sum()), "{:,}")
switch = raw.dropna(subset=["stark", "star1"]); N.add("SwitchPct", 100 * (switch.stark != switch.star1).mean(), "{:.1f}"); N.add("SwitchSmall", 100 * ((switch.stark == "small") != (switch.star1 == "small")).mean(), "{:.1f}")

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.3))
s = grade("k")
for c, lab, col in [(1, "regular", ps.GREY), (0, "small", ps.ORANGE)]:
    ax[0].hist(s[s.cls == c].score, bins=40, density=True, histtype="step", lw=1.6, color=col, label=lab)
ax[0].set(title="(a) Kindergarten scores", xlabel="mean of reading and maths", ylabel="density"); ax[0].legend()
for j, (tag, col, lab) in enumerate([("small", ps.ORANGE, "small vs regular"), ("aide", ps.AQUA, "aide vs regular")]):
    for i, g in enumerate(G):
        r = res[g][tag]
        ax[1].errorbar(i + (j - 0.5) * 0.18, r["es"], yerr=[[r["es"] - r["eslo"]], [r["eshi"] - r["es"]]], fmt="o", color=col, capsize=3, label=lab if i == 0 else None)
ax[1].axhline(0, color=ps.INK2, lw=1); ax[1].set(title="(b) Effect size, Welch 95% CI", xticks=range(4), xticklabels=["K", "1", "2", "3"], xlabel="grade", ylabel="SD units"); ax[1].legend()
for c, col in [("small", ps.ORANGE), ("regular", ps.GREY), ("regular+aide", ps.AQUA)]:
    ax[2].plot(range(4), att[c], "o-", color=col, label=c)
ax[2].set(title="(c) K cohort still tested", xticks=range(4), xticklabels=["K", "1", "2", "3"], xlabel="grade", ylabel="children"); ax[2].legend()
ps.save(fig, fig_path(KEY, "effects"))

N.write({"grades": res, "attrition": att})
print("P06 done")
