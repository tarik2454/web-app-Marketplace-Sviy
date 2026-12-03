export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 }).format(
    roundMoney(amount)
  );
}
