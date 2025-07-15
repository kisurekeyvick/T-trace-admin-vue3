export interface IFormData {
  amount: number
  date: any
  remark: string
  contractAction: boolean
  scanContractStr: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    amount: 1,
    date: undefined,
    remark: '',
    contractAction: true,
    scanContractStr: '',
  }
}