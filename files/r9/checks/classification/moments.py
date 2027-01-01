"""Exact verification of the moment identities in the article.

data(rank) constructs the constraints in unscaled geometric variables.
data(rank)(start,end) instantiates the chosen case and ordered tests.
contract checks the integer combination coefficient by coefficient.
Only the standard library and the supplied integer vectors are needed.
"""
from fractions import Fraction as Q
from functools import cache
from itertools import product
from math import isqrt

if not __debug__:
    raise RuntimeError("Enable assertions")

# Commutative polynomials. '$' denotes sqrt(2), '#' denotes integration.
# 'x0' is a pointwise function, 'X0' a formal scalar mean, etc.
class Poly(dict):
    def __neg__(self):
        return Poly((i, -x) for i, x in self.items())

    def __add__(self, other):
        p = Poly(self)
        p.accumulate(1, other)
        return p

    def accumulate(self, weight, other):
        if not weight:
            return
        for key, value in poly(other).items():
            z = self.get(key, 0) + weight*value
            if z:
                self[key] = z
            else:
                self.pop(key, None)

    __radd__ = __add__

    def __sub__(self, other):
        return self + (-other)

    def __rsub__(self, other):
        return (-self) + other

    def __mul__(self, other):
        if type(other) in (int, Q):
            return Poly((i, x*other) for i, x in self.items()) if other else Poly()
        assert isinstance(other, Poly)
        ans = Poly()
        for a, x in self.items():
            for b, y in other.items():
                key = tuple(sorted(a+b))
                coeff = x*y
                if key.count("$") == 2:
                    key, coeff = tuple(t for t in key if t != "$"), 2*coeff
                ans[key] = ans.get(key, 0) + coeff
        return Poly((k, y) for k, y in ans.items() if y)

    __rmul__ = __mul__

    def __truediv__(self, n):
        return self * Q(1, n)

    def __pow__(self, p):
        assert p == 2
        return self*self


def poly(x):
    if isinstance(x, Poly):
        return x
    assert type(x) in (int, Q)
    return Poly({(): x}) if x else Poly()


def atom(name):
    return Poly({(name,): 1})


one = poly(1)
root2 = atom("$")
integral = atom("#")
S, phi, xi, zeta = map(atom, ("S", "phi", "xi", "zeta"))
V = S-6
eta, lam = Q("4.0716"), Q("10.0716")
blocks = (0, 1)
C = range(6)                    # +0, +1, +2, -0, -1, -2
keep = (0, 1, 2, 4, 5)
linear = (0, 1, 4)
s0 = list(range(29))


def pairwise(labels, fn):
    return [[poly(fn(i, j)) for j in labels] for i in labels]


