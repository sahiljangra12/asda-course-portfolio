"""Figures for the Exams > Reading plots and tables guide.

Run from the repository root:  python3 analysis/exam_figures.py
Writes one SVG per plot type to docs/assets/exam/. Every figure is drawn in
code with simulated or textbook numbers; nothing is copied from course files.
Legends sit under the axes and labels are placed clear of the data, so nothing
overlaps at any size.
"""
from math import comb, exp, factorial, log, sqrt
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Circle, Polygon
from scipy.stats import beta as betad
from scipy.stats import norm

OUT = Path(__file__).resolve().parents[1] / "docs" / "assets" / "exam"
OUT.mkdir(parents=True, exist_ok=True)

OX, FOREST, OCHRE, SLATE = "#9b1c31", "#1d6a47", "#b5700b", "#4f6478"
INK, SOFT, GREY, RULE = "#17140f", "#4a4540", "#8a837a", "#d9d4cb"

plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 11, "svg.fonttype": "path",
    "savefig.transparent": True, "savefig.bbox": "tight", "savefig.pad_inches": 0.08, "axes.spines.top": False, "axes.spines.right": False,
    "axes.edgecolor": SOFT, "axes.labelcolor": INK, "xtick.color": SOFT, "ytick.color": SOFT,
    "text.color": INK, "legend.frameon": False, "legend.fontsize": 10, "lines.linewidth": 2.2,
    "axes.titlesize": 11, "axes.titleweight": "bold", "axes.titlecolor": INK, "axes.titlepad": 8,
})
rng = np.random.default_rng(7)


def new(w=6.4, h=3.9, ncols=1, **kw):
    return plt.subplots(1, ncols, figsize=(w, h), layout="constrained", **kw)


def legend(fig, ncol=3, handles=None, labels=None):
    if handles is None:
        fig.legend(loc="outside lower center", ncol=ncol, handlelength=2.2, columnspacing=1.6)
    else:
        fig.legend(handles, labels, loc="outside lower center", ncol=ncol, handlelength=2.2, columnspacing=1.6)


def save(fig, name):
    fig.savefig(OUT / f"{name}.svg")
    plt.close(fig)


# 1 Posterior probability against number of flips
fig, ax = new()
n = [0, 5, 10, 15, 20]
p1 = [0.50, 0.36, 0.58, 0.55, 0.82]
ax.plot(n, p1, "o-", color=OX, ms=7, label=r"$P(H_1\mid$ data$)$")
ax.plot(n, [1 - v for v in p1], "s--", color=FOREST, ms=7, label=r"$P(H_2\mid$ data$)$")
ax.set(xlabel="number of flips observed", ylabel="posterior probability", ylim=(0, 1), xticks=n)
ax.grid(axis="y", color=RULE, lw=0.8)
legend(fig, 2)
save(fig, "posterior-flips")

# 2 Residuals against fitted values: three patterns
fig, axs = new(9.2, 3.4, 3, sharey=True)
x = rng.uniform(2, 8, 70)
for ax, e, c, t in [(axs[0], rng.normal(0, 1, 70), OX, "Even band"),
                    (axs[1], rng.normal(0, 1, 70) * (0.25 + 0.3 * (x - 2)), FOREST, "Funnel"),
                    (axs[2], 0.55 * (x - 5) ** 2 - 2.2 + rng.normal(0, 0.45, 70), SLATE, "Curve")]:
    ax.scatter(x, e, s=14, color=c)
    ax.axhline(0, color=GREY, ls="--", lw=1.2)
    ax.set_title(t)
    ax.set_xlabel(r"fitted value $\hat y$")
axs[0].set_ylabel("residual $e$")
save(fig, "residual-patterns")

# 3 Coefficient paths: ridge and lasso
fig, axs = new(9.2, 3.6, 2, sharey=True)
lam = np.logspace(-2, 3, 300)
b = [2.0, 0.8, 0.3, -1.2]
cols = [OX, OCHRE, SLATE, FOREST]
for bj, c in zip(b, cols):
    axs[0].plot(lam, bj * 8 / (8 + lam), color=c)
    axs[1].plot(lam, np.sign(bj) * np.maximum(abs(bj) - lam / 16, 0), color=c)
