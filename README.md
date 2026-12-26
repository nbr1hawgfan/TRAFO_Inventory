# Trane Technologies (TRAFO) Inventory + Cycle Counts - LWH customer app v3

PIN-protected inventory app for Trane, hosted on GitHub Pages (`nbr1hawgfan.github.io/TRAFO_Inventory`).
Since 3.0 it runs on the same v3 app as CFMoto, Nissan and Carswell-OEI (edge function `customer-app-v3`), in
Trane Technologies' own look (purple `#6400FF`, black, white; see `trane.css`). Same URL, same PINs, same sessions, same cycle counts and history as before.

## Tabs
| Tab | What it does |
|---|---|
| Dashboard | Find-anything search with type-ahead, totals, aging, last 14 days in / out, top items, cycle count summary |
| Inventory | Smart search, pasted lists with a "not found" list, field filters, Excel / PDF download, barcode sheets |
| Items | Totals by item |
| Transactions | In / out by date range, inbound and outbound tied together (From LWH ID), Excel download |
| Cycle Counts | Unchanged: request by item, bay or pallet; pallet check or quantity count; blind counting; LWH review, recount, "WMS adjusted"; weekly / monthly schedules for the January requirement. **Scan with camera** stays open and saves each pallet as it is read |
| 4x6 Tags | One 4x6 label per pallet (Customer ID as the large barcode once Trane's labels are in, LWH ID until then) |
| Warehouse Tools | The Toolkit's tools minus messaging: calculator, cube calc, converter, pallet footprint, notepad, trailer cube, date / loan / cost-per-foot / square footage / rack capacity / standards / case-pallet / axle weight / margin / freight class, timer, tip, random picker, password generator, health, distance, translate |
| Users | Admins only: add users, change PINs, roles (Customer / LWH / Admin), turn users off. There is always at least one admin |

Camera barcode scanning (Android built-in reader, ZXing on iPhone) is on every search box and in cycle counts.

## Settings
Labels, columns, the tag layout and which tabs show live in Supabase `cust_app_customers.v3` for `TRAFO`
(`features`: tags, tools, user_admin, cycle_counts). Change them there; no redeploy.

## January: Trane's own labels
Trane's labels get scanned into the WMS at receiving (Comments field) and sync to Customer ID. The Customer ID column,
search by their label, counting by their label and the large barcode on 4x6 tags appear automatically once the first ones exist.

## Version
4.0.1 (2026-12-25): Transactions could look empty when the browser filled a saved sign-in name into the search box. Search
boxes now refuse autofill, the PIN has its own sign-in form, and Transactions has a Clear search button.

4.0.0: Trane Technologies redesign. `trane.css` (look) and `trane.js` (menu, overview drawings) load on top of the shared app;
no database or server change. Colours are from Trane Technologies' public Brand Center. Their logo is not included: add the
approved file at the `brandMark` note in `index.html`. Rollback: revert this one commit.
3.0.0 (2026-12-18): moved from the v2 app (FRAWI template, `customer-app`) to the v3 app (CFMoto / Carswell template):
Users tab for admins, Warehouse Tools, 4x6 Tags, camera scanning. Bump `CACHE` in `sw.js` on every release.
Rollback: revert this commit; the v2 edge function `customer-app` is still deployed for Franklin.
