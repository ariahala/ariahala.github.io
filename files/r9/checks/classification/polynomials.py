"""Exact one-variable tests. Coefficients in a polynomial are in ascending order."""
from fractions import Fraction as Q
from itertools import zip_longest
from math import comb

if not __debug__:
    raise RuntimeError("Run without -O.")


class P(tuple):
    def __new__(cls, coeffs):
        v = [Q(c) for c in coeffs]
        while len(v) > 1 and not v[-1]:
            v.pop()
        return tuple.__new__(cls, v or [Q(0)])

    def __add__(self, q):
        return P(a+b for a, b in zip_longest(self, poly(q), fillvalue=0))

    __radd__ = __add__

    def __neg__(self):
        return P(-c for c in self)

    def __sub__(self, q):
        return self+(-q)

    def __rsub__(self, q):
        return (-self)+q

    def __mul__(self, q):
        q = poly(q)
        c = [0]*(len(self)+len(q)-1)
        for i, a in enumerate(self):
            if a:
                for j, b in enumerate(q):
                    if b:
                        c[i+j] += a*b
        return P(c)

    __rmul__ = __mul__

    def __truediv__(self, d):
        return self*Q(1, d)

    def __pow__(self, n):
        assert type(n) is int and n >= 0
        y = poly(1)
        for i in range(n):
            y = y*self
        return y

    def derivative(self):
        return P(i*self[i] for i in range(1, len(self)))

    def strip(self, n):
        assert len(self) > n and not any(self[:n])
        return P(self[n:])

    def at(self, u, v=1, degree=None):
        d = len(self)-1 if degree is None else degree
        assert d >= len(self)-1
        return sum(a*u**i*v**(d-i) for i, a in enumerate(self) if a)


def poly(s):
    if isinstance(s, P):
        return s
    assert type(s) in (Q, int)
    return P([s])


x = P([0, 1])


def positive(p, left=0, right=1):
    """Test strict positivity on [left,right] using dyadic Bernstein subdivision."""
    if left != 0 or right != 1:
        p = p.at(left+(right-left)*x)
    n = len(p)-1
    row = [sum(p[i]*Q(comb(j, i), comb(n, i)) for i in range(j+1)) for j in range(n+1)]

    def check(v, depth):
        if min(v) > 0:
            return 1
        assert depth < 24 and min(v[0], v[-1]) > 0
        left, right = [], []
        while v:
            left.append(v[0])
            right.append(v[-1])
            v = [(a+b)/2 for a, b in zip(v, v[1:])]
        return check(left, depth+1)+check(right[::-1], depth+1)

    return check(row, 0)


def algebra():
    """Calibration in Section 11.1 and the rational cancellations in Lemma C.2."""
    b = Q(27, 4)*x*(1-x)**2
    Hb2 = Q(27, 4)**2*(6*x-2)**2*x*(1-x)**3
    shift = x-Q(1, 3)
    p = P([24, 552, 3807, -11502, 7695]).at(shift)
    assert 49*(1-b*b)-4*Hb2 == (3*x-1)**2*p/16
    positive(p)

    # Work in Q[h], with h=x. After clearing denominators the degrees
    # in mu are at most three, so four exact evaluations suffice.
    q = 6+x
    l = q+1
    gamma = 6+x*l
    assert 7*q+1 == l*l-gamma
    for mu in (6, 7, 8, 9):
        u = mu+6*q                     # l t
        v = mu*l+5*u                   # mu l c
        w = mu*u+6*v                   # mu l (t+6c)
        difference = x*(mu*u*u+v*v)-q*((mu-5)*u*u+mu*mu*l*l-2*mu*u*l)
        assert difference == 6*(gamma-mu)*w
        assert (q+5*x)*w-30*(gamma-mu)*(mu+36) == 6*q*mu*(mu+7*q+1)
    print("Calibration and spectral transfer identities passed.")


