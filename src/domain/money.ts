/** An amount in whole paise (₹1 = 100 paise). Integers avoid floating-point drift. */
export type Paise = number;

const rupeeFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

export function rupeesToPaise(rupees: number): Paise {
  return Math.round(rupees * 100);
}

/** For display only, e.g. 100000000 -> "₹10,00,000.00". */
export function formatPaise(paise: Paise): string {
  return rupeeFormat.format(paise / 100);
}

export function percentChange(current: Paise, base: Paise): number {
  return base === 0 ? 0 : ((current - base) / base) * 100;
}

const signedRupeeFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  signDisplay: "exceptZero",
});

const signedPercentFormat = new Intl.NumberFormat("en-IN", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
});

/** A change in price, e.g. "+₹12.40". */
export function formatSignedPaise(paise: Paise): string {
  return signedRupeeFormat.format(paise / 100);
}

/** Takes a percentage (0.4 means 0.4%), e.g. "+0.40%". */
export function formatSignedPercent(percent: number): string {
  return signedPercentFormat.format(percent / 100);
}
