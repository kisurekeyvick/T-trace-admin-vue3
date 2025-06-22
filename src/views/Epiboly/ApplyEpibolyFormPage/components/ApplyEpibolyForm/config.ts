import { generateUUID } from '@/utils'

export const buildTrData = () => {
  return {
    key: generateUUID(),
    sampleCode: '',
    sampleName: '',
    sampleCount: 0,
    dateTime: '',
    projectName: '',
    epibolyProvider: null
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export interface IFormData {
  remark: string,
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    remark: ''
  }
}