def constants():
    """Scalar bounds in the spectral argument and the fit."""
    def W(h):
        return Q("6.25")+20*h+10*h*h/3

    h0 = (x-4)/12
    s0 = 2*x-10*h0-2*h0*h0
    A = 225*W(h0)+16
    for gap in (2*x+12-s0, 50*s0-Q("308.5"), 367*x-A, (50*s0-Q("308.5"))**2-A):
        positive(gap, 3, 6)
    assert Q(274, 49)+Q(1, 3) < 6
    m = (Q(10, 11)*Q("6.25")+Q(".25"))/(4*Q("12.25")**2)
    assert m < Q(".01") and m+Q(5, 66)*Q("6.25") < Q(".5")
    assert Q(".25")*Q("3.24")/Q("3.76")**2 < Q(".0574")
    assert Q("7.54")*Q(".0574") < Q(".98")*Q(".45")
    lo, hi = Q(1, 6), Q(".54")
    alpha = x*(7+x)
    m0 = 6+Q(".55")*alpha
    positive(Q("8.24")-m0, lo, hi)
    b = 396*(1-x)/(35*Q("6.25"))
    positive(11*(m0.at(lo)-6)-5*b, Q(".44"), Q(".5"))
    positive((66+5*b)*x-Q("31.25"), Q(".44"), Q(".5"))
    eta, lam, kap = Q("4.0716"), Q("10.0716"), Q("31.33")
    assert eta == alpha.at(hi) == lam-6 and (7+hi)*eta/Q(".98") < kap
    B = lam+(7+hi)*eta*(1-x)/(Q(".98")*49*Q(".08"))
    positive(Q("6.25")*Q("1.025")-x*B, 0, Q(".44"))
    c = Q(".25625")
    positive((alpha-c)*(1-x)**2*(7+x)**2-11*alpha, lo, hi)
    for e in (0, Q(".25")):
        positive(12+Q("1.1")*alpha-10*x-2*x*x-
                 Q(".7")*(alpha*e+7*c)-(Q("9.22")-3*e), lo, hi)
    assert 5*hi+5*hi**2/6 < 3
    K = Q(".995")*W(x)+Q(".00125")
    positive(Q("2.179")*m0-K, lo, hi)
    positive(18-K, lo, hi)
    positive(61-Q("12.5")*(K-6*Q("2.179")), lo, hi)
    s = Q("9.22")
    assert 61*Q("43.2") < Q("55.2")**2
    assert 25*s-210-61*(s+12)/(s+Q("55.2")) > Q(".40")
    m = Q(".064")
    assert m-m*m/Q("4.48") > Q(".063") > c/eta
    assert lam+kap/(49*Q(".08")) < Q("18.1")
    assert eta*(1-m/Q("4.48")) > Q("4.013")
    assert (eta+eta*eta/6)*m/Q("4.48") < Q(".098")
    assert Q("74.21")/483 < Q(".154")
    assert 0 < kap*lam/(lam-Q(".154")*kap) < Q("60.2")
    r, R = Q("1.414213"), Q("1.414214")
    assert r*r < 2 < R*R and Q("5.5") < Q("2.35")**2
    assert Q(".35")*r-2 > Q("-1.51") and Q("2.35")*R-2 < Q("1.33")
    assert -Q(".1")*R-1 > Q("-1.142") and Q("2.35")*R-1 < Q("2.33")
    # The small margins in the cubic gradient estimate, Lemma E.1.
    lower_root = Q("1.732")
    assert lower_root**2 < 3 and 36*(Q(1, 3)+1/(24*lower_root))**2 < Q("4.6")
    v = Q(".372")
    assert v*v < Q(5, 36) and 1+v*v/(1+2*v) > Q(14, 13)
    positive((5-3*x)*(1+Q("1.4")*x*x)-Q("4.6"), 0, Q(2, 3))
    print("Scalar comparisons passed.")


A = P([65, 78, 52, 15])
B = P([240, -19, 1])
C = P([34, 14])
D = P([798, 399, 50])
rho = Q(9, 5)


def multiplier():
    dD = D.derivative()
    L = 2*D*((Q(5, 3)*C+x*C.derivative())*D-x*C*dD)*A*B
    L -= B*(A.derivative()*D-A*dD)**2+A*(B.derivative()*D-B*dD)**2
    print("Curvature polynomials (D,A,B,C,L), terminal intervals:",
          [positive(p.at(x, 1-x)) for p in (D, A, B, C, L)])


def profile():
    def bern(row):
        n = len(row)-1
        assert min(row) > 0
        return sum(c*comb(n, i)*x**i*(1-x)**(n-i) for i, c in enumerate(row))/100000

    coeff = [32789, 48314, 75197, 79084, 340460, 159621, 1626655, 694960,
             32008, 149523, 236984]
    u0 = rho*coeff[0]
    u1 = u0+((7-rho)*coeff[0]+(rho-1)*10*(coeff[1]-coeff[0]))/11
    k = bern(coeff)
    U = bern([u0, u1, 132723, 261501, 7221, 1764822, 592842, 10412608,
              5423165, 1198139, 1749477, 5845915])
    assert U[0] == rho*k[0] and U[1]-6*U[0] == (rho-1)*(k[1]-7*k[0])
    b = rho*k-x*k.derivative()
    z = x*(7*k-b)
    print("Profile, terminal intervals:", positive((U**2-(b+z)**2-z**2).strip(2)))
    return U


def comparison(j, U):
    d = x**5
    T = Q(j, 6-j)*(1-d)**2
    V = 6*(T-d**2)                       # d^2 V
    F = Q(6-2*j, 6-j)*(1-d)              # d f
    # Binomial expansion of (1-w)^j (1-qw)^(6-j) at v=d w.
    q = d-Q(j, 6-j)*(1-d)
    K = poly(0)
    for l in range(j+1):
        for m in range(7-j):
            coef = (-1)**(l+m)*comb(j, l)*comb(6-j, m)*q**m
            K += coef*sum(u*d**i/(i+l+m-rho) for i, u in enumerate(U))
    K *= x**21                            # d^6 K
    H = Q("1.660")*d**6-F*d**5-Q("1.34")*V*d**4-Q(".066")*(F-Q("1.5")*d)**2*d**4-K
    a, b, c, e = (p.at(T, d*d, n) for p, n in zip((A, B, C, D), (3, 3, 1, 2)))
    test = (H*e-d*d*((d*d/4-V)*a+V*(b+T*T*c))).strip(10)
    return len(test)-1, positive(test)


def verify():
    algebra()
    constants()
    multiplier()
    U = profile()
    print("Distance, (degree, terminal intervals) for j=1,...,5:",
          [comparison(j, U) for j in range(1, 6)])
