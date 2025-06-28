import { generateUUID } from '@/utils'
import { omit, pick } from 'min-dash'

export const buildTrData = () => {
  return {
    key: generateUUID(),
    name: '',
    methodAndSource: '',
    enable: false
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export interface IFormData {
  contractNo: string,
  contractName: string
  project: string
  qualification: string
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    contractNo: '',
    contractName: '',
    project: '',
    qualification: '',
  }
}

/**
 * @function
 * @desc 构建返回接口的表单数据
 * @param resData todo
 */
export const buildFormDataByResponse = (resData: any) => {
  const { applicationDetail } = resData;

  /** 表单信息 */
  const nextFormData = {
    ...pick(resData, [
      'contractNo', 'contractName', 'project', 'qualification'
    ]),
  };

  /** 分包信息 */
  const nextTableDataList = (applicationDetail || []).map(item => {
    return {
      key: generateUUID(),
      ...item,
    }
  });

  /** 委托单位 */
  const nextCustomerRef = {
    id: resData['customerId'],
    name: resData['customerName']
  };

  /** 分包方 */
  const nextEmpibolyProviderRef = {
    id: resData['supplierId'],
    name: resData['supplierName']
  };

  return {
    nextFormData,
    nextTableDataList, 
    nextReviewOpinionFormData: {},
    nextCustomerRef,
    nextEmpibolyProviderRef
  }
}

/**
 * @function
 * @desc 构建请求接口的表单数据 todo
 */
export const buildFormDataForRequest = ({
  formData, formList, customerRef, empibolyProviderRef}: {
  formData: any
  formList: Array<ReturnType<typeof buildTrData>>
  customerRef: any
  empibolyProviderRef: any
}) => {
  const result = {
    ...pick(formData, [
      'contractNo', 'contractName', 'project', 'qualification'
    ]),
    /** 委托单位 */
    customerId: customerRef.id,
    customerName: customerRef.name,
    /** 分包商 */
    supplierId: empibolyProviderRef.id,
    supplierName: empibolyProviderRef.name,
    /** 分包详情 */
    applicationDetail: formList.map((item: any) => {
      return {
        ...omit(item, ['key'])
      }
    })
  }

  return result
}