import { generateUUID } from '@/utils';

export interface IFormData {
  name: string
  price: number
  description: string
  detectionFactors: Array<{
    label: string
    detectionId: number
    count: number
    [key: string]: any
  }>
  sampleTypeId: string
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
    description: '',
    detectionFactors: [],
    sampleTypeId: '',
  }
}

export const enum goodTypeEnum {
  COMMON = 0,
  PACKAGE = 1,
  OTHER = 2
}

/**
 * @function
 * @desc 商品类型
 * @returns 
 */
export const goodsType = (): any => [
  { label: '通用', value: goodTypeEnum.COMMON, relationFactorMultiple: false },
  { label: '套餐', value: goodTypeEnum.PACKAGE, relationFactorMultiple: true },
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

export interface DetectionFactorItemType {
  uuid: string; 
  factor: any; 
  method: any; 
  [key: string]: any
}

export const buildDetectionFactorItem = () => ({
  uuid: generateUUID(), factor: null, method: null
})