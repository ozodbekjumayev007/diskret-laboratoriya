"use strict";
// Ishga tushirish: node test.js
const C = require("./combinatorics.js");
let ok = 0, bad = 0;
const eq = (name, a, b) => { const s = String(a) === String(b); s ? ok++ : (bad++, console.log("XATO:", name, "| olindi:", String(a), "| kutilgan:", String(b))); };

// --- Mustaqil (to‘g‘ridan-to‘g‘ri) usullar ---
const permsBrute = chars => { const set = new Set();
  const rec = (rest, cur) => { if (!rest.length) { set.add(cur.join(" ")); return; }
    rest.forEach((c, i) => rec(rest.filter((_, j) => j !== i), [...cur, c])); };
  rec(chars, []); return [...set].sort(); };
const product = (u, m) => { let r = [[]]; for (let i = 0; i < m; i++) r = r.flatMap(p => u.map(c => [...p, c])); return r; };
const multiBrute = (m, n) => { let poly = new Map([[Array(m).fill(0).join(), 1n]]);
  for (let s = 0; s < n; s++) { const nx = new Map();
    for (const [key, c] of poly) for (let v = 0; v < m; v++) { const e = key.split(",").map(Number); e[v]++; const kk = e.join(); nx.set(kk, (nx.get(kk) || 0n) + c); }
    poly = nx; } return poly; };
const all = g => [...g];

// 1) Faktorial va binomial
eq("0!", C.fa(0), 1n); eq("1!", C.fa(1), 1n); eq("20!", C.fa(20), 2432902008176640000n);
eq("C(10,3)", C.Cn(10, 3), 120n); eq("C(5,0)", C.Cn(5, 0), 1n); eq("C(5,6)", C.Cn(5, 6), 0n);
eq("Paskal", C.Cn(30, 15), C.Cn(29, 14) + C.Cn(29, 15));

// 2) Takrorli o‘rin almashtirish: formula, qo‘lda sanash va generator
for (const w of ["MAMA", "AABBC", "ABCD", "AAAA", "A", "AABBCC", "MATEMA", "1122334"]) {
  const ch = C.clean(w), ref = permsBrute(ch), gen = all(C.gPerm(ch));
  eq("perm soni " + w, C.countPerm(ch), BigInt(ref.length));
  eq("perm generator " + w, JSON.stringify(gen), JSON.stringify(ref));   // tarkib, takrorsiz, tartib
}
eq("MAMA", C.countPerm(C.clean("MAMA")), 6n);
eq("ELEMENT: E yonma-yon emas", C.countPermNoAdjacent(C.clean("ELEMENT")), 240n);
eq("ELEMENT: cheklovli generator", all(C.gPermNoAdjacent(C.clean("ELEMENT"))).length, 240);

// 3) Takrorli o‘rinlashtirish n^m
for (let n = 1; n <= 4; n++) for (let m = 1; m <= 4; m++) {
  const u = ["A", "B", "C", "D"].slice(0, n), ref = product(u, m).map(x => x.join(" ")), gen = all(C.gArr(u, m));
  eq(`arr ${n},${m} soni`, C.countArr(n, m), BigInt(ref.length));
  eq(`arr ${n},${m} generator`, JSON.stringify(gen), JSON.stringify(ref));
}
eq("12^3", C.countArr(12, 3), 1728n);

// 4) Takrorli guruhlash C(n+m-1,m)
for (let n = 1; n <= 5; n++) for (let m = 1; m <= 5; m++) {
  const u = ["A", "B", "C", "D", "E"].slice(0, n);
  const ref = [...new Set(product(u, m).map(t => [...t].sort().join(" ")))].sort();
  const gen = all(C.gCmb(u, m));
  eq(`comb ${n},${m} soni`, C.countComb(n, m), BigInt(ref.length));
  eq(`comb ${n},${m} generator`, JSON.stringify([...gen].sort()), JSON.stringify(ref));
  eq(`comb ${n},${m} takrorsiz`, new Set(gen).size, gen.length);
}
eq("3 shirinlikdan 2 ta", C.countComb(3, 2), 6n);
eq("C(21,6)", C.countComb(16, 6), 54264n);

