Classification of minimizing boundary cones in eight dimensions
Theorem 11.1 of The singular set of an area minimizing hypersurface in nine dimensions

From the repository root run either command with Python 3.9 or later
and assertions enabled. Both use only the standard library.

    python3 -B classification-checks.zip
    python3 -B checks/classification/

The archive runs without extraction. To verify the unpacked files,
run shasum -a 256 -c SHA256SUMS from checks/classification/.

Section 11 reduces the classification to Proposition 11.2. Appendices
B through F prove the analytic estimates. Appendices G through I derive
the tests and show how the certificates force the product normal.

Appendix J describes the verification and all ordering conventions.
  polynomials.py      Checks the scalar comparisons and sign tests (J.1–J.4).
  moments.py          Constructs the formal moments and contracts each
                      certificate against the tests (J.5–J.9).
  witnesses.json.gz   Supplies the 23 lists of integers in Lemma I.1.
  __main__.py         Checks the data digest, runs both verifications
                      and checks all counts.

The cases have ranks two, three and four, with 3, 17 and 3 identities
respectively. Twenty-one exclude their cases. The other two give D_3 = 0
or D_4 = 0, including the products themselves. The computations check
exact arithmetic. The hypotheses, case coverage and geometric deductions
are proved in the manuscript.
