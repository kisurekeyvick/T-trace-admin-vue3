import { generateUUID } from '@/utils';
import { buildSampleCode } from '@/utils/sample';

export type IOptions = Array<{ label: string; value: any }>

export interface IFormData {
  [key:string]: any
}

export const getInitFormData = () => {
  return {
    tasks: []
  }
}

export interface ISampleListItem {
  key: string
  sampleCode: string
  sampleTypes: string[]
  [key: string]: any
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
