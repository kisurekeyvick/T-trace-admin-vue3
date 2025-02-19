export interface IListItem {
  [key: string]: any
}

export const initList = [
  {
    id: 31,
    name: '水',
    layer: 1,
    children: [
      { name: '地表水', parentName: '水', id: 311, layer: 2, children: [] },
      { name: '废水', parentName: '水', id: 312, layer: 2, children: [] },
    ]
  },
  {
    id: 32,
    name: '气',
    layer: 1,
    children: [
      { name: '工艺废气', parentName: '气', id: 321, layer: 2, children: [] },
      { name: '环境空气', parentName: '气', id: 322, layer: 2, children: [] },
    ]
  },
]