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
    price: 1,
    epibolyName: '',
    empibolyProvider: null
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export interface IFormData {
  name: string
  reason: string,
  applyUserId: string
  applyUserName: string
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    name: '',
    reason: '',
    applyUserId: '',
    applyUserName: ''
  }
}

/**
 * @function
 * @desc 构建返回接口的表单数据
 * @param resData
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
  const nextCustomerRef = {
    id: resData['customerId'],
    name: resData['customerName']
  };

  /** 关联合同 */
  const nextContractRef = {
    id: resData['contractId'],
    no: resData['contractNo'],
    name: resData['contractName']
  }

  return {
    nextFormData: {
      ...pick(resData, [
        'reason', 'applyUserId', 'applyUserName', 'name'
      ])
    },
    nextCustomerRef,
    nextContractRef,
    nextTableDataList, 
    nextReviewOpinionFormData: {}
  }
}

/**
 * @function
 * @desc 构建请求接口的表单数据 todo
 */
export const buildFormDataForRequest = ({formData, formList, customerRef, contractRef, userInfo}: {
  formData: any
  formList: Array<ReturnType<typeof buildTrData>>
  customerRef: any
  contractRef: any
  userInfo: any
}) => {
  const result = {
    ...pick(formData, [
      'reason', 'applyUserId', 'applyUserName', 'name'
    ]),
    /** 关联合同 */
    contractId: contractRef['id'],
    contractNo: contractRef['no'],
    contractName: contractRef['name'],
    /** 新增阶段的申请人 */
    ...!formData.applyUserId && {
      applyUserId: userInfo?.['id'],
      applyUserName: userInfo?.['nickname'],
    },
    /** 委托单位 */
    customerId: customerRef.id,
    customerName: customerRef.name,
    /** 分包详情 */
    applicationDetail: formList.map((item: any) => {
      const { empibolyProvider, date } = item;
      return {
        ...omit(item, ['empibolyProvider', 'date', 'key']),
        date: date ? dayjs(date).format('YYYY-MM-DD') : '',
        supplierId: empibolyProvider?.id,
        supplierName: empibolyProvider?.name
      }
    })
  };

  return result
}