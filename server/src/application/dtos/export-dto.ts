/** A survey's responses as a table: one column per question, one row per response. */
export interface SurveyExportDto {
  columns: string[];
  rows: string[][];
}
