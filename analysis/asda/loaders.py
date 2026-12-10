"""Load each project dataset from analysis/raw/ and apply the documented cleaning choices.

Every choice made here (dropping, recoding, treating missing values) is stated in
the docstring of the loader and repeated in the dataset's report, Section 2.
"""
from __future__ import annotations

import io
import tarfile
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

RAW = Path(__file__).resolve().parents[1] / "raw"


def concrete():
    """P01. 1,030 tests, 9 numeric columns, no missing values.

    Choices: keep exact duplicate rows (replicate cylinders); add the water-cement
    ratio w/c and the water-binder ratio w/b = water / (cement + slag + fly ash);
    define a mixture id from the seven ingredient amounts, so that the same recipe
    tested at several ages can be kept in one cross-validation fold.
    """
    df = pd.read_csv(RAW / "concrete.csv")
    df["wc"] = df.water / df.cement
    df["wb"] = df.water / (df.cement + df.blast_furnace_slag + df.fly_ash)
    ing = ["cement", "blast_furnace_slag", "fly_ash", "water", "superplasticizer", "coarse_aggregate", "fine_aggregate"]
    df["mix"] = df.groupby(ing, sort=False).ngroup()
    return df


def airfoil():
    """P02. 1,503 wind-tunnel conditions, 6 columns, no missing values. No rows dropped."""
    with zipfile.ZipFile(RAW / "airfoil.zip") as z:
        raw = z.read("airfoil_self_noise.dat").decode()
    names = ["frequency", "angle", "chord", "velocity", "thickness", "sound"]
    return pd.read_csv(io.StringIO(raw), sep=r"\s+", header=None, names=names)


def airquality():
    """P03. Hourly readings, March 2004 to April 2005.

    Choices: the file codes missing values as -200, recoded to NaN; empty trailing
    rows and columns removed; NMHC(GT) is 90% missing and is not used as an outcome;
    the calibration analysis uses hours with the reference CO and all five sensors
    present (complete cases), and reports how many hours that keeps.
    """
    with zipfile.ZipFile(RAW / "air_quality.zip") as z:
        df = pd.read_csv(io.BytesIO(z.read("AirQualityUCI.csv")), sep=";", decimal=",")
    df = df.loc[:, ~df.columns.str.startswith("Unnamed")].dropna(how="all")
    df = df.replace(-200, np.nan)
    df["ts"] = pd.to_datetime(df["Date"] + " " + df["Time"], format="%d/%m/%Y %H.%M.%S")
    df["hour"] = df.ts.dt.hour
    df["weekend"] = df.ts.dt.dayofweek >= 5
    df["month"] = df.ts.dt.to_period("M").astype(str)
    return df.reset_index(drop=True)


def hillstrom():
    """P04. 64,000 customers, no missing values. Arms recoded to mens / womens / none."""
    df = pd.read_csv(RAW / "hillstrom.csv")
    df["arm"] = df.segment.map({"Mens E-Mail": "mens", "Womens E-Mail": "womens", "No E-Mail": "none"})
    return df


def retail():
    """P05. 541,909 invoice lines.

    Choices: drop cancellations (invoice numbers starting with C), lines with
    quantity <= 0 or unit price <= 0 (returns, adjustments, free samples); line
    value = quantity x unit price; aggregate to one row per invoice. Lines with no
    customer ID are kept for invoice-level questions and excluded from
    customer-level ones.
    """
    with zipfile.ZipFile(RAW / "online_retail.zip") as z:
        df = pd.read_excel(io.BytesIO(z.read("Online Retail.xlsx")), dtype={"InvoiceNo": str, "StockCode": str})
    df["value"] = df.Quantity * df.UnitPrice
    df["cancelled"] = df.InvoiceNo.str.startswith("C")
    return df


def retail_invoices(df):
    s = df[~df.cancelled & (df.Quantity > 0) & (df.UnitPrice > 0)]
    inv = s.groupby("InvoiceNo").agg(value=("value", "sum"), country=("Country", "first"), date=("InvoiceDate", "first"),
                                     cust=("CustomerID", "first"), lines=("StockCode", "size")).reset_index()
    inv["day"] = inv.date.dt.normalize()
    inv["uk"] = inv.country == "United Kingdom"
    return inv


def star():
    """P06. 11,598 children in wide format (one row per child, columns per grade).

    Choices: for each grade, keep children with a class type and both reading and
    maths scores that year; the outcome is the average of the two scores. Missing
    free-lunch status is treated as its own category (not imputed).
    """
    return pd.read_csv(RAW / "STAR.csv")


def auto():
    """P07. 398 cars; 6 have horsepower coded '?' and are dropped (392 kept)."""
    cols = ["mpg", "cylinders", "displacement", "horsepower", "weight", "acceleration", "model_year", "origin", "car_name"]
    df = pd.read_csv(RAW / "auto-mpg.data", sep=r"\s+", header=None, names=cols, na_values="?", quotechar='"')
    return df.dropna().reset_index(drop=True)


def digits():
    """P08. 1,797 images of 8 x 8 pixels with ink counts 0-16 (scikit-learn copy of the UCI test set)."""
    from sklearn.datasets import load_digits
    d = load_digits()
    return d.data.astype(float), d.target.astype(int)


def kepler():
    """P09. Kepler cumulative KOI table.

    Choices: the model uses CONFIRMED (1) vs FALSE POSITIVE (0) only; CANDIDATE
    objects are unlabelled and are scored afterwards. Rows missing any of the eight
    features, or with non-positive period, duration, depth, radius, SNR or
    temperature (which cannot be logged), are dropped and counted.
    """
    return pd.read_csv(RAW / "kepler_koi_cumulative.csv", comment="#")


def bunny():
    """P10. Full-resolution reconstruction bun_zipper.ply: vertices in metres -> millimetres, and triangles."""
    with tarfile.open(RAW / "bunny.tar.gz") as t:
        txt = t.extractfile("bunny/reconstruction/bun_zipper.ply").read().decode("latin1").splitlines()
    nv = int(next(l for l in txt if l.startswith("element vertex")).split()[-1])
    nf = int(next(l for l in txt if l.startswith("element face")).split()[-1])
    s = txt.index("end_header") + 1
    V = np.array([list(map(float, l.split()[:3])) for l in txt[s:s + nv]]) * 1000
    F = np.array([list(map(int, l.split()[1:4])) for l in txt[s + nv:s + nv + nf]])
    return V, F
