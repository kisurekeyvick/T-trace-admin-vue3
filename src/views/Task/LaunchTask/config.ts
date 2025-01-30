import { generateUUID } from '@/utils'

export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc 新增一个资质
 * @returns 
 */
export const builTaskItem = () => {
  return {
    key: generateUUID(),
    customer: '',
    customerLoading: false,
    customerOptions: [],
    pointLocation: [],
    pointLocationOptions: [],
    time: undefined,
    task: undefined,
    frequency: 1,
    detectionPerson: [],
    sampleCode: '',
    sampleTypeList: []
  }
}

/**
 * @function
 * @desc 初始化表单
 * @returns 
 */
export const initFormData = () => {
  return {
    projectName: '',
    remark: '',
    taskList: [builTaskItem()]
  }
}