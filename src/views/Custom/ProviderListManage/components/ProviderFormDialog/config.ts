export interface IFormData {
  name: string
  legalPerson: string
  contact: string
  phone: string
  disposalMeasures: string
  address: string
  email: string
  riskLevel: string
  postalCode: string
  invoiceCompanyName: string
  invoiceTax: string
  invoiceCompanyAddress: string
  invoiceBank: string
  invoiceBankAccount: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    name: '',
    legalPerson: '',
    contact: '',
    phone: '',
    disposalMeasures: '',
    address: '',
    email: '',
    riskLevel: '',
    postalCode: '',
    invoiceCompanyName: '',
    invoiceTax: '',
    invoiceCompanyAddress: '',
    invoiceBank: '',
    invoiceBankAccount: '',
  }
}
