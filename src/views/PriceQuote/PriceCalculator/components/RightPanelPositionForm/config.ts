import { generateUUID } from '@/utils';

export interface IFormData {
  content: string
  label: string
  uuid: string
  location: object
}

export const initFormData = (): IFormData => {
  return {
    uuid: generateUUID(),
    label: '',
    content: '',
    location: {}
  }
}

