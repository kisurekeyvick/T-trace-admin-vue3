import { generateUUID } from '@/utils';

export interface IPositionFormData {
  content: string
  label: string
  uuid: string
  [key: string]: any
}

export const initFormData = (): IPositionFormData => {
  return {
    uuid: generateUUID(),
    label: '',
    content: '',
  }
}

