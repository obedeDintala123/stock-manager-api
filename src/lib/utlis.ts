export function generateWarehouseCode(name: string, date: Date) {
  const firstPart = name.slice(0, 2).toUpperCase();
  const formatedDate = [
    String(date.getDate()).padStart(2, '0'),
    String(date.getMonth()).padStart(2, '0'),
    date.getFullYear(),
  ].join('');

  return [firstPart, formatedDate].join('');
}