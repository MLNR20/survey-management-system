/** Spreadsheets run a cell starting with one of these as a formula. */
const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value: string): string {
  // Answers come from anyone with a link, so none of them may run when the file is opened.
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** RFC 4180 CSV. The byte order mark makes Excel read it as UTF-8. */
export const toCsv = (rows: string[][]): string =>
  "\uFEFF" + rows.map((row) => row.map(cell).join(",") + "\r\n").join("");
