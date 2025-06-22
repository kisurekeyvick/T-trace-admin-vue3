import { generateUUID } from '@/utils'

export const buildTrData = () => {
  return {
    key: generateUUID(),
    sampleCode: '',
    sendInspectUser: null,
    sendInspectTime: '',
    projectName: '',
    epibolyReportCode: '',
    reportTime: ''
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export interface IFormData {
  [key: string]: any
}

export const getInitFormData = () => {
  return {
  }
}