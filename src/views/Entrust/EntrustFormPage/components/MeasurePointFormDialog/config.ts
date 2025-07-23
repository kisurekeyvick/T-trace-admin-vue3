import { generateUUID } from '@/utils';
import { buildSampleCode } from '@/utils/sample';

export type IOptions = Array<{ label: string; value: any }>

export interface ISampleListItem {
  key: string
  cycle: number
  frequency: number
  [key: string]: any
}

export const initSampleListItem = ({
  cycle, frequency, sampleTypeId, sampleTypeOptions
}: {
  cycle: number
  frequency: number
  sampleTypeId: string
  sampleTypeOptions: IOptions
}): ISampleListItem[] => {
  const getItem = () => ({
    key: generateUUID(),
    remark: '',
    sampleTypeId,
  });

  const result: Array<ISampleListItem> = [];

  Array(cycle).fill('').forEach((i, cycleIndex) => {
    Array(frequency).fill('').forEach((_, frequencyIndex) => {
      result.push({
        cycle: cycleIndex + 1,
        frequency: frequencyIndex + 1,
        ...getItem()
      });
    })
  })

  return result;
}

export interface IFormData {
  detectionName: string
  detectionId: string
  tasks: Array<ISampleListItem>
  cycle: number
  frequency: number
  sampleTypeId: any
  [key:string]: any
}

export const getInitFormData = (): IFormData => {
  return {
    cycle: 1,
    frequency: 1,
    sampleTypeId: '',
    detectionName: '',
    detectionId: '',
    tasks: initSampleListItem({
      cycle: 1,
      frequency: 1
    })
  }
}