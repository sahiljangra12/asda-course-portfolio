"""Regenerate every number, figure and data file behind the ten dataset reports and pages.

    python analysis/datasets/run_all.py      (needs the raw files listed in analysis/SOURCES.md)
"""
import runpy, time
from pathlib import Path

HERE = Path(__file__).parent
for k in ["p01", "p02", "p03", "p04", "p05", "p06", "p07", "p08", "p09", "p10"]:
    t = time.time(); runpy.run_path(str(HERE / f"{k}.py"), run_name="__main__"); print(f"  {k}: {time.time() - t:.0f} s")
