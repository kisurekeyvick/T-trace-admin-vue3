export interface IFormData {
  scanType: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    scanType: ''
  }
}

export const getScanTypeOptions = () => [
  { label: '出库', value: 'out' },
  { label: '入库', value: 'enter' },
]