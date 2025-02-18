import { generateUUID } from '@/utils';
import { buildSampleCode } from '@/utils/sample';
import { cloneDeep } from 'lodash-es';

export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export interface ISamplePointLocation {
  uuid: string
  location: { lng: number ; lat: number;  }
  label: string
  content: string
  [key: string]: any
}

export interface ISampleListItem {
  key: string
  sampleCode: string
  sampleTypes: string[]
  [key: string]: any
}

export interface ITaskItem {
  key: string
  id?: string
  title: string
  sampleInfo?: ISamplePointLocation
  frequency: number
  startTime: string | undefined
  taskProjectId?: string
  task: any
  sampleList: ISampleListItem[]
  detectionPerson: any[]
  [key: string]: any
}

export interface IFormData {
  name: string
  remark: string
  customerId: string
  customerInfo: {
    customer: any,
    pointLocationOptions: Array<ISamplePointLocation>,
  },
  tasks: Array<ITaskItem>
}

export const initCustomerInfo = () => {
  return {
    key: generateUUID(),
    customer: null,
    pointLocationOptions: [],
  }
}

export const initSampleListItem = (index: number): ISampleListItem => {
  return {
    key: generateUUID(),
    sampleCode: buildSampleCode({
      order: index
    }),
    sampleTypes: []
  }
}

/**
 * @function
 * @desc 基于频次生成样品数
 * @param frequencyNum 
 * @returns 
 */
export const buildSampleListByFrequency = (frequencyNum: number): ISampleListItem[] => {
  return Array(frequencyNum).fill('').map((_, index) => initSampleListItem(index))
}

/**
 * @function
 * @desc 初始化表单
 * @returns 
 */
export const initFormData = (): IFormData => {
  return {
    name: '',
    remark: '',
    customerId: '',
    customerInfo: initCustomerInfo(),
    tasks: [],
  }
}

/**
 * @function
 * @desc 构建任务
 * @param taskInfo 
 * @returns 
 */
export const buildTask = (taskInfo): ITaskItem => {
  const { id, name } = taskInfo;

  return {
    key: generateUUID(),
    taskProjectId: id,
    task: cloneDeep(taskInfo),
    title: name,
    /** 采样人员 */
    detectionPerson: [],
    /** 频次 */
    frequency: 1,
    /** 任务开始时间 */
    startTime: undefined,
    /** 基于频次生成的 样品列表 */
    sampleList: [],
    /** 采样点位 */
    pointLocation: '',
  }
}