for ax, t in zip(axs, ["Plot A", "Plot B"]):
    ax.set_xscale("log")
    ax.axhline(0, color=GREY, lw=1)
    ax.set_title(t)
    ax.set_xlabel(r"penalty $\lambda$ (log scale)")
axs[0].set_ylabel(r"coefficient $\hat\beta_j(\lambda)$")
save(fig, "coefficient-paths")

# 4 Training error and cross-validation error against degree
fig, ax = new()
d = np.arange(1, 9)
tr = [42, 22, 13, 10, 8, 6.5, 5, 4]
cv = [40, 24, 16, 14.5, 15, 17, 21, 27]
se = [3, 2.5, 2, 1.8, 2, 2.3, 2.6, 3]
ax.plot(d, tr, "s--", color=INK, ms=6, label="training MSE")
ax.errorbar(d, cv, yerr=se, fmt="o-", color=OX, ms=7, capsize=3, label="5-fold CV MSE ± 1 SE")
ax.axhline(14.5 + 1.8, color=FOREST, ls=":", lw=2, label="CV minimum + 1 SE")
ax.set(xlabel="polynomial degree", ylabel="mean squared error", xticks=d)
legend(fig, 3)
save(fig, "train-vs-cv")

# 5 Probability tree
fig, ax = new(7.6, 3.9)
ax.axis("off")
ax.set(xlim=(0, 10), ylim=(0, 6))


def box(x, y, s, c=INK):
    ax.text(x, y, s, ha="center", va="center", fontsize=11, color=c,
            bbox=dict(boxstyle="round,pad=0.4", fc="white", ec=c, lw=1.2))


def arrow(x1, y1, x2, y2, s, above=True):
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1), arrowprops=dict(arrowstyle="-|>", color=SOFT, lw=1.3))
    ax.text((x1 + x2) / 2, (y1 + y2) / 2 + (0.36 if above else -0.36), s, ha="center", va="center", fontsize=10, color=OX)


box(0.7, 3, "start")
box(3.6, 4.6, "machine 1")
box(3.6, 1.4, "machine 2")
arrow(1.25, 3.25, 2.75, 4.45, "0.30")
arrow(1.25, 2.75, 2.75, 1.55, "0.70", above=False)
for y0, pd, joint in [(4.6, "0.10", r"$0.30\times0.10=0.030$"), (1.4, "0.02", r"$0.70\times0.02=0.014$")]:
    box(6.5, y0 + 0.75, "defective", FOREST)
    box(6.5, y0 - 0.75, "good", SLATE)
    arrow(4.5, y0 + 0.15, 5.6, y0 + 0.7, pd)
    arrow(4.5, y0 - 0.15, 5.75, y0 - 0.7, f"{1 - float(pd):.2f}", above=False)
    ax.text(7.55, y0 + 0.75, joint, ha="left", va="center", fontsize=10.5)
save(fig, "probability-tree")

# 6 PMF spikes and CDF steps
fig, axs = new(8.6, 3.5, 2)
xs = [0, 1, 2, 3]
pm = [0.2, 0.3, 0.4, 0.1]
F = np.cumsum(pm)
axs[0].vlines(xs, 0, pm, color=OX, lw=3)
axs[0].plot(xs, pm, "o", color=OX, ms=7)
axs[0].set(title="PMF", xlabel="$x$", ylabel="$P(X=x)$", xticks=xs, ylim=(0, 0.5))
lv = [0] + list(F)
ed = [-1] + xs + [4]
for i in range(5):
    axs[1].hlines(lv[i], ed[i], ed[i + 1], color=OX, lw=2.6)
for i, xi in enumerate(xs):
    axs[1].plot(xi, F[i], "o", color=OX, ms=7)
    axs[1].plot(xi, lv[i], "o", color=OX, mfc="white", ms=7)
