export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const canLaunchAudit = (record: any) => {
  const { status } = record;
  return [-1].includes(status);
}

export const canEdit = (record: any) => {
  const { status } = record;
  return [-1].includes(status);
}

export const canEditPlan = (record: any) => {
  const { status } = record;
  return [2].includes(status);
}

export const getFixdOperationWidth = (list: any[]) => {
  const exitDraft = list.some(i => {
    const numStatus = Number(i.status);
    return [-1].includes(numStatus);
  });
  
  if (exitDraft) {
    /** 存在草稿 */
    return 220;
  } else {
    return 180;
  }
} 