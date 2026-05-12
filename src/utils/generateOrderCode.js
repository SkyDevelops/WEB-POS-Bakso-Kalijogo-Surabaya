export function generateOrderCode(sequence = Math.floor(Math.random() * 900) + 100, date = new Date()) {
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  const number = String(sequence).padStart(3, '0')
  return `BKJ-${yyyy}${mm}${dd}-${number}`
}