axs[1].set(title="CDF", xlabel="$x$", ylabel=r"$F(x)=P(X\leq x)$", xticks=xs, ylim=(-0.05, 1.08))
save(fig, "pmf-cdf")

# 7 Normal curve with a shaded area
fig, ax = new()
z = np.linspace(-4, 4, 400)
ax.plot(z, norm.pdf(z), color=INK)
zz = np.linspace(-1, 2, 200)
ax.fill_between(zz, norm.pdf(zz), color=OX, alpha=0.3, label=r"area $=\Phi(2)-\Phi(-1)=0.8185$")
for v in (-1, 2):
    ax.vlines(v, 0, norm.pdf(v), color=OX, lw=1.6)
ax.set(xlabel=r"$z=(x-\mu)/\sigma$", ylabel="density", ylim=(0, 0.43))
legend(fig, 1)
save(fig, "normal-area")

# 8 Population against the sampling distribution of the mean
fig, ax = new()
v = np.linspace(2, 22, 500)
ax.plot(v, norm.pdf(v, 12, 4), color=GREY, ls="--", label=r"one observation, SD $=4$")
for nn, c in [(4, OX), (16, OCHRE), (64, FOREST)]:
    ax.plot(v, norm.pdf(v, 12, 4 / sqrt(nn)), color=c, label=rf"$\bar X$, $n={nn}$, SD $={4 / sqrt(nn):g}$")
ax.set(xlabel="value", ylabel="density")
legend(fig, 2)
save(fig, "sampling-distribution")

# 9 Stacked confidence intervals
fig, ax = new(6.4, 4.2)
r2 = np.random.default_rng(3)
mu, sig, nn, hit = 50, 6, 16, 0
rows = []
while len(rows) < 25:
    m = r2.normal(mu, sig / sqrt(nn))
    half = 1.96 * sig / sqrt(nn)
    rows.append((m, half, abs(m - mu) <= half))
if sum(not r[2] for r in rows) != 1:
    rows[17] = (mu - 3.6, 1.96 * sig / sqrt(nn), False)
    rows = [(m, h, ok if i == 17 else True) if (ok or i == 17) else (mu + 0.8, h, True) for i, (m, h, ok) in enumerate(rows)]
for i, (m, h, ok) in enumerate(rows):
    c = OX if ok else FOREST
    ax.hlines(i, m - h, m + h, color=c, lw=2.2)
    ax.plot(m, i, "o", color=c, ms=4.5)
ax.axvline(mu, color=INK, ls="--", lw=1.6)
ax.set(xlabel="value", ylabel="sample number", yticks=[0, 4, 9, 14, 19, 24], yticklabels=[1, 5, 10, 15, 20, 25])
h1 = plt.Line2D([], [], color=OX, lw=2.2)
h2 = plt.Line2D([], [], color=FOREST, lw=2.2)
h3 = plt.Line2D([], [], color=INK, ls="--", lw=1.6)
legend(fig, 3, [h3, h1, h2], [r"true $\mu$", "interval covers $\\mu$", "interval misses"])
save(fig, "ci-coverage")

# 10 Null density, rejection region and p-value
fig, ax = new()
z = np.linspace(-3.6, 3.6, 500)
ax.plot(z, norm.pdf(z), color=INK)
zr = np.linspace(1.645, 3.6, 200)
ax.fill_between(zr, norm.pdf(zr), color=FOREST, alpha=0.28, label=r"rejection region, area $\alpha=0.05$")
zp = np.linspace(2.5, 3.6, 100)
ax.fill_between(zp, norm.pdf(zp), color=OX, alpha=0.75, label=r"$p$-value $=0.006$")
ax.axvline(1.645, color=FOREST, ls=":", lw=1.8)
ax.axvline(2.5, color=OX, lw=1.8)
ax.set(xlabel=r"test statistic $Z$ when $H_0$ is true", ylabel="density", ylim=(0, 0.46),
       xticks=[-3, -2, -1, 0, 1, 1.645, 2.5], xticklabels=["−3", "−2", "−1", "0", "1", "1.645", "2.5"])
