export interface IFormData {
  contractNo: string,
  contractName: string
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    contractNo: '',
    contractName: ''
  }
}
