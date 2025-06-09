export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc 是否能够删除合同评审
 *        草稿、允许删除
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
  const { status } = record;
  const numStatus = Number(status);
  return [0].includes(numStatus);
}

/**
 * @function
 * @desc 是否能够发起审核
 * @param record 
 *        草稿、允许发起审核
 */
export const canShowLaunchAudit = (record: any) => {
  const { status } = record;
  const numStatus = Number(status);
  return [0].includes(numStatus);
}

export const statusList = {
  '0': { label: '草稿', tagType: 'info', },
  '10': { label: '审核中', tagType: 'warning', },
  '20': { label: '审核完成', tagType: 'success', },
}

export const getStatusOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '审核中', value: 10 },
    { label: '审核完成', value: 20 },
  ]
}

export const getFixdOperationWidth = (list: any[]) => {
  const exitDraft = list.some(i => {
    const numStatus = Number(i.status);
    return [0].includes(numStatus);
  });
  
  if (exitDraft) {
    /** 存在草稿 */
    return 200;
  } else {
    return 100;
  }
}