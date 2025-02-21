import { scanTypeEnum } from '@/views/Apparatus/ScanApparatusProcess/config';

export interface IFormData {
  scanType: string
  [key:string]: any
}

/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = (): IFormData => {
  return {
    scanType: ''
  }
}

export const getScanTypeOptions = () => [
  { label: '采样仪出库', value: scanTypeEnum.SAMPLEOUT },
  { label: '采样仪入库', value: scanTypeEnum.SAMPLEENTER },
  { label: '关联任务', value: scanTypeEnum.RELATIONTASK },
]