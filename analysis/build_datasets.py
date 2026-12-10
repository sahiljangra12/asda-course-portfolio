"""Build the compact data files behind the ASDA Lab "Datasets" pages.

Reads the original files in analysis/raw/ (not committed; see SOURCES.md for where
each one comes from) and writes one small JSON file per dataset to
docs/assets/data/. The heavy lifting that needs the full data (aggregating
541,909 retail lines, matching Office transcripts to ratings) happens here;
everything a reader can change on the page (penalties, folds, thresholds,
subgroups) is computed live in the browser from these files.

Run:  python3 analysis/build_datasets.py
"""
from __future__ import annotations

import io
import json
import re
import tarfile
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
OUT = ROOT.parent / "docs" / "assets" / "data"
OUT.mkdir(parents=True, exist_ok=True)


def r(x, d=4):
    """Round numbers (and nested lists of numbers) for compact JSON."""
    if isinstance(x, (list, tuple, np.ndarray)):
        return [r(v, d) for v in x]
    if x is None or (isinstance(x, float) and np.isnan(x)):
        return None
    if isinstance(x, (np.integer, int)):
        return int(x)
    v = round(float(x), d)
    return int(v) if v == int(v) and abs(v) < 1e15 else v


def save(name, obj):
    p = OUT / f"{name}.json"
    p.write_text(json.dumps(obj, separators=(",", ":")))
    print(f"wrote {p.name:16s} {p.stat().st_size/1024:7.1f} KB")


def columns_block(df, cols, d=4):
    """Column-oriented numeric block: {name: [values...]}."""
    return {c: r(df[c].to_numpy(), d) for c in cols}


# ---------------------------------------------------------------- P01 Concrete
def concrete():
    f = RAW / "concrete.csv"
    if not f.exists():
        return
    df = pd.read_csv(f)
    cols = ["cement", "blast_furnace_slag", "fly_ash", "water", "superplasticizer",
            "coarse_aggregate", "fine_aggregate", "age"]
    save("p01", {
        "n": len(df), "y": "compressive_strength",
        "cols": columns_block(df, cols + ["compressive_strength"], 3),
    })


# ---------------------------------------------------------------- P02 Airfoil
def airfoil():
    f = RAW / "airfoil_self_noise.dat"
    if not f.exists():
        z = RAW / "airfoil.zip"
        if not z.exists():
            return
        with zipfile.ZipFile(z) as zz:
            f.write_bytes(zz.read("airfoil_self_noise.dat"))
    names = ["frequency", "angle", "chord", "velocity", "thickness", "sound"]
    df = pd.read_csv(f, sep=r"\s+", header=None, names=names)
    save("p02", {"n": len(df), "y": "sound", "cols": columns_block(df, names, 6)})


# ---------------------------------------------------------------- P03 Air quality
def airquality():
    z = RAW / "air_quality.zip"
    if not z.exists():
        return
    with zipfile.ZipFile(z) as zz:
        raw = pd.read_csv(io.BytesIO(zz.read("AirQualityUCI.csv")), sep=";", decimal=",")
    raw = raw.loc[:, ~raw.columns.str.startswith("Unnamed")].dropna(how="all")
    raw = raw.replace(-200, np.nan)
    ts = pd.to_datetime(raw["Date"] + " " + raw["Time"], format="%d/%m/%Y %H.%M.%S")
    raw["hour"] = ts.dt.hour
    raw["dow"] = ts.dt.dayofweek
    raw["month"] = ts.dt.to_period("M").astype(str)
    gt = ["CO(GT)", "NOx(GT)", "NO2(GT)", "C6H6(GT)", "NMHC(GT)"]
    sensors = ["PT08.S1(CO)", "PT08.S2(NMHC)", "PT08.S3(NOx)", "PT08.S4(NO2)", "PT08.S5(O3)"]
    weather = ["T", "RH", "AH"]
    missing = {c: int(raw[c].isna().sum()) for c in gt + sensors + weather}
    # Calibration table: rows where the reference CO analyser and every sensor are present.
    keep = ["CO(GT)"] + sensors + weather + ["hour"]
    cal = raw[keep + ["month"]].dropna().reset_index(drop=True)
    months = sorted(cal["month"].unique())
    cal["mi"] = cal["month"].map({m: i for i, m in enumerate(months)})
    # Hour-of-day profiles (weekday vs weekend) of the reference CO.
    raw["weekend"] = raw["dow"] >= 5
    prof = (raw.groupby(["weekend", "hour"])["CO(GT)"].agg(["mean", "std", "count"]).reset_index())
    monthly = raw.groupby("month")[["CO(GT)", "NOx(GT)", "T"]].mean().reset_index()
    save("p03", {
        "n": len(raw), "start": str(ts.min()), "end": str(ts.max()), "missing": missing,
        "cal": {"n": len(cal), "cols": columns_block(cal, keep + ["mi"], 2), "months": months},
        "profile": {k: r(prof[k].to_numpy(), 3) for k in ["hour", "mean", "std", "count"]} | {"weekend": prof["weekend"].astype(int).tolist()},
        "monthly": {"month": monthly["month"].tolist(), **{k: r(monthly[k].to_numpy(), 2) for k in ["CO(GT)", "NOx(GT)", "T"]}},
    })


