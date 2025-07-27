export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

export const canLaunchAudit = (record: any) => {
  const { status } = record;
  return [-1].includes(status);
}

export const canReLaunchAudit = (record: any) => {
  const { status } = record;
  return [2].includes(status);
}

export const canEdit = (record: any) => {
  const { status } = record;
  return [-1].includes(status);
}

export const canEditPlan = (record: any) => {
  const { status } = record;
  return [2].includes(status);
}

export const canCancel = (record: any) => {
  const { status } = record;
  return [1].includes(status);
}

export const getFixdOperationWidth = (list: any[]) => {
  const exitDraft = list.some(i => {
    const numStatus = Number(i.status);
    return [-1].includes(numStatus);
  });
  
  const exitRelaunch = list.some(i => {
    const numStatus = Number(i.status);
    return [2].includes(numStatus);
  });

  let width = 180;
  if (exitDraft) {
    width = 220;
  }

  if (exitRelaunch) {
    width = 270;
  }

  return width;
} 