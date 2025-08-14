export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  samplingDate: any
  remark: string
  [key:string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    samplingDate: [],
    remark: ''
  }
}

export interface IProductItem {
  /** 检测因子ID */
  detectionId: string
  /** 检测因子名称 */
  detectionName: string
  /** 方法因子ID */
  productID: number
  /** 方法因子名称 */
  productName: string
  [key: string]: any
}

export interface ISampleItem {
  /** 样品编号 */
  detectionSampleCode: string
  /** 采样点位 */
  detectionName: string
  /** 周期 */
  cycle: number
  /** 频次 */
  frequency: number
  /** 方法因子 */
  product: IProductItem
  [key: string]: any
}

export interface ISampleTmpListItem {
  uuid?: string
  /** 采样模版ID */
  templateMetaId: string
  /** 采样模版名称 */
  templateMetaName: string
  /** 采样信息：方法因子+点位+周期+频次信息等 */
  sampleList: ISampleItem[]
  isAll?: boolean
  [key: string]: any
}