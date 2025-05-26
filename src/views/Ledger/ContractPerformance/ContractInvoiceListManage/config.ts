export const invoiceTypeList = {
  '1': '增值税专用发票',
  '2': '电子普通发票'
}

export const getInvoiceTypeOptions = () => ([
  { label:'增值税专用发票', value: '1' },
  { label:'电子普通发票', value: '2' },
])

export const invoicePropertyList = {
  '1': '已收款后开票',
  '2': '先开票后收款'
}

export const getInvoicePropertyOptions = () => ([
  { label:'已收款后开票', value: '1' },
  { label:'先开票后收款', value: '2' },
])

export const invoiceStatusList = {
  '1': '正常',
  '2': '作废'
}

export const getInvoiceStatusOptions = () => ([
  { label:'正常', value: '1' },
  { label:'作废', value: '2' },
])