ax.text(1.56, 0.435, "critical\nvalue", ha="right", va="top", fontsize=9.5, color=FOREST)
ax.text(2.56, 0.435, "observed\n" + r"$z=2.5$", ha="left", va="top", fontsize=9.5, color=OX)
legend(fig, 2)
save(fig, "rejection-region")

# 11 Two densities: Type I and Type II error
fig, ax = new()
z = np.linspace(-4, 7, 600)
c0 = 1.645
ax.plot(z, norm.pdf(z), color=INK, label="statistic under $H_0$")
ax.plot(z, norm.pdf(z, 2.8), color=OX, label="statistic under $H_1$")
a = np.linspace(c0, 7, 200)
bb = np.linspace(-4, c0, 200)
ax.fill_between(a, norm.pdf(a), color=FOREST, alpha=0.5, label=r"$\alpha$ (Type I)")
ax.fill_between(bb, norm.pdf(bb, 2.8), color=SLATE, alpha=0.4, label=r"$\beta$ (Type II)")
ax.axvline(c0, color=INK, ls=":", lw=1.6, label="cut-off")
ax.set(xlabel="test statistic", ylabel="density")
legend(fig, 3)
save(fig, "error-types")

# 12 Log-likelihood curve
fig, ax = new()
lamv = np.linspace(0.4, 5.2, 300)
ax.plot(lamv, -6 * lamv + 12 * np.log(lamv), color=OX, label="$n=6$ observations")
ax.plot(lamv, (-24 * lamv + 48 * np.log(lamv)) - (-24 * 2 + 48 * log(2)) + (-12 + 12 * log(2)), color=SLATE, ls="--", label="$n=24$, shifted to the same peak")
ax.axvline(2, color=FOREST, ls=":", lw=1.8, label=r"MLE $\hat\lambda=\bar x=2$")
ax.set(xlabel=r"$\lambda$", ylabel=r"log-likelihood $\ell(\lambda)$", ylim=(-16, -2.5))
legend(fig, 1)
save(fig, "log-likelihood")

# 13 Bootstrap histogram
fig, ax = new()
bs = np.random.default_rng(5).poisson(2, (20000, 4)).mean(axis=1)
ax.hist(bs, bins=np.arange(-0.125, 6.2, 0.25), color=OX, alpha=0.75, edgecolor="white")
ax.axvline(2, color=FOREST, ls="--", lw=2, label=r"original estimate $\hat\lambda=2$")
lo, hi = np.percentile(bs, [2.5, 97.5])
ax.axvspan(lo, hi, color=OCHRE, alpha=0.14, label="middle 95% of replicates")
ax.set(xlabel=r"bootstrap estimate $\hat\lambda^{*}$", ylabel="number of resamples", xlim=(-0.2, 5.2))
legend(fig, 2)
save(fig, "bootstrap-histogram")

# 14 Prior, likelihood and posterior
fig, ax = new()
th = np.linspace(0.001, 0.999, 400)
lik = th ** 4 * (1 - th)
ax.plot(th, betad.pdf(th, 2, 3), color=GREY, ls="--", label="prior Beta(2, 3)")
ax.plot(th, lik / lik.max() * 2.46, color=OCHRE, ls=":", lw=2.4, label="likelihood, 4 heads in 5 (rescaled)")
ax.plot(th, betad.pdf(th, 6, 4), color=OX, label="posterior Beta(6, 4)")
ax.vlines(0.625, 0, betad.pdf(0.625, 6, 4), color=OX, lw=1.2)
ax.vlines(0.8, 0, 2.46, color=OCHRE, lw=1.2)
ax.set(xlabel=r"$\theta$", ylabel="density", ylim=(0, 2.9), xticks=[0, 0.2, 0.4, 0.625, 0.8, 1], xticklabels=["0", "0.2", "0.4", "0.625\nMAP", "0.8\nMLE", "1"])
legend(fig, 1)
save(fig, "prior-posterior")

