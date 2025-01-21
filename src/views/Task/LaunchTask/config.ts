import { generateUUID } from '@/utils'

export interface IListItem {
  [key: string]: any
}

export const getTaskList = () => ([
  { label: '任务1', value: '1' },
  { label: '任务2', value: '2' },
  { label: '任务3', value: '3' },
  { label: '任务4', value: '4' },
])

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
    taskList: [builTaskItem()]
  }
}