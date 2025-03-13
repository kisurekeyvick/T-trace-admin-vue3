import dayjs from 'dayjs';
import { generateUUID } from '@/utils'
import { number } from 'vue-types';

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

export interface IOtherFormData {
  testingCost: number
  discount: number
  discountsTestingCost: number
  laborTravel: number
  expertReviewCost: number
  reportPreparationCost: number
  taxAdministrationCost: number
  [key:string]: any
};

export const getInitOtherFormData = (): IOtherFormData => {
  return {
    testingCost: 0,
    discount: 0,
    discountsTestingCost: 0,
    laborTravel: 0,
    expertReviewCost: 0,
    reportPreparationCost: 0,
    taxAdministrationCost: 0,
  }
}

export enum panelNameEnum {
  /** 检测因子大类 */
  category = 'category',
  /** 客户点位 */
  position = 'position',
  /** 检测因子表单 */
  factor = 'factor'
}

export enum payloadActionEnum {
  /** 【左侧表单】【选择客户】点位更新 */
  positionUpdate = 'left_form_make_positionUpdate',
  /** 【右侧panel表单】【客户点位】点位更新：点位重选/点位新增 */
  rightPanelpositionUpdate = 'rightPanelpositionUpdate',
  /** 【右侧panel表单】【类别】类别更新：类别重选 */
  rightPanelCategoryUpdate = 'rightPanelCategoryUpdate',
  /** 【右侧panel表单】【检测因子】检测因子更新：检测因子重选 */
  rightPanelFactorUpdate = 'rightPanelFactorUpdate',
  /** 【左侧表单】价格更新 */
  priceUpdate = 'left_form_make_priceUpdate',
  /** 【左侧表单】促使唤起右侧配置菜单展示 */
  panelShow = 'left_form_make_panelShow',


}

export interface IChangePayload {
  action: payloadActionEnum
  payload: {
    panelName?: panelNameEnum | null
    panelData?: any
    value?: any
    [key: string]: any
  }
  [key: string]: any
}

export const buildTdData = () => {
  return {
    key: generateUUID(),
    factor: undefined,
    frequency: 1,
    pointCount: 1,
    cycle: 1,
    price: 1,
    total: 1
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

export const buildInitFormListData = () => {
  return [
    {
      key: generateUUID(),
      category: undefined,
      position: undefined,
      list: [ buildTdData(), buildTdData() ]
    },
    {
      key: generateUUID(),
      category: undefined,
      position: undefined,
      list: [ buildTdData(), buildTdData() ]
    },
    {
      key: generateUUID(),
      category: undefined,
      position: undefined,
      list: [ buildTdData(), buildTdData() ]
    }
  ]
}

export interface activeTableItemInfo {
  key: string; 
  fields: string
  [key: string]: any
}