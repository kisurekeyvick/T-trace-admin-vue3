export interface IFormData {
  name: string
  legalPerson: string
  contact: string
  phone: string
  address: string
  email: string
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
    address: '',
    email: '',
    invoiceCompanyName: '',
    invoiceTax: '',
    invoiceCompanyAddress: '',
    invoiceBank: '',
    invoiceBankAccount: '',
  }
}
