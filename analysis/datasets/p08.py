"""P08 Handwritten digits: can one linear decision rule (a single logistic neuron) tell two
digits apart, which pairs are hardest, and why?

Unit of observation: one 8 x 8 image (64 ink counts, 0-16) with its true digit.
"""
from common import Numbers, fig_path, np, ps, st, rnd
from asda import loaders
import itertools

KEY = "p08"
X, y = loaders.digits()
X = X / 16.0
N = Numbers(KEY)
N.add("NImg", len(y), "{:,}"); N.add("PerMin", np.bincount(y).min(), "{:d}"); N.add("PerMax", np.bincount(y).max(), "{:d}")
N.add("ConstPix", int((X.std(0) == 0).sum()), "{:d}")
means = np.array([X[y == k].mean(0) for k in range(10)])
rng = np.random.default_rng(8)
test = np.zeros(len(y), bool)
for k in range(10):                                   # stratified 25% test set
    idx = np.flatnonzero(y == k); test[rng.choice(idx, len(idx) // 4, replace=False)] = True
N.add("NTest", int(test.sum()), "{:d}")
lams = [0.01, 0.1, 1.0, 10.0, 100.0]


def fit(Xa, ya, lam):
    return st.logistic_fit_penalized(st.add_intercept(Xa), ya, lam=lam, max_iter=60, tol=1e-8)


pairs = {}
for a, b in itertools.combinations(range(10), 2):
    tr = np.flatnonzero(~test & ((y == a) | (y == b))); te = np.flatnonzero(test & ((y == a) | (y == b)))
    ya = (y[tr] == b).astype(float)
    folds = st.kfold_indices(len(tr), 5, rng=a * 10 + b)
    cvll = []
    for lam in lams:
        ll = 0.0
        for f in folds:
            m = np.setdiff1d(np.arange(len(tr)), f)
            r = fit(X[tr][m], ya[m], lam)
            p = np.clip(st.logistic_predict(st.add_intercept(X[tr][f]), r["beta"]), 1e-12, 1 - 1e-12)
            ll += -np.sum(ya[f] * np.log(p) + (1 - ya[f]) * np.log(1 - p))
        cvll.append(ll / len(tr))
    lam = lams[int(np.argmin(cvll))]
    r = fit(X[tr], ya, lam)
    p = st.logistic_predict(st.add_intercept(X[te]), r["beta"]); yt = (y[te] == b).astype(float)
    r0 = fit(X[tr], ya, 1e-6)
    pairs[f"{a}{b}"] = {"lam": lam, "acc": float(np.mean((p >= 0.5) == yt)), "err": int(np.sum((p >= 0.5) != yt)), "n": len(te),
                        "auc": st.auc_score(yt, p), "dist": float(np.linalg.norm(means[a] - means[b])),
                        "wnorm": float(np.linalg.norm(r["beta"][1:])), "wnorm0": float(np.linalg.norm(r0["beta"][1:])), "w": rnd(r["beta"][1:], 3), "b0": float(r["beta"][0])}
acc = np.array([v["acc"] for v in pairs.values()]); dist = np.array([v["dist"] for v in pairs.values()])
keys = list(pairs.keys())
worst = sorted(keys, key=lambda k: pairs[k]["acc"])[:3]; nperfect = int(np.sum(acc == 1))
N.add("NPerfect", nperfect, "{:d}"); N.add("MeanAcc", 100 * acc.mean(), "{:.1f}")
for i, k in enumerate(worst):
    t = ["One", "Two", "Three"][i]
    N.add("Worst" + t, f"{k[0]} vs {k[1]}", "{}"); N.add("WorstAcc" + t, 100 * pairs[k]["acc"], "{:.1f}")
N.add("CorrDistAcc", np.corrcoef(dist, acc)[0, 1], "{:.2f}")
N.add("LamCommon", max(set(v["lam"] for v in pairs.values()), key=[v["lam"] for v in pairs.values()].count), "{:g}")
N.add("WRatio", np.median([v["wnorm0"] / v["wnorm"] for v in pairs.values()]), "{:.0f}")
# one-vs-rest all-digit classifier from the 10 logistic units (argmax): a ten-neuron output layer
W = []
for k in range(10):
    r = fit(X[~test], (y[~test] == k).astype(float), 1.0); W.append(r["beta"])
W = np.array(W); pred = np.argmax(st.add_intercept(X[test]) @ W.T, 1)
conf = np.zeros((10, 10), int)
for t, p in zip(y[test], pred): conf[t, p] += 1
N.add("OVRAcc", 100 * np.mean(pred == y[test]), "{:.1f}")

fig, ax = ps.subplots(1, 3, figsize=(11.5, 3.5))
grid = np.zeros((17, 44))
for k in range(10):
    r0, c0 = (k // 5) * 9, (k % 5) * 9; grid[r0:r0 + 8, c0:c0 + 8] = means[k].reshape(8, 8)
ax[0].imshow(grid, cmap="gray_r"); ax[0].set(title="(a) Mean image of each digit", xticks=[], yticks=[]); ax[0].grid(False)
A = np.ones((10, 10))
for k, v in pairs.items(): A[int(k[0]), int(k[1])] = A[int(k[1]), int(k[0])] = v["acc"]
im = ax[1].imshow(100 * A, cmap="viridis", vmin=90, vmax=100); ax[1].set(title="(b) Test accuracy, each pair (%)", xticks=range(10), yticks=range(10)); ax[1].grid(False)
fig.colorbar(im, ax=ax[1], fraction=.046)
k = worst[0]; w = np.array(pairs[k]["w"]).reshape(8, 8); mm = np.abs(w).max()
ax[2].imshow(w, cmap="RdBu_r", vmin=-mm, vmax=mm); ax[2].set(title=f"(c) Weights, {k[0]} vs {k[1]} (red: toward {k[1]})", xticks=[], yticks=[]); ax[2].grid(False)
ps.save(fig, fig_path(KEY, "pairs"))

N.write({"pairs": pairs, "conf": conf.tolist(), "test": np.flatnonzero(test).tolist()})
print("P08 done", worst, nperfect)
