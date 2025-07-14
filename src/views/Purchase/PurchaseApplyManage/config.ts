/**
 * @function
 * @desc 是否能够删除合同
 *        草稿  允合同删除
 */
export const canShowDelete = (record: any) => {
  const { status } = record;
  const numStatus = Number(status);
  return [0].includes(numStatus);
}

/**
 * @function
 * @desc 是否能够编辑合同
 *        草稿  允合同编辑
 */
export const canShowEdit = (record: any) => {
  const { status, stockType } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus);
}

/**
 * @function
 * @desc 是否能够发起审核
 * @param record 
 *        草稿  允许同发起审核
 */
export const canShowLaunchAudit = (record: any) => {
  const { status, stockType } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus);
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