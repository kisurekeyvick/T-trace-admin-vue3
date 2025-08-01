export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  qualityControlSampleTypeId: any
  detectionFactorIds: number[]
  [key:string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    qualityControlSampleTypeId: undefined,
    detectionFactorIds: []
  }
}