// Phase 1 typed fallback dataset (used when INVENTORY_SOURCE=mock, or no Airtable env and no inventory.csv).
// Stocks 10768 / 10876 / 10623 deliberately mirror the real quirks. VINs are obviously fake.
type Raw = Record<string, string>;

const OTHERS = `HERE'S SOME OTHERS YOU'LL LIKE\n\n💥 $9995 💥\n2011 CHEVROLET EXPRESS G2500 CARGO VAN ... 117049 miles\n\n💥 $13995 💥\n2015 FORD TRANSIT CONNECT ... 99000 miles`;
const fb = (stock: string, vin: string, body: string, finance = true) =>
  `Stock# ${stock}\n\n${body} 🛠️ #workhorse #usedtrucks\n\nVIN: ${vin}\n\n${
    finance ? 'We finance self-employed buyers and business owners — just need 2 months bank statements, hit me up. 🤝\n\n' : ''
  }Autos By Tom\nLocated in Largo\n\n${OTHERS}`;

const carfax = (owners: string) =>
  `Owners: ${owners}\nOwner history: Owner 1 purchased new in Florida, commercial use\nTitle: Clean, no brands reported\nAccidents or damage: none reported\nOdometer: no indication of an odometer rollback\nService records: 6 records reported\nRecalls: No open recalls reported.`;

const base = (o: Raw): Raw => ({
  'Stock Status': 'Active', Trim: '', 'Config A': '', 'Config B': '', 'Interior Color': 'GRAY', Drive: 'RWD', Cylinders: '8',
  Fuel: 'Gasoline', Transmission: 'Automatic', GVW: '8600.0', Condition: 'Very Good', 'Clean Title': 'checked', Financeable: 'checked',
  'Title State': 'FL', 'Carfax Badges': '', 'Carfax Summary': carfax('1 owner, commercial'), 'Website Description': '', 'Final FB Description': '',
  'Has Video': 'False', 'Sitemap URL': '', Color: 'WHITE', ...o,
});

const WEB_DESC = `2013 Ford Transit T-250 Cargo Van | Seminole Lot Sample Unit

This sample cargo van is a dependable, practical work vehicle for electricians, plumbers, and delivery drivers. It has 98,000 miles and a clean Florida title.

HIGHLIGHTS
- 3.7L V6 gasoline engine with rear-wheel drive
- Steel safety partition bulkhead
- Rearview camera

CONDITION
Straight panels with normal work-use wear. Clean cargo area ready for tools.

FINANCING AND NEXT STEP
Commercial financing is available for sole proprietors and contractors. Submit your application on our Financing page. 🤝`;

