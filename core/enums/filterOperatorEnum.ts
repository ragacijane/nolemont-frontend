export enum FilterOperator {
  /** Equals operator */
  EQ = 'EQ',
  /** Like operator (contains) */
  LK = 'LK',
  /** Less than operator */
  LT = 'LT',
  /** Greater than operator */
  GT = 'GT',
  /** Less than or equal operator */
  LTE = 'LTE',
  /** Greater than or equal operator */
  GTE = 'GTE',
  /** Between inclusive operator (GTE AND LTE) */
  BTIN = 'BTIN',
  /** Between exclusive operator (GT AND LT) */
  BTEX = 'BTEX',
}
