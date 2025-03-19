import { generateUUID } from '@/utils';

export interface IPositionFormData {
  id?: number
  travelPrice: number
  expertReviewPrice: number
  reportCompilationPrice: number
  vat: number
}

export const initFormData = (): IPositionFormData => {
  return {
    travelPrice: 0,
    expertReviewPrice: 0,
    reportCompilationPrice: 0,
    vat: 0,
  }
}

