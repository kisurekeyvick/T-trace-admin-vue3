export interface IFormData {
  name: string
  legalPerson: string
  agentPerson: string
  phone: string
  fax: string
  riskManagementMeasure: string
  location: string
  email: string
  riskLevel: string
  zipCode: string
  invoiceCompanyName: string
  invoiceTax: string
  invoiceCompanyLocation: string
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
    agentPerson: '',
    phone: '',
    fax: '',
    riskManagementMeasure: '',
    location: '',
    email: '',
    riskLevel: '',
    zipCode: '',
    invoiceCompanyName: '',
    invoiceTax: '',
    invoiceCompanyLocation: '',
    invoiceBank: '',
    invoiceBankAccount: '',
  }
}
