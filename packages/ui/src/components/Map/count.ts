// On its own, so the words can count without the map's data, which needs them.

const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** A count, grouped as in India: "1,24,500". */
export const formatCount = (n: number): string => whole.format(n);
