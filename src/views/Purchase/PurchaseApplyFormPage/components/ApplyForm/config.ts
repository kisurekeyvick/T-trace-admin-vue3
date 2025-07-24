import { generateUUID } from '@/utils'
import { omit, pick } from 'min-dash'
import dayjs from 'dayjs';
import { getUserProfile, ProfileVO } from '@/api/system/user/profile';

export const buildTrData = () => {
  return {
    key: generateUUID(),
    name: '',
    specification: '',
    number: '',
    units: '',
    remark: '',
    submitUser: null,
    applyTime: '',
    vendor: '',
  }
}

export const buildInitFormListData = () => {
  return [buildTrData(), buildTrData(), buildTrData()]
}

export interface IFormData {
  materialType: string | undefined
  applyReason: string | undefined
  expectedDeliveryTime: any
  // fileInfo: any
  remark: string
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    materialType: '',
    applyReason: '',
    expectedDeliveryTime: undefined,
    // fileInfo: undefined,
    remark: '',
  }
}

export const getUserInfo = async () => {
  const users = await getUserProfile()
  return users;
}

/**
 * @function
 * @desc 构建返回接口的表单数据
 * @param resData
 */
export const buildFormDataByResponse = (resData: any) => {
  const { applicationDetail } = resData;

  const nextTableDataList = (applicationDetail || []).map(item => {
    return {
      key: generateUUID(),
      ...pick(item, [
        'name', 'specification', 'number', 'units', 'remark', 'vendor'
      ])
    }
  });

  return {
    nextFormData: {
      ...pick(resData, [
        'applyReason', 'materialType', 'expectedDeliveryTime',
        'remark'
      ])
    },
    nextTableDataList
  }
}

/**
 * @function
 * @desc 构建请求接口的表单数据
 */
export const buildFormDataForRequest = ({ 
  formData, formList, userInfo, customerRef }: {
  formData: any
  formList: Array<ReturnType<typeof buildTrData>>
  userInfo: any
  customerRef: any
}) => {
  const { expectedDeliveryTime, fileInfo, applyTime } = formData;
  // const fileObj = JSON.parse(fileInfo);
  const result = {
    ...pick(formData, [
      'materialType', 'applyReason', 'remark',
      'applyTime', 'applyId', 'applyName',
      'applyDeptId', 'applyDeptName'
    ]),
    expectedDeliveryTime: expectedDeliveryTime ? dayjs(expectedDeliveryTime).valueOf() : expectedDeliveryTime,    
    // fileUrl: fileObj.path,
    // fileName: fileObj.name,
    /** 委托单位 */
    // customerId: customerRef.id,
    // customerName: customerRef.name,
    ...!applyTime && {
      applyTime: dayjs().format('YYYY-MM-DD'),
      applyId: userInfo?.['id'],
      applyName: userInfo?.['nickname'],
      applyDeptId: userInfo?.['dept']?.['id'],
      applyDeptName: userInfo?.['dept']?.['name'],
    },
    /** 采购明细 */
    applicationDetail: formList.map((item: any) => {
      // const { submitUser, applyTime } = item;
      return {
        ...omit(item, ['submitUser', 'applyTime', 'key']),
        // submitUserId: submitUser?.id,
        // submitUserName: submitUser?.name,
        // applyTime: applyTime ? dayjs(applyTime).format('YYYY-MM-DD') : ''
      }
    })
  };

  return result;
}
