import dayjs from 'dayjs';
import { generateUUID } from '@/utils'

export interface IBaseFormData {
  receiptNum: string
  dateTime: any
  name: string
  creator: string
  salesman: any
  customerInfo: any
  remark: string
  [key:string]: any
}


/**
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitBaseFormData = (userInfo: any): IBaseFormData => {
  const { nickname } = userInfo;

  return {
    receiptNum: '',
    dateTime: dayjs(),
    name: '',
    creator: nickname,
    salesman: null,
    customerInfo: {},
    remark: '',
  }
}

export const getInitOtherFormData = () => {
  return {}
}

export enum panelNameEnum {
  category = 'category',
  position = 'position'
}

export enum payloadActionEnum {
  positionUpdate = 'positionUpdate',
  priceUpdate = 'priceUpdate',
  panelShow = 'panelShow',
  panelChange = 'panelChange'
}

export interface IChangePayload {
  action: payloadActionEnum
  payload: {
    panelName?: panelNameEnum | null
    value?: any
    [key: string]: any
  }
  [key: string]: any
}

export const buildTdData = () => {
  return {
    key: generateUUID(),
    factor: undefined,
    frequency: 0,
    pointCount: 0,
    cycle: 0,
    price: 0,
    total: 0
  }
}

export const buildTrData = () => {
  return {
    key: generateUUID(),
    category: undefined,
    position: undefined,
    list: [ buildTdData() ]
  }
}