export interface IFormData {
  sealName: string
  sealImagePath: string
  sealHeight: number
  sealWidth: number
  status: any
  // deptIds: any
  sealType: number | undefined
  description: string
  sealKeeperId?: any,
  sealKeeperName?: any,
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    sealName: '',
    sealImagePath: '',
    sealHeight: 50,
    sealWidth: 50,
    status: undefined,
    sealType: undefined,
    // deptIds: undefined,
    description: '',
    sealKeeperId: '',
    sealKeeperName: '',
  }
}
