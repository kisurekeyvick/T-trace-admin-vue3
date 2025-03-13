import { generateUUID } from '@/utils';

export interface IPositionFormData {
  content: string
  label: string
  uuid: string
  location: object
}

export const initFormData = (): IPositionFormData => {
  return {
    uuid: generateUUID(),
    label: '',
    content: '',
    location: {}
  }
}