# ---------------------------------------------------------------- P04 Hillstrom
def hillstrom():
    f = RAW / "hillstrom.csv"
    if not f.exists():
        return
    df = pd.read_csv(f)
    df["arm"] = df["segment"].map({"Mens E-Mail": "mens", "Womens E-Mail": "womens", "No E-Mail": "none"})
    df["hist_hi"] = (df["history"] >= df["history"].median()).astype(int)
    keys = ["arm", "newbie", "mens", "womens", "zip_code", "channel", "hist_hi"]
    g = df.groupby(keys).agg(n=("visit", "size"), visit=("visit", "sum"), conv=("conversion", "sum"),
                             spend=("spend", "sum"), spend2=("spend", lambda s: float((s ** 2).sum()))).reset_index()
    # Spend among buyers, per arm, for the bootstrap of average order value (a few hundred values each).
    buyers = {a: r(df.loc[(df.arm == a) & (df.spend > 0), "spend"].to_numpy(), 2) for a in ["mens", "womens", "none"]}
    save("p04", {
        "n": len(df), "history_median": r(df["history"].median(), 2),
        "cells": {c: (r(g[c].to_numpy(), 2) if pd.api.types.is_numeric_dtype(g[c]) else g[c].astype(str).tolist()) for c in g.columns},
        "buyers": buyers,
    })


# ---------------------------------------------------------------- P05 Online retail
def retail():
    z = RAW / "online_retail.zip"
    if not z.exists():
        return
    with zipfile.ZipFile(z) as zz:
        df = pd.read_excel(io.BytesIO(zz.read("Online Retail.xlsx")), dtype={"InvoiceNo": str, "StockCode": str})
    n_lines = len(df)
    df["value"] = df["Quantity"] * df["UnitPrice"]
    cancelled = df["InvoiceNo"].str.startswith("C")
    sales = df[~cancelled & (df["Quantity"] > 0) & (df["UnitPrice"] > 0)].copy()
    inv = sales.groupby("InvoiceNo").agg(value=("value", "sum"), items=("Quantity", "sum"), lines=("StockCode", "size"),
                                         country=("Country", "first"), date=("InvoiceDate", "first"), cust=("CustomerID", "first")).reset_index()
    inv["day"] = inv["date"].dt.date.astype(str)
    inv["dow"] = inv["date"].dt.dayofweek
    inv["hour"] = inv["date"].dt.hour
    daily = inv.groupby("day").agg(orders=("InvoiceNo", "size"), revenue=("value", "sum")).reset_index()
    country = inv.groupby("country").agg(orders=("InvoiceNo", "size"), revenue=("value", "sum")).sort_values("revenue", ascending=False).reset_index()
    cust = sales.dropna(subset=["CustomerID"]).groupby("CustomerID").agg(spend=("value", "sum"), orders=("InvoiceNo", "nunique")).reset_index()
    uk = inv["country"] == "United Kingdom"
    save("p05", {
        "n_lines": n_lines, "n_cancel_lines": int(cancelled.sum()), "n_missing_customer": int(df["CustomerID"].isna().sum()),
        "start": str(df["InvoiceDate"].min()), "end": str(df["InvoiceDate"].max()),
        "n_invoices": len(inv), "n_customers": len(cust), "n_countries": int(inv["country"].nunique()),
        "invoice": {"value": r(inv["value"].to_numpy(), 2), "uk": uk.astype(int).tolist(), "items": inv["items"].astype(int).tolist(),
                    "hour": inv["hour"].astype(int).tolist(), "dow": inv["dow"].astype(int).tolist()},
        "daily": {"day": daily["day"].tolist(), "orders": daily["orders"].astype(int).tolist(), "revenue": r(daily["revenue"].to_numpy(), 0)},
        "country": {"name": country["country"].tolist(), "orders": country["orders"].astype(int).tolist(), "revenue": r(country["revenue"].to_numpy(), 0)},
        "customer": {"spend": r(cust["spend"].to_numpy(), 2), "orders": cust["orders"].astype(int).tolist()},
    })


