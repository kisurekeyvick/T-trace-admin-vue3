export interface ImoprtSourceOptionsType {
  /** 导入目标名称 */
  label: string
  /** 导入目标 value */
  value: string | number
  /** 模版链接 */
  templateUrl: string
  /** 上传链接 */
  importUrl: string
  /** 唯一标识 */
  key: string | number
  [key: string]: any
}

export const getImoprtSourceOptions = (): ImoprtSourceOptionsType[] => {
  return [
    {
      label: '分包因子导入',
      value: '1',
      templateUrl: 'trace/subcontract-factor/getImportTemplate',
      importUrl: 'trace/subcontract-factor/importProduction',
      key: 316908063
    },
    {
      label: '自营因子导入',
      value: '2',
      templateUrl: 'trace/product/getImportTemplate',
      importUrl: 'trace/product/importProduction',
      key: 316908062
    },
  ]
}
