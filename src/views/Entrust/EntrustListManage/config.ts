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