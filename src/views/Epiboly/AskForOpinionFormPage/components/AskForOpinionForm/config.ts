import { generateUUID } from '@/utils'

export const buildTrData = () => {
  return {
    key: generateUUID(),
    projectName: '',
    methodSource: '',
    haveAbility: undefined
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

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
