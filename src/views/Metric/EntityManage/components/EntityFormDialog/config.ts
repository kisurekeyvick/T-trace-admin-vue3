export interface IFormData {
  source: string
  sortOrder: number
  companyName: string
  companyFullNameCn: string
  companyFullNameEn: string
  city: string
  country: string
  [key: string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    source: 'COMET',
    sortOrder: 1,
    companyName: '',
    companyFullNameCn: '',
    companyFullNameEn: '',
    city: '',
    country: '',
  }
}