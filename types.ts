
export interface TableData {
  headers: string[];
  rows: string[][];
}

export type DataLayout = 'auto' | 'list';

export interface ConversionOptions {
  firstRowAsHeader: boolean;
  trimContent: boolean;
  removeEmptyLines: boolean;
  layout: DataLayout;
  columns: number;
}
