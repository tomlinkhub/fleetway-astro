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

export const TITLE = {
  base: 75.25,
  branchFee: 0.5,
  lien: 2,
  fastPaperTitle: 10,
  outOfStateTitle: 10,
  lateFiling: 20,
  lateAfterDays: 30,
  serviceFee: 10, // paid to the title service, not the state
};

export const PLATE = {
  newPlate: 28,
  countyFee: 3,
  transferHeavy: 4.5, // light vehicles are exempt
  lightInitialRegistration: 225, // first Florida plate on a light vehicle, one time
  addOnsLow: 9,
  addOnsHigh: 22,
};

/** Annual base tax, trucks and vans over 5,000 lbs net weight, by GVW. */
export const HEAVY_BY_GVW: [string, number][] = [
  ['5,001 to 5,999', 60.75],
  ['6,000 to 7,999', 87.75],
  ['8,000 to 9,999', 103],
  ['10,000 to 14,999', 118],
  ['15,000 to 19,999', 177],
];

/** Annual base tax, light vehicles (under 5,000 lbs net), by net weight. */
export const LIGHT_BY_NET: [string, number][] = [
  ['Under 2,500 lbs', 14.5],
  ['2,500 to 3,500 lbs', 22.5],
  ['Over 3,500 lbs', 32.5],
];

// Worked examples: heavy van, GVW 8,600, 3 months left on the registration.
const registrationTax = (103 * 3) / 12;
const stateAddOns = 9.1;
const transferAdmin = 1.6;
const titlePlain = TITLE.base + TITLE.branchFee;
const newPlateRegistration: [string, number][] = [
  ['Registration tax (3 months left)', registrationTax],
  ['State add-on fees', stateAddOns],
  ['New metal plate', PLATE.newPlate],
  ['County fee', PLATE.countyFee],
];
const service: [string, number] = ['Title service fee', TITLE.serviceFee];

export const EXAMPLES: { name: string; lines: [string, number][] }[] = [
  { name: 'A. Cash, new plate, paper title right away', lines: [...newPlateRegistration, ['Title', titlePlain + TITLE.fastPaperTitle], service] },
  { name: 'B. Same truck, financed', lines: [...newPlateRegistration, ['Title (with lien)', titlePlain + TITLE.lien], service] },
  {
    name: 'C. Cash, moving your plate from a truck in the same weight class',
    lines: [['State registration charge (transfer)', PLATE.transferHeavy + transferAdmin], ['County fee', PLATE.countyFee], ['Title', titlePlain + TITLE.fastPaperTitle], service],
  },
];
