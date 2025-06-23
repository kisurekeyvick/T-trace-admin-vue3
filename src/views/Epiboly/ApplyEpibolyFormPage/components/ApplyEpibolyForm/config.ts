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

/**
 * @function
 * @desc 构建返回接口的表单数据
 * @param resData todo
 */
export const buildFormDataByResponse = (resData: any) => {
  return {
    nextFormData: {},
    nextTableDataList: [], 
    nextReviewOpinionFormData: {}
  }
}

/**
 * @function
 * @desc 构建请求接口的表单数据 todo
 */
export const buildFormDataForRequest = ({formData, formList}: {
  formData: any
  formList: Array<ReturnType<typeof buildTrData>>
}) => {
  return {}
}