// 5) Ko‘phad formulasi
for (let m = 1; m <= 5; m++) for (let n = 0; n <= 7; n++) {
  const ref = multiBrute(m, n), gen = all(C.gMul(m, n));
  eq(`ko‘phad hadlari ${m},${n}`, gen.length, ref.size);
  eq(`ko‘phad hadlar formulasi ${m},${n}`, C.countTerms(m, n), BigInt(ref.size));
  let sum = 0n, same = true;
  gen.forEach(k => { const c = C.coef(k); sum += c; if (ref.get(k.join()) !== c) same = false; });
  eq(`ko‘phad koeffitsientlari ${m},${n}`, same, true);
  eq(`ko‘phad yig‘indi m^n ${m},${n}`, sum, BigInt(m) ** BigInt(n));
}
eq("(a+b)^2", all(C.gMul(2, 2)).map(C.coef).join(), "1,2,1");

// 5b) Fayldagi misollar: har bir kiritilgan belgi alohida element (takrorlar bilan)
const isl = C.clean("ISLOMBOZOROV"), amal = C.clean("AMALIYMATEMATIKA");
eq("ISLOMBOZOROV n", isl.length, 12); eq("ISLOMBOZOROV m=3", C.countArr(isl.length, 3), 1728n);
eq("AMALIYMATEMATIKA n", amal.length, 16); eq("AMALIYMATEMATIKA m=6", C.countComb(amal.length, 6), 54264n);
eq("takrorli arr generator", all(C.gArr(C.clean("AAB"), 2)).length, 9);
eq("takrorli comb generator", all(C.gCmb(C.clean("AAB"), 2)).length, 6);
eq("arr 12^3 generator", all(C.gArr(isl, 3)).length, 1728);

// 5c) Takrorsiz kombinatsiyalar: P = n!, A = n!/(n-m)!, C = n!/((n-m)!*m!)
for (let n = 1; n <= 6; n++) {
  const u = ["A", "B", "C", "D", "E", "F"].slice(0, n);
  eq(`P_${n}`, C.countP(n), C.fa(n));
  eq(`P_${n} generator`, all(C.gA(u, n)).length, Number(C.fa(n)));
  for (let m = 1; m <= n; m++) {
    const tup = product(u, m);
    const refA = tup.filter(t => new Set(t).size === m).map(t => t.join(" "));
    const refC = tup.filter(t => t.every((c, i) => i === 0 || c > t[i - 1])).map(t => t.join(" "));
    eq(`A ${n},${m} soni`, C.countA(n, m), BigInt(refA.length));
    eq(`A ${n},${m} generator`, JSON.stringify(all(C.gA(u, m))), JSON.stringify(refA));
    eq(`C ${n},${m} soni`, C.countC(n, m), BigInt(refC.length));
    eq(`C ${n},${m} generator`, JSON.stringify(all(C.gC(u, m))), JSON.stringify(refC));
    eq(`A=C*m! ${n},${m}`, C.countA(n, m), C.countC(n, m) * C.fa(m));
    eq(`C(n,m)=C(n,n-m) ${n},${m}`, C.countC(n, m), C.countC(n, n - m));
  }
  eq(`P_${n}=A(n,n)`, C.countP(n), C.countA(n, n));
}
eq("A(5,2)", C.countA(5, 2), 20n); eq("C(5,2)", C.countC(5, 2), 10n); eq("P3", C.countP(3), 6n);
eq("C(10,3)", C.countC(10, 3), 120n); eq("m>n", C.countC(3, 5), 0n);

// 6) Katta qiymatlar (aniqlik): 150 elementli, 50-daraja
eq("150!/(150!)", C.countPerm(Array.from({ length: 150 }, (_, i) => String(i))), C.fa(150));
let s = 0n; all(C.gMul(4, 12)).forEach(k => s += C.coef(k)); eq("4^12 yig‘indi", s, 4n ** 12n);

console.log(`\nO‘tdi: ${ok}, xato: ${bad}`);
process.exit(bad ? 1 : 0);