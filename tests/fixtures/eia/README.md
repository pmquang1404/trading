# Official EIA published oil fixture

Subset collected 24/11/2026 from the official daily downloads linked by the EIA history pages:

- https://www.eia.gov/dnav/pet/hist/RWTCd.htm → https://www.eia.gov/dnav/pet/hist_xls/RWTCd.xls
- https://www.eia.gov/dnav/pet/hist/RBRTEd.htm → https://www.eia.gov/dnav/pet/hist_xls/RBRTEd.xls

JSON retains the actual three header rows, first two observations, negative observations (WTI), and last two observations. Tests re-encode these cells as BIFF8 XLS and mutate individual cells for invalid cases. The full downloads remain in ignored artifacts/local for live verification; neither this fixture nor artifacts are runtime fallback data. Source units are Dollars per Barrel and date values are Excel 1900-system serial dates.
