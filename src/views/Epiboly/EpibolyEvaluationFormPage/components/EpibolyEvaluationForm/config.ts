import { generateUUID } from '@/utils'
import { omit, pick } from 'min-dash'
import dayjs from 'dayjs';

export const buildTrData = () => {
  return {
    key: generateUUID(),
    no: '',
    sendInspectUser: null,
    submitDate: undefined,
    project: '',
    reportNo: '',
    reportDate: ''
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export interface IFormData {
  applyUserId: string
  applyUserName: string
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    applyUserId: '',
    applyUserName: ''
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
    const { submitUserId, submitUserName, submitDate, reportDate } = item;

    return {
      key: generateUUID(),
      ...omit(item, ['submitUserId', 'submitUserName', 'submitDate', 'reportDate']),
      submitDate: submitDate ? dayjs(new Date(submitDate)) : submitDate,
      reportDate: reportDate ? dayjs(new Date(reportDate)) : reportDate,
      sendInspectUser: {
        id: submitUserId,
        name: submitUserName
      }
    }
  });

  /** 委托单位 */
  const nextCustomerRef = {
    id: resData['customerId'],
    name: resData['customerName']
  };

  return {
    nextFormData: {
      ...pick(resData, [
        'applyUserId', 'applyUserName'
      ])
    },
    nextTableDataList, 
    nextReviewOpinionFormData: {},
    nextCustomerRef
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
      'applyUserId', 'applyUserName'
    ]),
    /** 申请人 */
    ...!formData.applyUserId && {
      applyUserId: userInfo?.['id'],
      applyUserName: userInfo?.['nickname'],
    },
    /** 委托单位 */
    customerId: customerRef.id,
    customerName: customerRef.name,
    /** 验收申请内容 */
    acceptanceDetail: formList.map((item: any) => {
      const { sendInspectUser, reportDate, submitDate } = item;
      return {
        ...omit(item, ['sendInspectUser', 'submitDate', 'reportDate', 'key']),
        submitDate: submitDate ? dayjs(submitDate).format('YYYY-MM-DD') : '',
        reportDate: reportDate ? dayjs(reportDate).format('YYYY-MM-DD') : '',
        submitUserId: sendInspectUser?.id,
        submitUserName: sendInspectUser?.name
      }
    })
  }

  return result
}