export const MOCK_ROWS: Raw[] = [
  base({ 'Stock Number': '90001', Loc: 'Seminole', VIN: '1MOCK00000000090001', Year: '2013', Make: 'FORD', Model: 'TRANSIT', Trim: 'T-250', 'Vehicle Type': 'VAN', 'Config B': 'CARGO', Mileage: '98000', Engine: '3.7L', Price: '$12995', 'Carfax Badges': '1-Owner', 'Website Description': WEB_DESC, 'Short Name': '2013 Ford Transit cargo van' }),
  base({ 'Stock Number': '90002', Loc: 'Ulmerton', VIN: '1MOCK00000000090002', Year: '2016', Make: 'FORD', Model: 'TRANSIT', Trim: 'T-150', 'Vehicle Type': 'VAN', 'Config B': 'CARGO', Mileage: '113973', Engine: '3.7L', Cylinders: '6', Price: '$14995', 'Final FB Description': fb('90002', '1MOCK00000000090002', 'Need a reliable workhorse for your business 🚚 This 2016 Ford Transit has 113k miles and runs strong. Clean Florida title and a documented service history.'), 'Short Name': '2016 Ford Transit cargo van' }),
  base({ 'Stock Number': '10768', Loc: '', VIN: '1MOCK00000000010768', Year: '2011', Make: 'CHEVROLET', Model: 'EXPRESS G2500', 'Vehicle Type': 'VAN', 'Config B': 'CARGO', Mileage: '72432', Engine: '4.8L', Price: '$13995', 'Carfax Badges': '1-Owner', 'Final FB Description': fb('10768', '1MOCK00000000010768', 'Low-mile cargo van with 72k miles and a clean title #cargovan.'), 'Short Name': '2011 Chevy Express G2500 cargo van' }),
  base({ 'Stock Number': '10876', Loc: 'Doug', VIN: '1MOCK00000000010876', Year: '2012', Make: 'FORD', Model: 'F450', Trim: 'SUPER DUTY', 'Vehicle Type': 'TRUCK', 'Config A': 'REG CAB', 'Config B': 'BUCKET', Mileage: '125498', Engine: '6.8L', Cylinders: '10', GVW: '16500.0', Price: '$23995', 'Carfax Badges': '1-Owner', 'Final FB Description': fb('10876', '1MOCK00000000010876', 'This former fleet F450 has 125,498 miles on its V10 and is ready to work with its bucket lift and utility body.'), 'Short Name': '2012 Ford F450 bucket truck' }),
  base({ 'Stock Number': '90003', Loc: 'Seminole', VIN: '1MOCK00000000090003', Year: '2008', Make: 'FORD', Model: 'F350', Trim: 'SUPER DUTY', 'Vehicle Type': 'TRUCK', 'Config A': 'REG CAB', 'Config B': 'UTILITY', Mileage: '131200', Engine: '5.4L', GVW: '11800.0', Price: '$11995', 'Carfax Badges': 'Well Maintained', 'Final FB Description': fb('90003', '1MOCK00000000090003', 'Utility body with locking compartments and a rear receiver hitch. 131k miles.'), 'Short Name': '2008 Ford F350 utility truck' }),
  base({ 'Stock Number': '90004', Loc: 'Ulmerton', VIN: '1MOCK00000000090004', Year: '2009', Make: 'FORD', Model: 'RANGER', 'Vehicle Type': 'TRUCK', 'Config B': 'PICKUP', Mileage: '142000', Cylinders: '6', Engine: '4.0L', GVW: '', Price: '$6995', 'Final FB Description': fb('90004', '1MOCK00000000090004', 'Simple, honest Ranger pickup for the small business owner.'), 'Short Name': '2009 Ford Ranger' }),
  base({ 'Stock Number': '90005', Loc: 'Ulmerton', VIN: '1MOCK00000000090005', Year: '2012', Make: 'MITSUBISHI FUSO', Model: 'CANTER FE160', 'Vehicle Type': 'TRUCK', 'Config A': 'CREW CAB', 'Config B': 'STAKE BED', Mileage: '7018', Engine: '3.0L', Cylinders: '4', Fuel: 'Diesel', GVW: '11800.0', Price: '$24995', 'Carfax Badges': '1-Owner', Financeable: '', 'Final FB Description': fb('90005', '1MOCK00000000090005', 'Stake body crew cab with a rail liftgate. Just 7k miles.'), 'Short Name': '2012 Fuso Canter stake bed' }),
  base({ 'Stock Number': '90006', 'Stock Status': 'Sold', Loc: 'Seminole', VIN: '1MOCK00000000090006', Year: '2014', Make: 'CHEVROLET', Model: 'EXPRESS G3500', 'Vehicle Type': 'VAN', 'Config B': 'CARGO', Mileage: '120500', Engine: '6.0L', Price: '$9495', 'Short Name': '2014 Chevy Express G3500 cargo van' }),
  base({ 'Stock Number': '90008', 'Stock Status': 'Coming Soon', Loc: 'Seminole', VIN: '1MOCK00000000090008', Year: '2014', Make: 'FORD', Model: 'F450', Trim: 'SUPER DUTY', 'Vehicle Type': 'TRUCK', 'Config A': 'REG CAB', 'Config B': 'BUCKET', Mileage: '88000', Engine: '6.8L', Cylinders: '10', GVW: '16500.0', Price: '$19995', 'Final FB Description': fb('90008', '1MOCK00000000090008', 'Bucket truck in the shop now. Asking $19,995 when ready. 88k miles.'), 'Short Name': '2014 Ford F450 bucket truck' }),
  // Mirrors #10623: both descriptions blank, not financeable, blank badges.
  base({ 'Stock Number': '10623', Loc: 'Seminole', VIN: '1MOCK00000000010623', Year: '1996', Make: 'TOYOTA', Model: 'LAND CRUISER', Trim: 'HJ85', 'Vehicle Type': 'SUV', Mileage: '414645', Engine: '4.2L', Cylinders: '6', Fuel: 'Diesel', Drive: '4WD', GVW: '', Price: '$17995', Financeable: '', 'Title State': 'FL', 'Short Name': '1996 Toyota Land Cruiser' }),
  base({ 'Stock Number': '90007', Loc: 'Ulmerton', VIN: '1MOCK00000000090007', Year: '2016', Make: 'FORD', Model: 'ESCAPE', Trim: 'S', 'Vehicle Type': 'SUV', Mileage: '98000', Engine: '2.5L', Cylinders: '4', Drive: 'FWD', GVW: '', Price: '$8995', 'Final FB Description': fb('90007', '1MOCK00000000090007', 'Clean compact SUV with cold A/C and a clean title.', true), 'Short Name': '2016 Ford Escape' }),
];