# ---------------------------------------------------------------- P06 Project STAR
def star():
    f = RAW / "STAR.csv"
    if not f.exists():
        return
    df = pd.read_csv(f)
    out = {"n": len(df), "grades": {}}
    for g in ["k", "1", "2", "3"]:
        sub = df[["star" + g, "read" + g, "math" + g, "gender", "ethnicity", "lunch" + g, "experience" + g, "school" + g, "schoolid" + g]].dropna(subset=["star" + g])
        sub = sub.dropna(subset=["read" + g, "math" + g])
        out["grades"][g] = {
            "cls": sub["star" + g].map({"small": 0, "regular": 1, "regular+aide": 2}).astype(int).tolist(),
            "read": r(sub["read" + g].to_numpy(), 0), "math": r(sub["math" + g].to_numpy(), 0),
            "girl": (sub["gender"] == "female").astype(int).tolist(),
            "afam": (sub["ethnicity"] == "afam").astype(int).tolist(),
            "free": (sub["lunch" + g] == "free").astype(int).tolist(),
        }
    # Who stayed in the study each year (attrition), by kindergarten class type.
    k = df.dropna(subset=["stark"])
    out["attrition"] = {c: [int(((k.stark == c) & k["read" + g].notna()).sum()) for g in ["k", "1", "2", "3"]] for c in ["small", "regular", "regular+aide"]}
    save("p06", out)


# ---------------------------------------------------------------- P07 Auto MPG
def auto():
    f = RAW / "auto-mpg.data"
    if not f.exists():
        return
    cols = ["mpg", "cylinders", "displacement", "horsepower", "weight", "acceleration", "model_year", "origin", "car_name"]
    df = pd.read_csv(f, sep=r"\s+", header=None, names=cols, na_values="?", quotechar='"')
    n_all = len(df)
    df = df.dropna().reset_index(drop=True)
    df["usa"] = (df["origin"] == 1).astype(int)
    df["japan"] = (df["origin"] == 3).astype(int)
    save("p07", {"n_all": n_all, "n": len(df), "y": "mpg", "names": df["car_name"].tolist(),
                 "cols": columns_block(df, ["mpg", "cylinders", "displacement", "horsepower", "weight", "acceleration", "model_year", "usa", "japan"], 2)})


# ---------------------------------------------------------------- P08 Digits
def digits():
    try:
        from sklearn.datasets import load_digits
    except ImportError:
        return
    d = load_digits()
    save("p08", {"n": int(d.data.shape[0]), "y": d.target.astype(int).tolist(),
                 "X": "".join("0123456789abcdefg"[int(v)] for v in d.data.ravel())})  # one base-32 character (0-16 -> 0-g) per pixel


# ---------------------------------------------------------------- P09 Kepler
def kepler():
    f = RAW / "kepler_koi_cumulative.csv"
    if not f.exists():
        return
    df = pd.read_csv(f, comment="#")
    lab = df["koi_disposition"].map({"CONFIRMED": 1, "FALSE POSITIVE": 0})
    feats = ["koi_period", "koi_duration", "koi_depth", "koi_prad", "koi_model_snr", "koi_impact", "koi_teq", "koi_steff"]
    sub = df.assign(y=lab).dropna(subset=["y"] + feats)
    sub = sub[(sub[["koi_period", "koi_duration", "koi_depth", "koi_prad", "koi_model_snr", "koi_teq"]] > 0).all(axis=1)]
    counts = df["koi_disposition"].value_counts().to_dict()
    cand = df[df["koi_disposition"] == "CANDIDATE"].dropna(subset=feats)
    cand = cand[(cand[["koi_period", "koi_duration", "koi_depth", "koi_prad", "koi_model_snr", "koi_teq"]] > 0).all(axis=1)]
    save("p09", {"n_all": len(df), "counts": {k: int(v) for k, v in counts.items()}, "n": len(sub),
                 "y": sub["y"].astype(int).tolist(), "cols": columns_block(sub, feats, 4),
                 "cand": columns_block(cand, feats, 4)})


