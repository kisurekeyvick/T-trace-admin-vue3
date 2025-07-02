export interface ImoprtSourceOptionsType {
  /** 导入目标名称 */
  label: string
  /** 导入目标 value */
  value: string
  /** 模版链接 */
  templateUrl: string
  /** 上传链接 */
  importUrl: string
  /** 唯一标识 */
  key: string
  [key: string]: any
}

export const getImoprtSourceOptions = (): ImoprtSourceOptionsType[] => {
  return [
    {
      label: '上传合同借阅与归还信息管理',
      value: '1',
      templateUrl: 'trace/ledger-contract-lending/getImportTemplate',
      importUrl: 'trace/ledger-contract-lending/import',
      key: '1'
    }
  ]
}
