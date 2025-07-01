/**
 * @function
 * @desc 获取状态
 * @returns 
 */
export const statusList = {
  '0': { label: '草稿', tagType: 'info', },
  '10': { label: '审核中', tagType: 'info', },
  '20': { label: '审核退回', tagType: 'danger', },
  '30': { label: '审核通过', tagType: 'success', },
}

export const getStatusOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '审核中', value: 10 },
    { label: '审核退回', value: 20 },
    { label: '审核通过', value: 25 },
  ]
}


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
  return [0, 20].includes(numStatus);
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

export const getFixdOperationWidth = (list: any[]) => {
  const exitDraft = list.some(i => {
    const numStatus = Number(i.status);
    return [0].includes(numStatus);
  });
  
  if (exitDraft) {
    /** 存在草稿 */
    return 220;
  } else {
    return 100;
  }
}