"""Run with python3 -B classification-checks.zip, or with python3 -B checks/classification/."""
import gzip
import json
import sys
import zipfile
from hashlib import sha256
from pathlib import Path

import moments
import polynomials


def read_data():
    source = Path(sys.argv[0])
    name = "witnesses.json.gz"
    if source.is_file() and zipfile.is_zipfile(source):
        with zipfile.ZipFile(source) as bundle:
            raw = bundle.read(name)
    else:
        raw = Path(__file__).with_name(name).read_bytes()
    digest = sha256(raw).hexdigest()
    assert digest == "c2b9e5e8396e48e86f26c00e6c03f19157a67574b41d7125b0473025fc311573"
    print("Witness SHA-256:", digest)
    return json.loads(gzip.decompress(raw))


def dimensions(rank, start, end, model):
    """Match the counts in Lemma I.1 and Section J.6."""
    target, equations, signs, matrices = model
    if rank == 2:
        expected = (7, 39) if start == 2 else (5, 43)
    elif end is None:
        expected = (6, 42 if rank == 3 else 43)
    else:
        expected = (9, 46)
    assert len(equations) == 326 and (len(signs), len(matrices)) == expected
    terms = {key for f in [target]+equations+signs for key in f}
    terms.update(key for _, G in matrices for row in G for f in row for key in f)
    scalars = {tuple(t for t in key if t != "$") for key in terms}
    assert () in scalars and len(scalars) == 869


def verify():
    if not __debug__:
        raise RuntimeError("Run without -O.")
    polynomials.verify()
    certificates = read_data()
    ncases = nmatrices = nvectors = nsigns = 0
    for rank, intervals in moments.partitions():
        build = moments.data(rank)
        for start, end in intervals:
            model = build(start, end)
            dimensions(rank, start, end, model)
            nsigns += len(model[2])
            cert = certificates[ncases]
            moments.contract(model, cert)
            ncases += 1
            nmatrices += len(model[3])
            nvectors += sum(len(rows) for rows in cert[3:])
            tag = f"branch {start}" if rank == 2 else f"[{start},{'inf' if end is None else end}]"
            target = "D" if rank in (3, 4) and start == 0 else "1"
            print(f"{ncases:02d}  rank {rank}  {tag:<12}  target {target}  "
                  f"{len(model[1])} equations  {len(model[2])} inequalities  "
                  f"{len(model[3])} matrices  zero residual")
    assert ncases == len(certificates) == 23
    assert (nsigns, nmatrices, nvectors) == (191, 1038, 32172)
    print("868 scalar entries per case plus the constant. Scalar inequalities:", nsigns)
    print(f"Identities: {ncases}. Matrix blocks: {nmatrices}. Weighted squares: {nvectors}.")


if __name__ == "__main__":
    verify()
