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