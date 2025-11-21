export function getRandomColor() {
  const value = Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0');

  return `#${value}`;
}