import { generateUUID } from '@/utils';

export interface ISampleTreeItem {
  id: number
  name: string
  children: Array<ISampleTreeItem>
  [key: string]: any
}
