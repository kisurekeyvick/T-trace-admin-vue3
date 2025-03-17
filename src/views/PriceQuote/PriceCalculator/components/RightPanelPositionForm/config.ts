import { generateUUID } from '@/utils';

export interface IPositionFormData {
  content: string
  label: string
  uuid: SVGStringList
}

export const initFormData = (): IPositionFormData => {
  return {
    uuid: generateUUID(),
    label: '',
    content: '',
  }
}

