"""Sanity checks on the data and on the cleaning choices documented in each report (skipped if raw files are absent)."""
import numpy as np
import pytest

from asda import loaders

need = lambda f: pytest.mark.skipif(not (loaders.RAW / f).exists(), reason=f"{f} not downloaded")


@need("concrete.csv")
def test_concrete_shape_and_mixtures():
    d = loaders.concrete()
    assert d.shape[0] == 1030 and d.isna().sum().sum() == 0
    assert d.mix.nunique() == 427                     # recipes; several tested at more than one age
    assert np.allclose(d.wb, d.water / (d.cement + d.blast_furnace_slag + d.fly_ash))


@need("airfoil.zip")
def test_airfoil_has_106_spectra():
    d = loaders.airfoil()
    assert len(d) == 1503 and d.groupby(["angle", "chord", "velocity", "thickness"]).ngroups == 106


@need("air_quality.zip")
def test_airquality_missing_codes_removed():
    d = loaders.airquality()
    num = d.select_dtypes("number")
    assert (num == -200).sum().sum() == 0 and d["NMHC(GT)"].isna().mean() > 0.85


@need("hillstrom.csv")
def test_hillstrom_randomisation_balance():
    d = loaders.hillstrom()
    assert d.arm.value_counts().to_dict() == {"womens": 21387, "mens": 21307, "none": 21306}
    m = d.groupby("arm")[["recency", "newbie", "mens", "womens"]].mean()
    assert (m.max() - m.min() < 0.02 * m.mean().abs().clip(lower=1)).all()


@need("online_retail.zip")
def test_retail_invoices_positive():
    inv = loaders.retail_invoices(loaders.retail())
    assert len(inv) == 19960 and (inv.value > 0).all()


@need("STAR.csv")
def test_star_kindergarten_counts():
    d = loaders.star()
    assert len(d) == 11598 and d.stark.notna().sum() == 6325


@need("auto-mpg.data")
def test_auto_drops_missing_horsepower():
    assert len(loaders.auto()) == 392


def test_digits_shape():
    X, y = loaders.digits()
    assert X.shape == (1797, 64) and X.max() == 16 and set(y) == set(range(10))


@need("kepler_koi_cumulative.csv")
def test_kepler_labels():
    d = loaders.kepler()
    assert set(d.koi_disposition) == {"CONFIRMED", "FALSE POSITIVE", "CANDIDATE"}


@need("bunny.tar.gz")
def test_bunny_mesh():
    V, F = loaders.bunny()
    assert V.shape == (35947, 3) and F.shape == (69451, 3) and F.max() < len(V)
