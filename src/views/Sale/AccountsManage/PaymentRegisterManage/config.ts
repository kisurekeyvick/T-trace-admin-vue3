export interface IListItem {
    [key: string]: any
  }
  
  export const canEdit = (record: any) => {
    const { status } = record;
    return [-1].includes(Number(status));
  }
  