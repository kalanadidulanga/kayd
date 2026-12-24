/** The outline of "KayD" in Unbounded at its heaviest; only the lines inside it show. */
const letters =
  "M0 25.5L0 0L8.7 0L8.7 18.7L6.5 16.8L19.2 0L28.4 0L8 25.5ZM12.2 13.8L18.7 8.7L28.7 25.5L18.8 25.5ZM47.6 25.5L46.6 18.6L47.6 15.7L46.6 12.9L47.6 6L56.6 6L55.2 15.7L56.6 25.5ZM49.4 15.7Q49.1 18.9 47.7 21.2Q46.4 23.5 44.2 24.8Q42.1 26.1 39.3 26.1Q36.4 26.1 34.3 24.8Q32.1 23.5 30.9 21.2Q29.7 18.8 29.7 15.7Q29.7 12.6 30.9 10.3Q32.1 7.9 34.3 6.6Q36.4 5.3 39.3 5.3Q42.1 5.3 44.2 6.6Q46.4 7.9 47.8 10.2Q49.1 12.5 49.4 15.7ZM38.4 15.7Q38.4 16.9 38.9 17.7Q39.3 18.6 40.2 19.1Q41 19.6 42.1 19.6Q43.2 19.6 44.2 19.1Q45.3 18.6 46.1 17.7Q46.9 16.9 47.2 15.7Q46.9 14.6 46.1 13.7Q45.3 12.9 44.2 12.3Q43.2 11.8 42.1 11.8Q41 11.8 40.2 12.3Q39.3 12.9 38.9 13.7Q38.4 14.6 38.4 15.7ZM67.1 31.7Q64.7 31.7 62.8 31.1Q61 30.5 59.1 29.2L59.1 23.4Q60.9 24.5 62.5 25Q64 25.5 65.8 25.5Q67.3 25.5 68.3 24.9Q69.4 24.3 70.1 22.6L76.7 6L85.9 6L77 25.2Q75.9 27.7 74.3 29.1Q72.6 30.5 70.8 31.1Q69 31.7 67.1 31.7ZM66 22.9L58.2 6L67.7 6L74.3 22.9ZM100.4 0Q105.1 0 108.6 1.6Q112.1 3.2 114 6Q115.9 8.9 115.9 12.8Q115.9 16.6 114 19.5Q112.1 22.3 108.6 23.9Q105.1 25.5 100.4 25.5L86.9 25.5L86.9 0ZM95.6 21.6L91.7 17.7L101.1 17.7Q103 17.7 104.3 17.1Q105.7 16.5 106.4 15.4Q107.1 14.3 107.1 12.8Q107.1 11.2 106.4 10.1Q105.7 9 104.3 8.4Q103 7.8 101.1 7.8L91.7 7.8L95.6 3.9Z";

/** Every line is the same wave, 90 units long, so sliding the set by 90 loops without a seam. */
const lines = (rows: number[]) => rows.map((i) => `M${((i * 5) % 90) - 180} ${(1.1 + i * 2.3).toFixed(2)}q22.5 1.4 45 0${"t45 0".repeat(6)}`).join("");
const rows = Array.from({ length: 14 }, (_, i) => i);
const cream = lines(rows.filter((i) => i % 3 !== 1));
const coral = lines(rows.filter((i) => i % 3 === 1));

/** The name, made of the current: nothing solid, just lines passing through the letters. */
export function Logo() {
  return (
    <svg viewBox="0 0 116 32" aria-hidden="true">
      <clipPath id="kayd">
        <path d={letters} />
      </clipPath>
      <g clipPath="url(#kayd)">
        <g className="logo-run">
          <path d={cream} />
          <path className="hot" d={coral} />
        </g>
      </g>
    </svg>
  );
}
