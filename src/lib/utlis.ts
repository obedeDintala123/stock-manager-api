export function generateWarehouseCode(name: string, date: Date) {
  const firstPart = name.slice(0, 2).toUpperCase();
  const formattedDate = [
    String(date.getDate()).padStart(2, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    date.getFullYear(),
  ].join('');
  const suffix = Math.floor(Math.random() * 0x10000)
    .toString(16)
    .padStart(4, '0')
    .toUpperCase();

  return `${firstPart}${formattedDate}-${suffix}`;
}
