export interface IFormData {
  name: string
  price: number
  remark: string
  detectionFactor: Array<{
    label: string
    value: number
  }>
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    type: goodTypeEnum.COMMON,
    price: 0,
    remark: '',
    detectionFactor: []
  }
}

export const enum goodTypeEnum {
  COMMON = 'COMMON',
  PACKAGE = 'PACKAGE',
  OTHER = 'OTHER'
}

/**
 * @function
 * @desc 商品类型
 * @returns 
 */
export const goodsType = (): any => [
  { label: '通用', value: goodTypeEnum.COMMON, relationFactorMultiple: false },
  { label: '套餐因子', value: goodTypeEnum.PACKAGE, relationFactorMultiple: true },
  // 委外
  { label: '自定义', value: goodTypeEnum.OTHER, relationFactorMultiple: false },
]

export interface IFactorItem {
  code: string
  duration: number
  id: number
  name: string
  [key: string]: any
}
