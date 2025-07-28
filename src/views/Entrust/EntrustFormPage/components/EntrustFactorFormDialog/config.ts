export interface IFormData {
  factorMethodList: Array<{
    sampleTypeId: any
    subcontractingStatus: number | undefined
    subcontractingType: string | undefined
    [key: string]: any
  }>  
  [key:string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    // subcontractingStatus: undefined,
    // subcontractingType: undefined
    factorMethodList: []
  }
}

export type IOptions = Array<{ label: string; value: any }>

export const getSubcontractingTypeOptions = () => {
  return [
    { label: '无能力分包', value: '无能力分包' },
    { label: '有能力分包', value: '有能力分包' }
  ]
}

export const getSubcontractingTypeList = {
  '0': '无能力分包',
  '1': '有能力分包'
}