export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  name: string
  detectionFactorIds: string
  receiveInstrument: boolean
  instrumentMiddleCategories: string
  sampleTypes: string[]
  remark: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    detectionFactorIds: '',
    receiveInstrument: true,
    instrumentMiddleCategories: '',
    sampleTypes: [],
    remark: ''
  }
}

export const getBoolOptions = () => ([
  { label: '否', value: 0 },
  { label: '是', value: 1 },
])

export const getQualityDemandOptions = () => ([
  { label: '一般质控', value: 0 },
  { label: '紧急质控', value: 1 },
  { label: '无', value: 2 },
])