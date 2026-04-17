// ─── Pincode prefix → State mapping ──────────────────────────────────────────
const PINCODE_STATE_MAP = {
  "11": "Delhi",
  "12": "Haryana", "13": "Haryana",
  "14": "Punjab",  "15": "Punjab",
  "16": "Chandigarh",
  "17": "Himachal Pradesh",
  "18": "Jammu & Kashmir", "19": "Jammu & Kashmir",

  "20": "Uttar Pradesh", "21": "Uttar Pradesh", "22": "Uttar Pradesh",
  "23": "Uttar Pradesh", "24": "Uttar Pradesh", "25": "Uttar Pradesh",
  "26": "Uttar Pradesh", "27": "Uttar Pradesh", "28": "Uttar Pradesh",

  "30": "Rajasthan", "31": "Rajasthan", "32": "Rajasthan",
  "33": "Rajasthan", "34": "Rajasthan",

  "36": "Gujarat", "37": "Gujarat", "38": "Gujarat", "39": "Gujarat",

  "40": "Maharashtra", "41": "Maharashtra", "42": "Maharashtra",
  "43": "Maharashtra", "44": "Maharashtra",

  "45": "Madhya Pradesh", "46": "Madhya Pradesh",
  "47": "Madhya Pradesh", "48": "Madhya Pradesh",

  "49": "Chhattisgarh",

  "50": "Telangana", "51": "Telangana",
  "52": "Andhra Pradesh", "53": "Andhra Pradesh",

  "56": "Karnataka", "57": "Karnataka", "58": "Karnataka",

  "60": "Tamil Nadu", "61": "Tamil Nadu", "62": "Tamil Nadu",
  "63": "Tamil Nadu", "64": "Tamil Nadu",

  "67": "Kerala", "68": "Kerala", "69": "Kerala",

  "70": "West Bengal", "71": "West Bengal", "72": "West Bengal",
  "73": "West Bengal", "74": "West Bengal",

  "75": "Odisha", "76": "Odisha", "77": "Odisha",

  "78": "Assam",
  "79": "Arunachal Pradesh",

  "80": "Bihar",  "81": "Bihar",  "82": "Bihar",
  "83": "Jharkhand",
  "84": "Bihar",  "85": "Bihar",

  "90": "Army Postal Service", "91": "Army Postal Service",
  "92": "Army Postal Service", "93": "Army Postal Service",
};

export const getStateFromPincode = (pincode) => {
  const prefix = String(pincode).substring(0, 2);
  return PINCODE_STATE_MAP[prefix] || "Unknown";
};

export const getZone = (sourcePincode, destPincode) => {
  if (sourcePincode === destPincode) return "LOCAL";
  const srcState  = getStateFromPincode(sourcePincode);
  const destState = getStateFromPincode(destPincode);
  if (srcState === "Unknown" || destState === "Unknown") return "NATIONAL";
  if (srcState === destState) return "REGIONAL";
  return "NATIONAL";
};

// ─── Zone base rates (₹) ─────────────────────────────────────────────────────
// base = flat charge up to 0.5 kg
// perHalfKg = charge per additional 0.5 kg slab
const ZONE_RATES = {
  LOCAL:    { base: 40,  perHalfKg: 8  },
  REGIONAL: { base: 70,  perHalfKg: 12 },
  NATIONAL: { base: 100, perHalfKg: 18 },
};

// ─── Courier definitions ──────────────────────────────────────────────────────
// multiplier   = applied to base zone rate
// days         = estimated delivery days per zone
// codSupported = whether COD is available
const COURIER_DEFS = [
  {
    id: 1, name: "Delhivery",
    multiplier: 1.0,
    days:        { LOCAL: 3, REGIONAL: 5, NATIONAL: 7 },
    codSupported: true,
    codCharges:  40,
  },
  {
    id: 2, name: "DTDC",
    multiplier: 1.1,
    days:        { LOCAL: 2, REGIONAL: 4, NATIONAL: 6 },
    codSupported: true,
    codCharges:  50,
  },
  {
    id: 3, name: "Blue Dart",
    multiplier: 1.8,
    days:        { LOCAL: 1, REGIONAL: 2, NATIONAL: 4 },
    codSupported: false,
    codCharges:  0,
  },
  {
    id: 4, name: "Ekart Logistics",
    multiplier: 0.9,
    days:        { LOCAL: 3, REGIONAL: 5, NATIONAL: 8 },
    codSupported: true,
    codCharges:  35,
  },
  {
    id: 5, name: "Xpressbees",
    multiplier: 1.05,
    days:        { LOCAL: 2, REGIONAL: 4, NATIONAL: 6 },
    codSupported: true,
    codCharges:  45,
  },
];

/**
 * Calculate shipping rate for a courier in a zone.
 * Weight slabs: first 0.5 kg = base, each additional 0.5 kg = perHalfKg.
 */
const calcRate = (zone, weight, cod, courier) => {
  const { base, perHalfKg } = ZONE_RATES[zone];
  const extraSlabs = Math.max(0, Math.ceil((weight - 0.5) / 0.5));
  let rate = (base + extraSlabs * perHalfKg) * courier.multiplier;
  if (cod && courier.codSupported) rate += courier.codCharges;
  return Math.round(rate);
};

/**
 * Main entry point — mirrors the shape the frontend already expects.
 *
 * @param {string} pickup_postcode
 * @param {string} delivery_postcode
 * @param {number} weight  in kg
 * @param {0|1}    cod
 * @returns {{ couriers, cheapest, fastest, zone, fromState, toState }}
 */
export const calculateShippingRates = (pickup_postcode, delivery_postcode, weight, cod = 0) => {
  const zone      = getZone(pickup_postcode, delivery_postcode);
  const fromState = getStateFromPincode(pickup_postcode);
  const toState   = getStateFromPincode(delivery_postcode);
  const isCod     = cod === 1 || cod === true;

  const couriers = COURIER_DEFS
    // If COD requested, only show couriers that support it
    .filter((c) => !isCod || c.codSupported)
    .map((c) => ({
      id:            c.id,
      name:          c.name,
      rate:          calcRate(zone, weight, isCod, c),
      estimatedDays: c.days[zone],
      cod:           c.codSupported,
      codCharges:    c.codCharges,
      isRecommended: false, // set below
    }));

  if (couriers.length === 0) return { couriers: [], cheapest: null, fastest: null, zone, fromState, toState };

  const cheapest  = [...couriers].sort((a, b) => a.rate          - b.rate)[0];
  const fastest   = [...couriers].sort((a, b) => a.estimatedDays - b.estimatedDays)[0];

  // Mark recommended = cheapest (ties broken by speed)
  cheapest.isRecommended = true;

  return { couriers, cheapest, fastest, zone, fromState, toState };
};

/**
 * Generate an internal AWB tracking number.
 * Format: VT + base36 timestamp + 4 random chars
 */
export const generateAWB = () => {
  const ts  = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `VT${ts}${rnd}`;
};
