export interface IFormData {
  subcontractingStatus: number | undefined
  subcontractingType: number | undefined
  [key:string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    subcontractingStatus: undefined,
    subcontractingType: undefined
  }
}

export type IOptions = Array<{ label: string; value: any }>

export const getSubcontractingTypeOptions = () => {
  return [
    { label: '无能力分包', value: '0' },
    { label: '有能力分包', value: '1' }
  ]
}