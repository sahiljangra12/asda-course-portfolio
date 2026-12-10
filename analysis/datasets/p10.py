"""P10 Stanford bunny: how much of a 3-D shape do a mean vector and a covariance matrix capture,
and how does the centroid of a random sample of surface points behave?

Unit of observation: one vertex of the reconstructed surface mesh (x, y, z in millimetres).
"""
from common import Numbers, fig_path, np, ps, st, rnd
from asda import loaders

KEY = "p10"
V, F = loaders.bunny()
N = Numbers(KEY)
n = len(V)
N.add("NV", n, "{:,}"); N.add("NF", len(F), "{:,}")
mu = V.mean(0); S = np.cov(V.T, ddof=0)
for j, a in enumerate("XYZ"):
    N.add("Mu" + a, mu[j], "{:.1f}"); N.add("Sd" + a, np.sqrt(S[j, j]), "{:.1f}"); N.add("Range" + a, np.ptp(V[:, j]), "{:.0f}")
ev, U = np.linalg.eigh(S); ev, U = ev[::-1], U[:, ::-1]
N.add("EigOne", ev[0], "{:,.0f}"); N.add("EigTwo", ev[1], "{:,.0f}"); N.add("EigThree", ev[2], "{:,.0f}"); N.add("VarShare", 100 * ev[0] / ev.sum(), "{:.0f}")
R = S / np.sqrt(np.outer(np.diag(S), np.diag(S)))
N.add("RXY", R[0, 1], "{:.2f}"); N.add("RXZ", R[0, 2], "{:.2f}"); N.add("RYZ", R[1, 2], "{:.2f}")
# area-weighted (uniform-on-surface) moments vs vertex moments: the scanner's sampling design
A = 0.5 * np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1)
C = V[F].mean(1); w = A / A.sum(); mu_s = (C * w[:, None]).sum(0)
N.add("Area", A.sum() / 100, "{:,.0f}"); N.add("CentShift", np.linalg.norm(mu_s - mu), "{:.1f}")
N.add("MuSY", mu_s[1], "{:.1f}")

# -------- Gaussian check: share inside the k-sigma ellipse in each 2-D view vs 1 - exp(-k^2/2) --------
views = {"front": (0, 1), "side": (2, 1), "top": (0, 2)}
cover = {}
for vname, (a, b) in views.items():
    S2 = S[np.ix_([a, b], [a, b])]; D = V[:, [a, b]] - mu[[a, b]]
    m2 = np.einsum("ij,jk,ik->i", D, np.linalg.inv(S2), D)
    cover[vname] = {k: float(np.mean(m2 <= k * k)) for k in (1, 2)}
N.add("CovFrontOne", 100 * cover["front"][1], "{:.1f}"); N.add("CovFrontTwo", 100 * cover["front"][2], "{:.1f}")
N.add("GaussOne", 100 * (1 - np.exp(-0.5)), "{:.1f}"); N.add("GaussTwo", 100 * (1 - np.exp(-2)), "{:.1f}")
# marginal shape and Chebyshev (L4)
y = V[:, 1]; z = (y - y.mean()) / y.std()
N.add("SkewY", np.mean(z ** 3), "{:.2f}"); N.add("KurtY", np.mean(z ** 4), "{:.2f}")
N.add("TwoSdY", 100 * np.mean(np.abs(z) >= 2), "{:.1f}"); N.add("ChebTwo", 25, "{:d}")

# -------- CLT for the centroid --------
rng = np.random.default_rng(10)
clt = {}
for m in [1, 5, 20, 100]:
    means = V[rng.integers(0, n, (5000, m)), 1].mean(1)
    clt[m] = {"sd": float(means.std(ddof=1)), "theory": float(y.std() / np.sqrt(m)), "skew": float(((means - means.mean()) ** 3).mean() / means.std() ** 3)}
N.add("SdTwenty", clt[20]["sd"], "{:.2f}"); N.add("ThTwenty", clt[20]["theory"], "{:.2f}"); N.add("SkewOne", clt[1]["skew"], "{:.2f}"); N.add("SkewTwenty", clt[20]["skew"], "{:.2f}")
# surface-uniform sampling: draw triangles with prob proportional to area
tri = rng.choice(len(F), size=(5000, 20), p=w)
ms = C[tri, 1].mean(1)
N.add("SurfMeanTwenty", ms.mean(), "{:.1f}"); N.add("VertMeanTwenty", V[rng.integers(0, n, (5000, 20)), 1].mean(1).mean(), "{:.1f}")

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.6))
sub = V[rng.choice(n, 4000, replace=False)]
a, b = views["front"]
ax[0].scatter(sub[:, a], sub[:, b], s=1, color=ps.BLUE, alpha=.5)
S2 = S[np.ix_([a, b], [a, b])]; e2, U2 = np.linalg.eigh(S2); t = np.linspace(0, 2 * np.pi, 200)
for k, ls in [(1, "-"), (2, "--")]:
    E = (U2 @ np.diag(k * np.sqrt(e2)) @ np.vstack([np.cos(t), np.sin(t)])).T + mu[[a, b]]
    ax[0].plot(E[:, 0], E[:, 1], color=ps.INK, ls=ls, lw=1.2)
for j in range(2): ax[0].plot(*np.c_[mu[[a, b]] - 2 * np.sqrt(e2[j]) * U2[:, j], mu[[a, b]] + 2 * np.sqrt(e2[j]) * U2[:, j]], color=ps.ORANGE, lw=1.8)
ax[0].set_aspect("equal"); ax[0].set(title="(a) Front view, 1 and 2 SD ellipses", xlabel="x (mm)", ylabel="y (mm)")
ax[1].hist(y, bins=60, density=True, color=ps.BLUE, alpha=.8); g = np.linspace(y.min(), y.max(), 200)
ax[1].plot(g, st.stats.norm.pdf(g, y.mean(), y.std()), color=ps.ORANGE); ax[1].set(title="(b) Height of the vertices", xlabel="y (mm)", ylabel="density")
for m, col in [(1, ps.GREY), (5, ps.AQUA), (20, ps.BLUE)]:
    means = V[rng.integers(0, n, (5000, m)), 1].mean(1)
    ax[2].hist(means, bins=60, density=True, histtype="step", color=col, lw=1.5, label=f"n = {m}")
ax[2].set(title="(c) Mean height of n random vertices", xlabel="sample mean of y (mm)", ylabel="density"); ax[2].legend()
ps.save(fig, fig_path(KEY, "shape"))

N.write({"mu": rnd(mu, 3), "cov": rnd(S, 3), "eig": rnd(ev, 3), "axes": rnd(U, 4), "cover": cover, "clt": clt, "mu_surface": rnd(mu_s, 3)})
print("P10 done")
