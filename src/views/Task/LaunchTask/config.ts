import { generateUUID } from '@/utils';
import { buildSampleCode } from '@/utils/sample';
import { cloneDeep, pick } from 'lodash-es';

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

/**
 * @function
 * @desc format接口请求 任务数据
 * @param formData 
 */
export const formatRequestTaskList = (formData: IFormData, minDetectionPersonCount): {
  msg: string
  isValid: boolean
  tasks: any[]
} => {
  let isValid: boolean = true;
  let msg = '';

  const personIsEnough = formData.tasks.every(item => item.detectionPerson.length >= minDetectionPersonCount);
  if(!personIsEnough) {
    isValid = false;
    msg = `请保证至少每个子任务存在${minDetectionPersonCount}位检测人员`;
    return {
      msg,
      isValid,
      tasks: [],
    }
  }

  const tasks = formData.tasks.map(item => {
    const pointLocationValue = item?.pointLocation || [];
    const detectionPersonValue = item?.detectionPerson || []

    
    if (pointLocationValue.length === 0) {
      isValid = false;
      const msgTxt = `『${item.task.name}』 的采样定位未选择。`;
      msg += msgTxt;
    }

    if (detectionPersonValue.length === 0) {
      isValid = false;
      const msgTxt = `『${item.task.name}』 的采样人员未选择。`;
      msg += msgTxt;
    }

    if (item.sampleList.length === 0) {
      isValid = false;
      const msgTxt = `『${item.task.name}』 未配置样品清单。`;
      msg += msgTxt;
    }

    const isValidSampleList = item.sampleList.every(i => i.sampleCode && i.sampleTypes);
    if (!isValidSampleList) {
      isValid = false;
      const msgTxt = `『${item.task.name}』 未完善样品清单信息。`;
      msg += msgTxt;
    }

    return {
      ...pick(item, ['id', 'taskProjectId']),
      pointLocation: pointLocationValue.join(','),
      taskTemplateId: item?.task?.id,
      employeesIds: (item?.detectionPerson || []).map(i => i.id).join(','),
      sampleList: item.sampleList.map(i => ({
        sampleCode: i.sampleCode,
        sampleTypes: i.sampleTypes.join(',')
      })),
      startTime: item?.startTime ? new Date(item?.startTime).getTime() : '',
      frequency: item?.frequency,
    };
  });

  return {
    msg,
    isValid,
    tasks,
  }
}

export interface ISampleType {
  code: string
  id: number
  parentId: number
  sampleTypeId: number
  remark: string
  name: string
  children: ISampleType[]
  [key: string]: any
}

export const formatSampleTypeTree = (list: ISampleType[]) => {
  const loopTreeNode = (item: ISampleType) => {
    const { children, id, name } = item;
    const info = cloneDeep(item);
    const nextChildren = Array.isArray(children) && children.length > 0 ? (
      children.map(child => loopTreeNode(child))
    ) : [];

    return {
      value: id,
      label: name,
      info,
      children: nextChildren
    };
  }

  return list.map(listItem => loopTreeNode(listItem));
}

