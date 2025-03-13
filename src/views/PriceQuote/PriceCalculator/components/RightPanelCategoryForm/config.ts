import { generateUUID } from '@/utils';
import { omit } from 'lodash-es';

export interface ISampleTreeItem {
  id: number
  name: string
  children: Array<ISampleTreeItem>
  [key: string]: any
}

export const formatSampleTypeList = (list: ISampleTreeItem[]) => {
  const loopNode = (node: ISampleTreeItem): any => {
    let nextChildren: ISampleTreeItem[] = [];
    
    if (Array.isArray(node.children) && node.children.length > 0) {
      nextChildren = node.children.map(child => loopNode(child))
    }

    return {
      ...omit(node, ['children']),
      label: node.name,
      children: nextChildren
    }
  }

  return list.map(item => loopNode(item));
}