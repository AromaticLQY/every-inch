"""Original deterministic local workflow; no network, model, or private input."""
import csv
import io
import json
import sys
from decimal import Decimal

reader = csv.DictReader(io.StringIO(sys.stdin.read()))
if reader.fieldnames != ["id", "amount", "currency"]:
    raise ValueError("Input columns must be id,amount,currency in that order")
rows = list(reader)
unique = []
seen = set()
totals = {}
for row in rows:
    key = tuple(row[column] for column in reader.fieldnames)
    if key in seen:
        continue
    seen.add(key)
    unique.append(row)
    if row["amount"] != "":
        totals[row["currency"]] = totals.get(row["currency"], Decimal(0)) + Decimal(row["amount"])
out = io.StringIO(newline="")
writer = csv.DictWriter(out, fieldnames=reader.fieldnames, lineterminator="\n")
writer.writeheader()
writer.writerows(unique)
print(json.dumps({"rows": unique, "totals": {k: str(v) for k,v in totals.items()},
 "inputRows": len(rows), "outputRows": len(unique), "removedDuplicates": len(rows)-len(unique),
 "missingAmounts": sum(row["amount"] == "" for row in unique), "csv": out.getvalue()}, ensure_ascii=False))
