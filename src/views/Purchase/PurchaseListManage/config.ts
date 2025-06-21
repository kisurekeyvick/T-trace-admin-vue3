export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc 获取合同状态
 * @returns 
 */
export const contractStatusList = {
  '0': { label: '草稿', tagType: 'info', },
  '10': { label: '审核中', tagType: 'info', },
  '20': { label: '审核退回', tagType: 'danger', },
  '30': { label: '审核通过', tagType: 'success', },
}

export const getContractStatusOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '审核中', value: 10 },
    { label: '审核退回', value: 20 },
    { label: '审核通过', value: 30 },
  ]
}

export const contractTypeList = {
  '0': { label: '默认', tagType: 'primary', },
  '1': { label: '历史存量导入', tagType: 'warning', },
}

export const getContractTypeOptions = () => {
  return [
    { label: '默认', value: 0 },
    { label: '历史存量导入', value: 1 },
  ]
}

/**
 * @function
 * @desc 是否能够查看
 */
export const canShowView = (record: any) => {
  const { stockType } = record;
  return Number(stockType) === 0;
}

/**
 * @function
 * @desc 是否能够删除合同
 *        草稿、审核退回  允合同删除
 */
export const canShowDelete = (record: any) => {
  const { status } = record;
  const numStatus = Number(status);
  return [0].includes(numStatus);
}

/**
 * @function
 * @desc 是否能够编辑合同
 *        草稿、审核退回  允合同编辑
 */
export const canShowEdit = (record: any) => {
  const { status, stockType } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus) && Number(stockType) === 0;
}

/**
 * @function
 * @desc 是否能够发起审核
 * @param record 
 *        草稿、审核退回  允许同发起审核
 */
export const canShowLaunchAudit = (record: any) => {
  const { status, stockType } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus) && Number(stockType) === 0;
}

export const getFixdOperationWidth = (list: any[]) => {
  const exitDraft = list.some(i => {
    const numStatus = Number(i.status);
    return [0, 20].includes(numStatus) && Number(i.stockType) === 0;
  });
  
  if (exitDraft) {
    /** 存在草稿 */
    return 220;
  } else {
    return 100;
  }
}

/** 发票类型 */
export const getInvoiceTypeOptions = () => {
  return [
    { label: '增值税专用发票', value: 0 },
    { label: '增值税普通发票', value: 1 },
  ]
}

/** 发票税率 */
export const getInvoiceTaxOptions = () => {
  return [
    { label: '不含税', value: 0 },
    { label: '1%', value: 1 },
    { label: '3%', value: 2 },
    { label: '6%', value: 3 },
    { label: '13%', value: 4 },
  ]
}