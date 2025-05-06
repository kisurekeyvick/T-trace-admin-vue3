export interface IFormData {
  remark: string
  fileUrls: any
  [key: string]: any
}

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = () => {
  return {
    remark: '',
    fileUrls: undefined
  }
}

/**
 * @function
 * @desc format接口返回的数据
 * @param resData 
 */
export const formatResponeData = async (resData: any) => {
  return Promise.resolve({
    nextFormData: {}, 
    nextCustomerInfo: {}, 
    nextSalesmanInfo: {}
  });
}