# ---------------------------------------------------------------- P10 Stanford bunny
def bunny():
    f = RAW / "bunny.tar.gz"
    if not f.exists():
        return
    with tarfile.open(f) as t:
        txt = t.extractfile("bunny/reconstruction/bun_zipper.ply").read().decode("latin1").splitlines()
    nv = int(next(l for l in txt if l.startswith("element vertex")).split()[-1])
    nf = int(next(l for l in txt if l.startswith("element face")).split()[-1])
    start = txt.index("end_header") + 1
    V = np.array([list(map(float, l.split()[:3])) for l in txt[start:start + nv]])
    F = np.array([list(map(int, l.split()[1:4])) for l in txt[start + nv:start + nv + nf]])
    # Triangle areas give area-weighted surface sampling (uniform on the surface, not on the scan density).
    a = 0.5 * np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1)
    save("p10", {"nv": nv, "nf": nf, "area": r(a.sum(), 6),
                 "V": r((V * 1000).ravel(), 1)})  # millimetres (file is in metres)


# ---------------------------------------------------------------- Office (Lecture 16 notebook)
def office():
    fl, fr = RAW / "schrute.csv", RAW / "office_ratings.csv"
    if not (fl.exists() and fr.exists()):
        return
    MIN_CHARACTER_LINES, MIN_CHARACTER_EPISODES, MIN_CREATOR_EPISODES = 50, 5, 3
    lines = pd.read_csv(fl)
    ratings = pd.read_csv(fr)

    def norm_t(s):
        return s.astype("string").str.lower().str.replace(r"\.", "", regex=True).str.replace(r" \(part.*$", "", regex=True).str.strip()

    def norm_r(s):
        return (s.astype("string").str.lower().str.replace(r"\.", "", regex=True).str.replace(r" \(part.*$", "", regex=True)
                .str.replace(r": part.*$", "", regex=True).str.strip())

    lines["season"] = pd.to_numeric(lines["season"], errors="coerce")
    lines["character"] = lines["character"].astype("string").str.strip()
    lines["name"] = norm_t(lines["episode_name"])
    ratings["name"] = norm_r(ratings["title"])
    rs = ratings.groupby("name", as_index=False).agg(imdb_rating=("imdb_rating", "mean"), season=("season", "first"), title=("title", "first"))
    black = {"Everyone", "All", "Both", "Guy", "Girl", "Group"}
    cc = (lines.loc[~lines["character"].isin(black)].dropna(subset=["name", "character"])
          .groupby(["character", "name"]).size().rename("n_lines").reset_index())
    cs = cc.groupby("character").agg(total=("n_lines", "sum"), eps=("name", "nunique"))
    keep = cs.index[(cs.total >= MIN_CHARACTER_LINES) & (cs.eps >= MIN_CHARACTER_EPISODES)]
    chf = cc[cc.character.isin(keep)].assign(feature=lambda d: "character: " + d.character, value=lambda d: np.log2(d.n_lines))
    ec = lines[["name", "director", "writer"]].drop_duplicates().dropna(subset=["name"])
    rows = []
    for _, row in ec.iterrows():
        for kind in ["director", "writer"]:
            if pd.isna(row[kind]):
                continue
            for p in str(row[kind]).split(";"):
                if p.strip():
                    rows.append({"name": row["name"], "feature": f"{kind}: {p.strip()}", "value": 1.0})
    cf = pd.DataFrame(rows).drop_duplicates()
    ce = cf.groupby("feature")["name"].nunique()
    cf = cf[cf.feature.isin(ce.index[ce >= MIN_CREATOR_EPISODES])]
    sf = rs[["name", "season"]].dropna().assign(feature=lambda d: "season: " + d.season.astype(int).astype(str), value=1.0)
    long = pd.concat([chf[["name", "feature", "value"]], cf, sf[["name", "feature", "value"]]], ignore_index=True)
    Xw = long.pivot_table(index="name", columns="feature", values="value", aggfunc="max", fill_value=0.0).reset_index()
    mt = (rs[["name", "imdb_rating", "season", "title"]].merge(Xw, on="name", how="inner", validate="one_to_one")
          .dropna(subset=["imdb_rating"]).sort_values(["season", "name"]).reset_index(drop=True))
    feats = [c for c in mt.columns if c not in {"name", "imdb_rating", "season", "title"}]
    print(f"office: n={len(mt)} p={len(feats)}")
    save("office", {"n": len(mt), "y": "imdb_rating", "title": mt["title"].tolist(), "season": mt["season"].astype(int).tolist(),
                    "names": feats, "cols": {**columns_block(mt, feats, 4), "imdb_rating": r(mt["imdb_rating"].to_numpy(), 3)}})


if __name__ == "__main__":
    for fn in [concrete, airfoil, airquality, hillstrom, retail, star, auto, digits, kepler, bunny, office]:
        fn()
