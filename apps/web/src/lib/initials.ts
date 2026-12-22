/** "Номин-Эрдэнэ" -> "НЭ", "Сарнай" -> "СА" */
export function getInitials(name: string): string {
  const [first = "", second] = name.split(/[\s-]+/);
  const letters = second ? first.charAt(0) + second.charAt(0) : first.slice(0, 2);
  return letters.toUpperCase();
}
