export function getNextSevenDays(today) {
  return Array.from(
    { length: 7 },
    (_value, index) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + index + 1),
  )
}
