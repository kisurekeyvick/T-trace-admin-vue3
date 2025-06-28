import { generateUUID } from '@/utils'
import { omit, pick } from 'min-dash'
import dayjs from 'dayjs';

export const buildTrData = () => {
  return {
    key: generateUUID(),
    no: '',
    name: '',
    count: 0,
    date: '',
    epibolyName: '',
    epibolyProvider: null
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export interface IFormData {
  reason: string,
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    reason: ''
  }
}

/**
 * @function
 * @desc 构建返回接口的表单数据
 * @param resData todo
 */
export const buildFormDataByResponse = (resData: any) => {
  const { applicationDetail } = resData;

  /** 分包信息 */
  const nextTableDataList = (applicationDetail || []).map(item => {
    const { supplierId, supplierName, date } = item;
    return {
      key: generateUUID(),
      ...omit(item, ['supplierId', 'supplierName', 'date']),
      date: date ? dayjs(new Date(date)) : date,
      empibolyProvider: {
        id: supplierId,
        name: supplierName
      }
    }
  });

  /** 供应商 */
  const nextCustomer = {
    id: resData['customerId'],
    name: resData['customerName']
  };

  return {
    nextFormData: {
      ...pick(resData, [
        'reason',
      ])
    },
    nextCustomer,
    nextTableDataList, 
    nextReviewOpinionFormData: {}
  }
}

/**
 * @function
 * @desc 构建请求接口的表单数据 todo
 */
export const buildFormDataForRequest = ({formData, formList, customerRef, userInfo}: {
  formData: any
  formList: Array<ReturnType<typeof buildTrData>>
  customerRef: any
  userInfo: any
}) => {
  const result = {
    ...pick(formData, [
      'reason'
    ]),
    /** 申请人 */
    applyUserId: userInfo?.['id'],
    applyUserName: userInfo?.['nickname'],
    /** 委托单位 */
    customerId: customerRef.id,
    customerName: customerRef.name,
    /** 分包详情 */
    applicationDetail: formList.map((item: any) => {
      const { empibolyProvider, date } = item;
      return {
        ...omit(item, ['empibolyProvider', 'date']),
        date: date ? dayjs(date).format('YYYY-MM-DD') : '',
        supplierId: empibolyProvider?.id,
        supplierName: empibolyProvider?.name
      }
    })
  };

  return result
}