def data(rank):
    """Formula dictionary for a rank, before any choice of interval."""
    k = 2 if rank == 3 else 1
    a = root2 if k == 2 else one
    inv = a/k
    # Section G.3. Powers of the fitted eigenvalues in the two blocks.
    @cache
    def slope(w, block, i):
        if w in ("g", "d", "a", "s", "ell"):
            assert 0 <= i <= 6
            return atom(f"m_{w}_{block}_{i}")
        shift = k if block == 0 else 1
        g = [slope("g", block, i+p) for p in (0, 1, 2)]
        if w == "y":
            return slope("d", block, i)+(g[2]+2*shift*g[1]+shift**2*g[0])/k
        if w == "b":
            return (1-2*block)*inv*(g[1]+shift*g[0])
        assert w == "count"
        return 7*g[0]+slope("y", block, i)

    def total(w):
        return sum(slope(w, side, 0) for side in blocks)

    def single(w, i):
        return slope(w, i//3, i%3)

    def joint(w, i, j):
        if i//3 != j//3:
            return Poly()
        return slope(w, i//3, i%3+j%3)

    eps, loss, nn = total("a")-6, total("d"), total("ell")
    eq = [total("g")-1, total("count")-8, a*total("b"), k*(total("a")-total("s"))]
    ge = [eps, Q(".25")-eps, k*(Q(".064")-loss)]

    # Section G.4. First construct unscaled means from the unit
    # lengths, the orthogonality identity and the diagonal normal equations.
    def raw(letter):
        g = [atom(letter+str(i)) for i in C]
        g[3] = int(letter != "b")-g[0]
        return g

    x, b, z = map(raw, "xbz")
    X, B, Z = map(raw, "XBZ")
    X[4] = k*X[0]+X[1]-X[3]
    for i in (0, 1, 3, 4):
        B[i] = (1-2*(i//3))*inv*((k if i < 3 else 1)*X[i]+X[i+1])
    assert not (B[0]+B[3])
    means = {w+str(i): arr[i] for w, arr in zip("xbz", (X, B, Z)) for i in keep}
    # Apply the row factors in Section J.7 to the constant column.
    hc = [one, X[0], X[1], X[2], X[5], k*Z[1], k*Z[2], k*Z[4], k*Z[5],
          a*B[2], a*B[5], k*Z[0]]
    tr = [7*X[i]+Z[i] for i in C]
    r = [7*x[i]+z[i]-tr[i] for i in C]
    h = hc + [x[i] for i in keep]+[a*b[i] for i in keep]+[k*z[i] for i in keep]+[a*xi, k*zeta]

    @cache
    def monomial_mean(key):
        # Raw second moments are independent. Substitute only first moments
        # of x,z,b times constant factors. S is never pulled out of E.
        assert "#" not in key
        loc = [v for v in key if v in means or v in ("xi", "zeta", "S")]
        if len(loc) == 1 and loc[0] in means:
            return integral*means[loc[0]]*Poly({tuple(v for v in key if v != loc[0]): 1})
        return integral*Poly({key: 1})

    def E(f):
        ans = Poly()
        for key, value in poly(f).items():
            ans.accumulate(value, monomial_mean(key))
        return ans

    def square_gram(func, weight=one):
        return pairwise(func, lambda p, q: E(p*q*weight))

    # Section J.8. Order matters for both triangular parts of a matrix.
    # Formally zero equations consume no weight.
    hb = hc+[x[i]-X[i] for i in keep]+[k*(z[i]-Z[i]) for i in keep]+[
        a*(b[i]-B[i]) for i in keep]+[a*xi, k*zeta]
    eq.extend([E(1)-1, E(V)-eps])
    for w, group in ((one, hb), (S, hb), (a*phi, hc)):
        eq.extend(E((tr[0]-rank)*w*g) for g in group)
    eq.extend(a*E(V*g*b[i]) for g in hc for i in C)
    for var, wt, wtS, fac, sfac in ((x, "g", "a", one, 1), (b, "b", "b", a, 6),
                                     (z, "y", "s", k, 1)):
        eq.extend(fac*(E(var[i])-single(wt, i)) for i in C)
        eq.extend(fac*(E(S*var[i])-sfac*single(wtS, i)) for i in C)
    bound = (Q("1.414214") if k == 2 else 1)*(Q("1.66")-Q("1.34")*V)
    base = [("h", square_gram(hb)), ("S h", square_gram(hb, S)),
            ("upper", square_gram(hc, bound-a*phi)), ("lower", square_gram(hc, bound+a*phi))]

    # Section H.1. Project CX or C nu onto the tangent plane. Input vectors 0 and 1
    # stand for X and nu. The weighted ambient mixed pairing is 6 E b.
    @cache
    def projected(i, u, j, v, weighted=False):
        w = (("a", "b", "s") if weighted else ("g", "b", "y"))[u+v]
        raw_pair = joint(w, i, j)*(6 if weighted and u+v == 1 else 1)
        Xpart, Npart = (x, b), (b, z)
        return raw_pair-E((Xpart[u][i]*Xpart[v][j]+Npart[u][i]*Npart[v][j])
                          *(S if weighted else one))

    @cache
    def ku(i, j):
        return E(r[i]*b[j])-projected(i, 0, j, 1)

    @cache
    def unknown(label, i, j):
        if i == 3:
            return -unknown(label, 0, j)
        if j == 3:
            return -unknown(label, i, 0)
        return atom(f"{label}_{min(i,j)}_{max(i,j)}")

    # Four geometric fields are indexed by (field, C) with field
    # u, v, Bu, Bv = 0,1,2,3. Symmetry of ku is a separate equality.
    @cache
    def inner(g, i, f, j):
        if f < 2 and g < 2:
            return projected(i, g, j, f)
        if (g, f) in ((0, 2), (2, 0)):
            return ku(i, j)
        if g > f:
            return inner(f, j, g, i)
        if (g, f) == (0, 3):
            return E(r[i]*z[j])/2
        if (g, f) == (1, 2):
            return E(r[j]*z[i])/2
        if (g, f) == (1, 3):
            return unknown("vBv", i, j)
        if (g, f) == (2, 2):
            return projected(i, 1, j, 1)+E(V*b[i]*b[j])
        if (g, f) == (2, 3):
            return unknown("vBv", i, j)+E(V*b[i]*z[j])/2
        assert (g, f) == (3, 3)
        return unknown("BvBv", i, j)

    eq.extend(2*projected(i, 0, j, 0)-E(r[i]*x[j]) for i in C for j in C)
    eq.extend(a*(ku(i, j)-ku(j, i)) for i in C for j in C)
    eq.extend(a*(E(V*x[i]*b[j])-2*ku(i, j)+2*projected(i, 0, j, 1)) for i in C for j in C)
    weights = (one, a, a, poly(k), a, poly(k))
    def curvature_cap(p, q):
        u, i = p
        w, j = q
        return weights[2+u]*weights[2+w]*(Q(5, 6)*projected(i, u, j, w, True)
                                            -inner(2+u, i, 2+w, j))
    cap = pairwise(list(product(blocks, keep)), curvature_cap)
    # Section H.2. Complete the Gram by the two mean gradients. Keep the two orders
    # of the last mixed entry until the quadratic form is evaluated.
    @cache
    def tangent(g, i, f, j):
        if g < 4 and f < 4:
            return inner(g, i, f, j)
        if g >= 4 and f >= 4:
            return E((6*xi if g == 4 else S*zeta)*(xi if f == 4 else zeta))
        if g >= 4:
            return tangent(f, j, g, i)
        if f == 4:
            return (E(r[i]*xi), 6*E(b[i]*xi)-E(r[i]*zeta), E(r[i]*zeta), 3*E(z[i]*xi))[g]
        return (E(r[i]*zeta), 3*E(z[i]*xi), E(S*b[i]*zeta)-3*E(z[i]*xi), E(S*z[i]*zeta)/2)[g]

    labels = list(product(range(4), keep))+[(4, -1), (5, -1)]
    def grad_inner(left, right):
        return sum(c*d*tangent(g, i, f, j) for c, g, i in left for d, f, j in right)

    scaled = [[(weights[g], g, i)] for g, i in labels]
    G0 = pairwise(scaled, grad_inner)

    # Section H.4. Product space for the curvature covariance. The function component
    # in each row is represented by sqrt(6) times its actual value.
    pairs = [([(a, 2, i), (-a, 1, i)], 6*a*(b[i]-B[i]), i) for i in keep]
    pairs.extend(([(one, 0, i)], -r[i], None) for i in keep)
    pairs.append(([(a, 4, -1)], -6*a*xi, None))

    def pair_cov(i, j, alt):
        if i < 11 and j < 11:
            return grad_inner(pairs[i][0], pairs[j][0])+E(pairs[i][1]*pairs[j][1])/6
        if i >= 11 and j >= 11:
            size = S/2+6*(bound-phi)/Q(".066") if alt else k*S
            return E(hc[i-11]*hc[j-11]*size)
        if i >= 11:
            return pair_cov(j, i, alt)
        l = pairs[i][2]
        if l is None:
            return Poly()
        return k*E((S*(r[l]/2+z[l]-x[l])-6*phi*B[l])*hc[j-11])

    cov = pairwise(range(23), lambda i, j: pair_cov(i, j, False))
    cov_extra = pairwise(range(23), lambda i, j: pair_cov(i, j, True)) if rank == 2 else None

    # Section H.3. A vector Y is (block, exponent, type). Form each exterior-product
    # entry directly. An incompatible block label gives a zero vector.
    Y = list(product(blocks, repeat=3))

    def slot(i, j):
        return 3*i[0]+i[1]+j[1]

    def derivative(i, j, l, m):
        if i[0] != j[0] or l[0] != m[0]:
            return Poly()
        return inner(i[2]+2*j[2], slot(i, j), l[2]+2*m[2], slot(l, m))

    def exterior(p, q):
        i, j = p
        l, m = q
        f = -derivative(i, m, l, j)
        if i[0] == l[0] and j[0] == m[0]:
            first = (x, b, z)[i[2]+l[2]][slot(i, l)]
            second = (x, b, z)[j[2]+m[2]][slot(j, m)]
            f += E(first*second*(6 if m[2] == 0 else S))
            f -= derivative(i, l, j, m)+derivative(l, i, j, m)
        return f*weights[i[2]]*weights[j[2]]*weights[l[2]]*weights[m[2]]

    wedges = []
    for count in range(3):
        slots = [(i, j) for i in Y for j in Y if i[0]+j[0] == count]
        wedges.append((f"wedge {count}", pairwise(slots, exterior)))

    # The last 57 scalar equations of Section J.8, from Section H.2.
    eq.extend(a*E(g*xi) for g in hc)
    eq.append(k*(E(zeta)-nn))
    eq.extend(k*E(g*S*zeta) for g in hc)
    eq.append(k*(E(7*xi**2+zeta**2)-nn))
    eq.extend(a*E(4*x[i]*xi+b[i]*zeta) for i in C)
    eq.extend(a*E((4*x[i]+z[i])*xi) for i in C)
    eq.extend(k*(E(7*(b[i]*xi-x[i]*zeta)+tr[i]*zeta)-single("ell", i)) for i in C)
    eq.append(k*a*E(V*xi*zeta))
    eq.extend(k*E((S*x[i]-2*r[i])*zeta) for i in C)
    eq.extend(k*E(S*(x[i]*zeta-b[i]*xi)) for i in C)
    ge.extend([k*k*(Q(".25")*nn-E(V*zeta**2)), k*k*(Q(".44")*nn-E(zeta**2))])
    eq = [f for f in eq if f]
    assert len(eq) == 326, len(eq)

    # Section H.5. Gradients of the h entries, followed by scalar tests.
    dh = [[] for _ in hc]+[[(2, 0, i)] for i in keep]+[
        [(a, 1, i), (a, 2, i)] for i in keep]+[[(2*k, 3, i)] for i in keep]+[
        [(a, 4, -1)], [(k, 5, -1)]]
    gradient = pairwise(dh, grad_inner)
    centered = [x[i]-X[i] for i in keep]+[a*(b[i]-B[i]) for i in keep]+[
        k*(z[i]-Z[i]) for i in keep]+[a*xi, k*zeta]

    def variance(i, j):
        enlarge = Q(".06")*k*k*nn if i == j == 16 else 0
        return gradient[i+12][j+12]-6*E(centered[i]*centered[j])+enlarge

    scalars = [("Poincare", pairwise(range(17), variance))]
    for desc, pot in (("Nifa", V), ("stability", Q(".25")-V)):
        scalars.append((desc, pairwise(s0, lambda i, j: gradient[i][j]+E(pot*h[i]*h[j]))))

    # Shifted vector test. The last row is the scalar in the homogeneous
    # inequality. Coefficients of T are unscaled until each row is finished.
    def fitted(u):
        return inv*(k*u[0]+u[1]-u[3]-u[4])

    fields = [("product", u, i) for u in blocks for i in s0]
    fields += [("linear", u, i) for u in blocks for i in linear]
    fields += [("cost", 0, 0)]

    def shift(l, m):
        kind, u, i = l
        other, w, j = m
        if kind == other == "cost":
            penalty = Q("60.2")*Q("12.5")/49*(nn-E(zeta**2))
            return k*(eps-(eta-Q(".098"))*loss+lam*nn+penalty)
        if kind == "cost":
            return shift(m, l)
        if other == "cost":
            if kind == "linear":
                if u == 0:
                    return Poly()
                return k*(single("s", i)-6*single("y", i)-eta*single("d", i)
                          +lam*single("ell", i))
            q = (eta*fitted(x)+lam*xi if u == 0 else
                 V-eta*(1-fitted(b))+lam*zeta)
            return weights[u]*a*E(h[i]*q)
        factor = weights[u]*weights[w]
        if kind == other == "product":
            if u != w:
                return Poly()
            return factor*(gradient[i][j]+E(h[i]*h[j]*(6 if u == 0 else S)))
        if kind == other == "linear":
            if u+w == 2:
                return factor*joint("s", i, j)
            return factor*6*joint(("g", "b")[u+w], i, j)
        if kind == "linear":
            return shift(m, l)
        return factor*E(h[i]*(x, b, z)[u+w][j]*(6 if w == 0 else S))

    scalars.append(("shift", pairwise(fields, shift)))

    def case(start, end):
        # The input indices are .001 units except for the rank-two flags.
        signs = ge.copy()
        windows = {2: [(Q(".75") if start == 2 else -1, Q("1.35")),
                       (Q("-1.35"), Q("1.35"))],
                   3: [(Q("-1.51"), Q("1.33")), (Q("-1.142"), Q("2.33"))],
                   4: [(Q("-.90"), Q("1.35"))]*2}[rank]
        if end is not None:
            n = 12500*k*end
            p = isqrt(n)
            p += int(p*p < n)
            assert (p-1)**2 < n <= p*p
            rad = Q(p, 1000)
            windows = [(max(-rad, lo), min(rad, hi)) for lo, hi in windows]
        matrices = []

        def interval_grams(w, side, scale):
            lo, hi = windows[side]
            def raw(p):
                return scale*slope(w, side, p)
            def local(p):
                return (hi+lo)*raw(p+1)-raw(p+2)-hi*lo*raw(p)
            matrices.append((f"{w}{side}", pairwise(range(4), lambda i, j: raw(i+j))))
            matrices.append((f"interval {w}{side}", pairwise(range(3), lambda i, j: local(i+j))))

        for w, scale in (("g", 1), ("d", k), ("a", 1), ("s", k), ("ell", k)):
            for side in blocks:
                interval_grams(w, side, scale)
        matrices.extend(base)
        if (rank == 2 and start < 2) or (rank == 4 and end is None):
            matrices.append(("phi", square_gram(hc, -phi if rank == 2 and start == 0 else phi)))
        matrices.extend([("B cap", cap), ("gradients", G0), ("curvature", cov)])
        if rank == 2 and start == 2:
            matrices.append(("curvature ceiling", cov_extra))
        matrices.extend(wedges)
        matrices.extend(scalars)

        # Section H.6 and Appendix I. Multiply each mean by the scalar multiplier
        # before formal integration. X, B and Z are constants on the link.
        multipliers = [k*(V+Q("18.1")*zeta-Q("4.013")*(1-fitted(B)))]
        target = one
        area = lambda i: E(x[i]*z[i]-b[i]**2)
        if rank == 2:
            if start == 2:
                signs.append(49*Q(".064")*area(0)-Q("1.75")**2*single("ell", 0))
                Tn2 = sum(slope("ell", i, 0)+2*slope("ell", i, 1)+slope("ell", i, 2)
                          for i in blocks)
                signs.append(Q(".064")*nn+Tn2/7-E(zeta**2))
            else:
                multipliers.append(Q("2.1")-tr[1])
        else:
            # Square the proposed normal AX directly.
            err = one + k*X[0]+X[3]/k-2*(a*B[0]-inv*B[3])
            lower = err-Q(start, 1000)
            multipliers.append(lower)
            signs.append(E(err)-Q(start, 1000))
            if start == 0:
                target = E(err)
            if end is not None:
                hi = Q(end, 1000)
                upper = hi-err
                multipliers.append(upper)
                signs.extend([hi-E(err), k*(49*hi*(area(0)+area(3))-(10-k)*nn), E(lower*upper)])

        for num, multiplier in enumerate(multipliers):
            for side, (lo, hi) in enumerate(windows):
                def entry(u, p, w, q):
                    return weights[u]*weights[w]*E(multiplier*(X, B, Z)[u+w][3*side+p+q])
                def local(u, w):
                    return (lo+hi)*entry(u, 1, w, 0)-lo*hi*entry(u, 0, w, 0)-entry(u, 1, w, 1)
                name = f"multiplier {num}/{side}"
                matrices.append((name, pairwise(list(product(blocks, repeat=2)),
                                                lambda i, j: entry(*i, *j))))
                matrices.append(("local "+name, pairwise(blocks, local)))
        return target, eq, signs, matrices
    return case


def contract(model, witness):
    """Use ordered entries. The skew part cancels without a symmetry assumption."""
    target, eq, signs, matrices = model
    c, weights, nonneg, *rows = witness
    assert type(c) is int and c > 0
    assert len(weights) == len(eq) and all(type(w) is int for w in weights)
    assert len(nonneg) == len(signs) and all(type(w) is int and w >= 0 for w in nonneg)
    assert len(rows) == len(matrices)
    result = c*target
    for w, f in zip(weights+nonneg, eq+signs):
        result.accumulate(w, f)
    for (name, G), vectors in zip(matrices, rows):
        assert len(G) and all(len(line) == len(G) for line in G)
        assert all(len(line) == len(G)+1 and line[0] >= 0
                   and all(type(t) is int for t in line) for line in vectors), name
        # Collect integer weights at each unordered pair of slots.
        coeffs = {}
        for w, *vector in vectors:
            nz = [(i, u) for i, u in enumerate(vector) if u]
            for ii, (i, u) in enumerate(nz):
                for j, v in nz[:ii+1]:
                    coeffs[i, j] = coeffs.get((i, j), 0)+w*u*v
        for (i, j), w in coeffs.items():
            result.accumulate(w, G[i][j])
            if i != j:
                result.accumulate(w, G[j][i])
    assert not result, (len(result), list(result.items())[:6])


def partitions():
    yield 2, [(i, None) for i in range(3)]
    for rank, cut in ((3, [0, 6, 8, 10, 13, 16, 19, 23, 27, 32, 38, 45, 53, 63, 75, 90, 180]),
                      (4, [0, 80, 180])):
        assert cut[0] == 0 and all(i < j for i, j in zip(cut, cut[1:]))
        yield rank, list(zip(cut, cut[1:]+[None]))