# 15 Scatter with an unusual point
fig, axs = new(9.4, 3.5, 3, sharey=True)
r3 = np.random.default_rng(2)
xb = np.linspace(1, 5, 14)
yb = 1 + xb + r3.normal(0, 0.35, 14)
for ax, (px, py), t in zip(axs, [(3, 9), (12, 13.1), (12, 4)], ["Unusual in $y$ only", "Far in $x$, on the trend", "Far in $x$, off the trend"]):
    ax.scatter(xb, yb, s=16, color=GREY)
    ax.scatter([px], [py], s=70, color=FOREST, zorder=3)
    g = np.linspace(0, 13, 10)
    c1 = np.polyfit(xb, yb, 1)
    c2 = np.polyfit(np.append(xb, px), np.append(yb, py), 1)
    ax.plot(g, np.polyval(c1, g), color=INK, ls="--", lw=1.4)
    ax.plot(g, np.polyval(c2, g), color=OX, lw=2)
    ax.set_title(t)
    ax.set_xlabel("$x$")
axs[0].set_ylabel("$y$")
h1 = plt.Line2D([], [], color=INK, ls="--", lw=1.4)
h2 = plt.Line2D([], [], color=OX, lw=2)
h3 = plt.Line2D([], [], color=FOREST, marker="o", ls="", ms=8)
legend(fig, 3, [h1, h2, h3], ["fit without the point", "fit with the point", "the unusual point"])
save(fig, "unusual-point")

# 16 Bias squared, variance and test error against complexity
fig, ax = new()
cx = np.linspace(1, 10, 300)
bias2 = 6 / cx ** 1.4
var = 0.08 * cx ** 1.4
test = bias2 + var + 1
ax.plot(cx, bias2, color=OX, label="bias²")
ax.plot(cx, var, color=OCHRE, label="variance")
ax.plot(cx, np.ones_like(cx), color=GREY, ls=":", label=r"noise $\sigma^2$")
ax.plot(cx, test, color=FOREST, lw=3, label="expected test error")
ax.plot(cx, 2.6 / cx ** 1.1 + 0.05, color=INK, ls="--", label="training error")
k = int(np.argmin(test))
ax.plot(cx[k], test[k], "o", color=FOREST, ms=9, mfc="white", mew=2.2, label="best complexity")
ax.set(xlabel="model complexity", ylabel="error", ylim=(0, 6))
legend(fig, 3)
save(fig, "bias-variance")

# 17 Same data, three polynomial fits
fig, axs = new(9.4, 3.4, 3, sharey=True)
r4 = np.random.default_rng(4)
xd = np.sort(r4.uniform(-2, 2, 22))
yd = np.sin(1.4 * xd) + 0.4 * xd + r4.normal(0, 0.3, 22)
g = np.linspace(-2, 2, 300)
for ax, deg in zip(axs, [1, 3, 14]):
    ax.scatter(xd, yd, s=14, color=GREY)
    ax.plot(g, np.sin(1.4 * g) + 0.4 * g, color=INK, ls=":", lw=1.3)
    with np.errstate(all="ignore"):
        co = np.polynomial.polynomial.Polynomial.fit(xd, yd, deg)
    ax.plot(g, np.clip(co(g), -4, 4), color=OX)
    ax.set(title=f"degree {deg}", xlabel="$x$", ylim=(-3, 3))
axs[0].set_ylabel("$y$")
h1 = plt.Line2D([], [], color=INK, ls=":", lw=1.3)
h2 = plt.Line2D([], [], color=OX)
legend(fig, 2, [h1, h2], ["true curve", "fitted polynomial"])
save(fig, "polynomial-fits")

