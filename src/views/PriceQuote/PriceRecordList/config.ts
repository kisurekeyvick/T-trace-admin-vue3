export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const recordStatusList = {
  '0': { label: '草稿', tagType: 'info', },
  '1': { label: '待审核', tagType: 'info', },
  '2': { label: '审核退回', tagType: 'danger', },
  '3': { label: '审核通过', tagType: 'success', },
}

export const getRecordAbnormalOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '待审核', value: 1 },
    { label: '审核退回', value: 2 },
    { label: '审核通过', value: 3 },
  ]
}

/**
 * @function
 * @desc 是否能够发起审核
 * @param record 
 *        草稿、审核退回  允许同发起审核
 */
export const canShowLaunchAudit = (record: any) => {
  const { status } = record;
  const numStatus = Number(status);
  return [0, 2].includes(numStatus);
}

export const getFixdOperationWidth = (list: any[]) => {
  const exitDraft = list.some(i => {
    const numStatus = Number(i.status);
    return [0, 20].includes(numStatus);
  });
  
  if (exitDraft) {
    /** 存在草稿 */
    return 260;
  } else {
    return 120;
  }
}