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
      value: name,//id 这里其实是文本 所以不能用id
      label: name,
      info,
      children: nextChildren
    };
  }

  return list.map(listItem => loopTreeNode(listItem));
}

export const flatSampleTypeTree = (list: ISampleType[]): any[] => {
  const result: Array<{
    [key: string]: any
  }> = [];

  const loopTreeNode = (item: ISampleType) => {
    const { children, id, name } = item;
    const info = cloneDeep(item);

    result.push({
      value: id,
      label: name,
      info,
      children
    });

    if (Array.isArray(children) && children.length > 0) {
      children.forEach(child => loopTreeNode(child));
    }
  }

  list.forEach(listItem => loopTreeNode(listItem));

  return result;
}
