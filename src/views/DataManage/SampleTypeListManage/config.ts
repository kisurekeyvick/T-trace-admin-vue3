import { cloneDeep, pick } from 'lodash-es';

export interface IListItem {
  [key: string]: any
}

export interface ISampleType {
  code: string
  id: number
  parentId: number
  sampleTypeId: number
  remark: string
  name: string
  children: ISampleType[]
  [key: string]: any
}


export const formatSampleTypeTree = (list: ISampleType[]) => {
  const loopTreeNode = (item: ISampleType) => {
    const { children, id, name } = item;
    const info = cloneDeep(item);
    const nextChildren = Array.isArray(children) && children.length > 0 ? (
      children.map(child => loopTreeNode(child))
    ) : [];

    return {
      value: id,
      label: name,
      info,
      children: nextChildren
    };
  }

  return list.map(listItem => loopTreeNode(listItem));
}
