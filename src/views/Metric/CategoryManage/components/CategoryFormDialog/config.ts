export interface IFormData {
  sortOrder: number | undefined
  source: string | undefined
  categoryId: string | undefined,
  categoryName?: string | undefined,
  metricCode: string | undefined,
  metricName: string | undefined,
  unit: string | undefined,
  defaultDecimalPlaces: number | undefined
  isLine: boolean | undefined
  isDerived: boolean | undefined
  isFinancial: boolean | undefined
  relatedTermName?: string | undefined
  relatedTermId?: string | undefined
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    sortOrder: 1,
    source: 'COMET',
    categoryId: '',
    categoryName: '',
    metricCode: '',
    metricName: '',
    unit: '',
    defaultDecimalPlaces: 2,
    isLine: false,
    isDerived: false,
    isFinancial: false,
    relatedTermName: '',
    relatedTermId: ''
  }
}