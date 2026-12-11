"use strict";
/* Diskret Kombinatorika: hisoblash moduli.
   Barcha sonlar BigInt bilan hisoblanadi (yaxlitlash xatosi yo‘q). */
const Comb = (() => {
  const F = [1n];
  const fa = n => {
    if (!Number.isInteger(n) || n < 0) throw new RangeError("n manfiy bo‘lmagan butun son bo‘lishi kerak");
    for (let i = F.length; i <= n; i++) F[i] = F[i - 1] * BigInt(i);
    return F[n];
  };
  const Cn = (n, k) => (k < 0 || k > n) ? 0n : fa(n) / (fa(k) * fa(n - k));

  // Faqat harf va raqamlar, bosh harfga o‘tkazilgan (kod nuqtalari bo‘yicha).
  const clean = s => [...Array.from(s, c => { const u = c.toUpperCase(); return u.length === c.length ? u : c; })
    .join("").replace(/[^\p{L}\p{N}]/gu, "")];
  const uniq = a => [...new Set(a)].sort();

  // Sonlar
  const countPerm = a => { const m = new Map(); a.forEach(c => m.set(c, (m.get(c) || 0) + 1));
    let d = 1n; m.forEach(k => d *= fa(k)); return fa(a.length) / d; };   // n!/(n1!...nk!)
  const countArr = (n, m) => BigInt(n) ** BigInt(m);                       // n^m
  const countComb = (n, m) => Cn(n + m - 1, m);                            // C(n+m-1, m)
  const countTerms = (m, n) => Cn(n + m - 1, m - 1);                       // ko‘phad hadlari soni
  const coef = k => { let d = 1n; k.forEach(e => d *= fa(e)); return fa(k.reduce((a, b) => a + b, 0)) / d; };

  // Takrorsiz kombinatsiyalar (elementlar turli): P = n!, A = n!/(n-m)!, C = n!/((n-m)!*m!)
  const countP = n => fa(n);
  const countA = (n, m) => (m < 0 || m > n) ? 0n : fa(n) / fa(n - m);
  const countC = (n, m) => (m < 0 || m > n) ? 0n : fa(n) / (fa(n - m) * fa(m));

  // Holatlar (leksikografik tartibda)
  function take(g, n) { const o = []; for (const x of g) { if (o.length >= n) return { o, more: true }; o.push(x); } return { o, more: false }; }
  function* gPerm(a) {
    a = [...a].sort(); yield a.join(" ");
    for (;;) {
      let i = a.length - 2; while (i >= 0 && a[i] >= a[i + 1]) i--; if (i < 0) return;
      let k = a.length - 1; while (a[i] >= a[k]) k--;
      [a[i], a[k]] = [a[k], a[i]];
      let l = i + 1, r = a.length - 1; while (l < r) { [a[l], a[r]] = [a[r], a[l]]; l++; r--; }
      yield a.join(" ");
    }
  }
  function* gArr(u, m) {
    const n = u.length, x = Array(m).fill(0);
    for (;;) {
      yield x.map(i => u[i]).join(" ");
      let j = m - 1; while (j >= 0 && x[j] === n - 1) j--; if (j < 0) return;
      x[j]++; for (let k = j + 1; k < m; k++) x[k] = 0;
    }
  }
  function* gCmb(u, m) {
    const n = u.length, x = Array(m).fill(0);
    for (;;) {
      yield x.map(i => u[i]).join(" ");
      let j = m - 1; while (j >= 0 && x[j] === n - 1) j--; if (j < 0) return;
      x[j]++; for (let k = j + 1; k < m; k++) x[k] = x[j];
    }
  }
  function* gMul(m, n) {
    const k = Array(m).fill(0);
    function* r(i, left) {
      if (i === m - 1) { k[i] = left; yield k.slice(); return; }
      for (let v = left; v >= 0; v--) { k[i] = v; yield* r(i + 1, left - v); }
    }
    yield* r(0, n);
  }
  function* gA(u, m) {   // takrorsiz o‘rinlashtirish (m = n bo‘lsa o‘rin almashtirish)
    const n = u.length, used = Array(n).fill(false), cur = [];
    function* r() {
      if (cur.length === m) { yield cur.join(" "); return; }
      for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(u[i]); yield* r(); cur.pop(); used[i] = false; }
    }
    if (m <= n) yield* r();
  }
  function* gC(u, m) {   // takrorsiz guruhlash
    const n = u.length; if (m > n) return;
    const x = Array.from({ length: m }, (_, i) => i);
    for (;;) {
      yield x.map(i => u[i]).join(" ");
      let j = m - 1; while (j >= 0 && x[j] === n - m + j) j--; if (j < 0) return;
      x[j]++; for (let k = j + 1; k < m; k++) x[k] = x[k - 1] + 1;
    }
  }
  const countPermNoAdjacent = a => {
    const u = uniq(a), c = u.map(ch => a.filter(x => x === ch).length);
    const memo = new Map(), n = a.length;
    const key = (k, last) => k.join(",") + "|" + last;
    function dp(k, last) {
      if (k.every(v => v === 0)) return 1n;
      const mk = key(k, last); if (memo.has(mk)) return memo.get(mk);
      let sum = 0n;
      for (let i = 0; i < u.length; i++) {
        if (k[i] && i !== last) { k[i]--; sum += dp(k, i); k[i]++; }
      }
      memo.set(mk, sum); return sum;
    }
    return dp(c, -1);
  };
  function* gPermNoAdjacent(a) {
    const u = uniq(a), c = u.map(ch => a.filter(x => x === ch).length), cur = [];
    function* r(last) {
      if (cur.length === a.length) { yield cur.join(" "); return; }
      for (let i = 0; i < u.length; i++) if (c[i] && i !== last) {
        c[i]--; cur.push(u[i]); yield* r(i); cur.pop(); c[i]++;
      }
    }
    yield* r(-1);
  }
  return { countP, countA, countC, gA, gC, fa, Cn, clean, uniq, take, countPerm, countPermNoAdjacent, countArr, countComb, countTerms, coef, gPerm, gPermNoAdjacent, gArr, gCmb, gMul };
})();
if (typeof module !== "undefined" && module.exports) module.exports = Comb;