# 18 AIC and BIC against model size (n = 100)
fig, ax = new()
p = np.arange(1, 9)
fit = np.array([160, 110, 70, 66.5, 65.2, 64.3, 63.6, 63.0])
aic = fit + 2 * (p + 2)
bic = fit + log(100) * (p + 2)
ax.plot(p, fit, "--", color=INK, label=r"fit term $n\log(RSS/n)$")
ax.plot(p, aic, "o-", color=OX, label="AIC")
ax.plot(p, bic, "s-", color=FOREST, label="BIC")
ax.plot(p[aic.argmin()], aic.min(), "o", ms=14, mfc="none", mec=OX, mew=2)
ax.plot(p[bic.argmin()], bic.min(), "s", ms=14, mfc="none", mec=FOREST, mew=2)
ax.set(xlabel="number of predictors", ylabel="criterion (smaller is better)", xticks=p)
legend(fig, 3)
save(fig, "aic-bic")

# 19 Diamond or circle with RSS ellipses
fig, axs = new(8.6, 4.1, 2)


def rss_fn(u, w):
    return (u - 2.2) ** 2 + 1.6 * (w - 0.5) ** 2 + 0.3 * (u - 2.2) * (w - 0.5)


b1, b2 = np.meshgrid(np.linspace(-1.6, 3.6, 300), np.linspace(-1.9, 2.6, 300))
axs[0].add_patch(Polygon([[1.2, 0], [0, 1.2], [-1.2, 0], [0, -1.2]], color=OX, alpha=0.28))
axs[1].add_patch(Circle((0, 0), 1.2, color=OCHRE, alpha=0.32))
tt = np.linspace(0, 2 * np.pi, 4000)
cxp, cyp = 1.2 * np.cos(tt), 1.2 * np.sin(tt)
vals = rss_fn(cxp, cyp)
j = int(vals.argmin())
touch = [(1.2, 0.0, rss_fn(1.2, 0.0)), (cxp[j], cyp[j], vals[j])]
for ax, (tx, ty, lvl), t in zip(axs, touch, ["Diamond: $|\\beta_1|+|\\beta_2|\\leq t$", "Circle: $\\beta_1^2+\\beta_2^2\\leq t^2$"]):
    ax.contour(b1, b2, rss_fn(b1, b2), levels=sorted({0.12, 0.6, lvl, lvl + 1.5}), colors=INK, linewidths=0.9)
    ax.plot(2.2, 0.5, "+", color=INK, ms=11, mew=2)
    ax.plot(tx, ty, "o", color=FOREST, ms=9, zorder=5)
    ax.axhline(0, color=GREY, lw=0.8)
    ax.axvline(0, color=GREY, lw=0.8)
    ax.set(title=t, xlabel=r"$\beta_1$", aspect="equal", xlim=(-1.6, 3.6), ylim=(-1.9, 2.6))
axs[0].set_ylabel(r"$\beta_2$")
h1 = plt.Line2D([], [], color=INK, marker="+", ls="", ms=11, mew=2)
h2 = plt.Line2D([], [], color=FOREST, marker="o", ls="", ms=9)
h3 = plt.Line2D([], [], color=INK, lw=0.9)
legend(fig, 3, [h1, h2, h3], ["least-squares estimate", "penalised solution", "contours of RSS"])
save(fig, "penalty-geometry")

# 20 Sigmoid with a threshold line
fig, ax = new()
e = np.linspace(-7, 7, 400)
ax.plot(e, 1 / (1 + np.exp(-e)), color=OX, label=r"$\hat\pi=\sigma(\eta)$")
ax.axhline(0.5, color=GREY, ls=":", lw=1.6, label="threshold $c=0.5$")
ax.axhline(0.8, color=SLATE, ls="--", lw=1.6, label="threshold $c=0.8$")
ax.plot([0, log(4)], [0.5, 0.8], "o", color=FOREST, ms=8, label=r"where $\hat\pi=c$: $\eta=0$ and $\eta=\log 4$")
ax.set(xlabel=r"score $\eta=\beta_0+x^\top\beta$", ylabel=r"probability $\hat\pi$", ylim=(-0.03, 1.03))
legend(fig, 2)
save(fig, "sigmoid-threshold")

