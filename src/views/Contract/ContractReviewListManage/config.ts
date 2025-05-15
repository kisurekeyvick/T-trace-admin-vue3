export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc 是否能够删除合同
 *        草稿、审核退回  允合同删除
 */
export const canShowDelete = (record: any) => {
  return true;
  // const { status } = record;
  // const numStatus = Number(status);
  // return [0].includes(numStatus);
}


/**
 * @function
 * @desc 是否能够编辑合同
 *        草稿、审核退回  允合同编辑
 */
export const canShowEdit = (record: any) => {
  return true;
  // const { status } = record;
  // const numStatus = Number(status);
  // return [0, 20].includes(numStatus);
}

/**
 * @function
 * @desc 是否能够发起审核
 * @param record 
 *        草稿、审核退回  允许同发起审核
 */
export const canShowLaunchAudit = (record: any) => {
  return true;
  // const { status } = record;
  // const numStatus = Number(status);
  // return [0, 20].includes(numStatus);
}
