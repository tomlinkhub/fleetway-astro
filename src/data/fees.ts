// ===========================================================================
// EVERY fee number on /out-the-door/ lives in this file. Change it here only.
// (The doc fee is DOC_FEE in src/config/site.ts: the whole site uses that one.)
// Owner's figures, 2026-12.
// ===========================================================================
export const SALE = {
  stateTaxRate: 0.06, // on price + doc fee
  countyTaxUsual: 50,
  countyTaxMax: 100,
  tagTitleDeposit: 125, // collected at purchase
  tagTitleHigh: 420, // "as high as about", total including the deposit
  examplePrice: 10000,
};
