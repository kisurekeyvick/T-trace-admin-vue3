import { generateUUID } from '@/utils';
import { buildSampleCode } from '@/utils/sample';

export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc 新增一个资质
 * @returns 
 */
// export const builTaskItem = () => {
//   return {
//     key: generateUUID(),
//     customer: '',
//     // customerLoading: false,
//     // customerOptions: [],
//     pointLocation: [],
//     pointLocationOptions: [],
//     startTime: undefined,
//     task: undefined,
//     frequency: 1,
//     detectionPerson: [],
//     sampleCode: '',
//     sampleTypes: []
//   }
// }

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

export interface IFormData {
  name: string
  remark: string
  customerId: string
  detectionPerson: any[]
  pointLocation: any[]
  customerInfo: {
    customer: any,
    pointLocationOptions: Array<ISamplePointLocation>,
  },
  tasks: Array<{
    key: string
    title: string
    sampleInfo: ISamplePointLocation
    frequency: number
    startTime: string | undefined
    task: any
    sampleList: ISampleListItem[]
    detectionPerson: any[]
    [key: string]: any
  }>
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
    pointLocation: [],
    customerInfo: initCustomerInfo(),
    tasks: [],
    detectionPerson: []
  }
}

const taskIdPrefix = 'TASK_ID_';

/**
 * @function
 * @desc 构建任务
 * @param pointLocation 
 */
export const buildTasks = ({
  pointLocation, customerInfo
}: {
  pointLocation: string[]; 
  customerInfo: IFormData['customerInfo']
}) => {
  return pointLocation.map(uuid => {
    const target = customerInfo.pointLocationOptions.find(item => item.uuid === uuid);
    return target;
  }).filter(i => i).map(item => {
    const { uuid } = item;
    const taskId = `${taskIdPrefix}${uuid}`;

    return {
      key: taskId,
      title: `采样点位：${item?.label}`,
      sampleInfo: item,
      frequency: 1,
      startTime: undefined,
      task: undefined,
      sampleList: [],
      detectionPerson: []
    };
  });
}

// /**
//  * @function
//  * @desc 从taskKey解析出采样点位的uuid
//  * @param key 
//  * @returns 
//  */
// export const getSamplePointUUIDByTaskKey = (key: string) => {
//   return key.replace(taskIdPrefix, '');
// }

// /**
//  * @function
//  * @desc 获取重复选择的采样点位
//  */
// export const getRepeatSamplePoint = ({
//   repeatList,
//   pointLocationOptions
// }: {
//   repeatList: IFormData['tasks']
//   pointLocationOptions: IFormData['customerInfo']['pointLocationOptions']
// }): {
//   repeatSamplePointList: IFormData['customerInfo']['pointLocationOptions']
//   repeatMsg: string
// } => {
//   const repeatSamplePointUUIdList = repeatList.map(i => getSamplePointUUIDByTaskKey(i.key));
//   const repeatSamplePointList = repeatSamplePointUUIdList.map(uuid => {
//     const target = pointLocationOptions.find(item => item.uuid === uuid);
//     return target;
//   }).filter(i => i) as any[];
//   const repeatMsg = `您重复选择了${repeatSamplePointList.map(i => i?.label).join('、')}，是否强制初始化？`;
  
//   return {
//     repeatSamplePointList,
//     repeatMsg
//   };
// }