# 21 Decision boundary in the plane
fig, ax = new(6.4, 4.3)
g = np.linspace(-1, 3.2, 10)
ax.fill_between(g, 2 * g - 1, -5, color=OX, alpha=0.08)
ax.plot(g, 2 * g - 1, color=OX, label=r"$c=0.5$: $x_2=2x_1-1$")
ax.plot(g, 2 * g - 1 - log(4), color=FOREST, ls="--", label=r"$c=0.8$: $x_2=2x_1-2.386$")
ax.text(-0.6, 3.2, "predict 0", fontsize=11, color=SOFT)
ax.text(2.0, -3.6, "predict 1", fontsize=11, color=OX)
ax.set(xlabel="$x_1$", ylabel="$x_2$", xlim=(-1, 3.2), ylim=(-4.5, 4.5))
legend(fig, 2)
save(fig, "decision-boundary")

# 22 Sensitivity, specificity and precision against the threshold
fig, ax = new()
yv = np.array([1, 1, 0, 1, 0, 1, 0, 0])
pv = np.array([0.92, 0.85, 0.74, 0.66, 0.58, 0.45, 0.30, 0.12])
cs = np.linspace(0.02, 0.98, 400)
sens, spec, prec = [], [], []
for c in cs:
    yh = pv >= c
    tp, fp = (yh & (yv == 1)).sum(), (yh & (yv == 0)).sum()
    fn, tn = (~yh & (yv == 1)).sum(), (~yh & (yv == 0)).sum()
    sens.append(tp / 4)
    spec.append(tn / 4)
    prec.append(tp / (tp + fp) if tp + fp else np.nan)
ax.step(cs, sens, color=OX, where="post", label="sensitivity")
ax.step(cs, spec, color=FOREST, where="post", label="specificity")
ax.step(cs, prec, color=OCHRE, where="post", ls="--", label="precision")
ax.set(xlabel="threshold $c$", ylabel="value", ylim=(-0.04, 1.06))
ax.grid(axis="y", color=RULE, lw=0.8)
legend(fig, 3)
save(fig, "metrics-threshold")

# 23 Count data with a fitted exponential mean
fig, ax = new()
r5 = np.random.default_rng(9)
xc = np.sort(r5.uniform(0, 4, 70))
ax.scatter(xc, r5.poisson(2 * 1.5 ** xc), s=16, color=GREY, label="observed counts")
ax.plot(xc, 2 * 1.5 ** xc, color=OX, label=r"fitted mean $\hat\mu=2\,(1.5)^{x}$")
ax.set(xlabel="$x$", ylabel="count $y$")
legend(fig, 2)
save(fig, "poisson-fit")

# 24 Input space and hidden space for XNOR
fig, axs = new(8.6, 3.9, 2)
for ax, pts, t, xl, yl in [
    (axs[0], [((0, 0), 1), ((1, 1), 1), ((0, 1), 0), ((1, 0), 0)], "Input space", "$x_1$", "$x_2$"),
    (axs[1], [((0, 1), 1), ((1, 0), 1), ((0, 0), 0)], "Hidden space", "$a_1$ (AND unit)", "$a_2$ (NOR unit)")]:
    for (px, py), cl in pts:
        ax.plot(px, py, "o" if cl else "X", color=OX if cl else FOREST, ms=13)
    ax.set(title=t, xlabel=xl, ylabel=yl, xlim=(-0.35, 1.35), ylim=(-0.35, 1.35), xticks=[0, 1], yticks=[0, 1], aspect="equal")
axs[1].plot([-0.3, 0.8], [0.8, -0.3], color=INK, ls="--", lw=1.6)
h1 = plt.Line2D([], [], color=OX, marker="o", ls="", ms=11)
h2 = plt.Line2D([], [], color=FOREST, marker="X", ls="", ms=11)
h3 = plt.Line2D([], [], color=INK, ls="--", lw=1.6)
legend(fig, 3, [h1, h2, h3], ["class 1", "class 0", "$a_1+a_2=0.5$"])
save(fig, "xnor-spaces")

print("wrote", len(list(OUT.glob("*.svg"))), "figures to", OUT)
