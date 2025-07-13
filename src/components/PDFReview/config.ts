export const generateRandomId = (prefix: string, length = 8) => {
  return `${prefix || ''}${Math.random().toString(36).substring(2, length + 2)}`;
}

export interface SealLocation {
  pdfPageNum: number
  pdfWidth: number
  pdfHeight: number
  sealName: string
  sealUrl: string
  sealID: string | number
  sealX: number
  sealY: number
  domRef?: HTMLImageElement
  scrollTop: number
}

export interface Pagination {
  pageNum: number
  total: number
}

export interface IDragInfo {
  hadDrag: boolean,
  initX: number
  initY: number
  x: number
  y: number,
  fixedSealStyle: any,
  sealItem: any,
  sealID: string,
  dragging?: boolean,
  startClientX?: number,
  startClientY?: number,
  startLeft?: number,
  startTop?: number
}

export interface PdfSealInfo {
sealID: string
pdfPageNum: number
ratioX: number // 印章中心点x方向占pdf宽度的比例
ratioY: number // 印章中心点y方向占pdf高度的比例
widthRatio: number // 印章宽度占pdf宽度的比例
heightRatio: number // 印章高度占pdf高度的比例
sealManageId: number;
}

/**
 * @function
 * @desc 基于SealID 删除印章
 * @param param0 
 */
export const clearSealImageBySealID = (sealID: string) => {
  return new Promise((resolve) => {
    const child = document.querySelector(`#${sealID}`)!;
    const parent = document.querySelector('.pdfViewer');
    child && parent?.removeChild(child);

    resolve('');
  })
}

/**
 * @function
 * @desc 基于页码 删除印章
 * @param param0 
 */
export const clearSealImageByPageNum = ({
  pageNum,
  sealLocationList
}: {
  pageNum: number,
  sealLocationList: SealLocation[]
}) => {
  return new Promise((resolve) => {
    const sealList = sealLocationList.filter(i => i.pdfPageNum === pageNum);
    const children = sealList.map(item => {
      const { sealID } = item;
      const domRef = document.querySelector(`#${sealID}`);
      return domRef
    }).filter(i => i) as Array<HTMLImageElement>;

    const parent = document.querySelector('.pdfViewer');
    children.forEach(child => {
      child && parent?.removeChild(child);
    });

    resolve('');
  });
}

/**
 * @function
 * @desc 清除所有印章
 */
export const clearAllSealImage = () => {
  return new Promise((resolve) => {
    const sealImgList = document.querySelectorAll('.NSERT_SEAL');
    const children = Array.from(sealImgList);
    const parent = document.querySelector('.pdfViewer');
    children.forEach(child => {
      child && parent?.removeChild(child);
    });

    resolve('');
  })
}

export interface SealTreeNodeType {
  id: number | string
  label: string
  info?: any
  children: SealTreeNodeType[]
  [key: string]: any
}

export const formatSealLocationList = (sealLocationList: SealLocation[]) => {
  const treeList: Array<SealTreeNodeType> = [];

  sealLocationList.forEach((item: SealLocation) => {
    const { pdfPageNum } = item;
    const treeNodeParent = treeList.find(i => Number(i.id) === Number(pdfPageNum));
    if (treeNodeParent) {
      treeNodeParent.children.push({
        id: item.sealID,
        label: item.sealName,
        info: item,
        children: []
      });
    } else {
      treeList.push({
        id: pdfPageNum,
        label: `PDF第${pdfPageNum}页`,
        children: [{
          id: item.sealID,
          label: item.sealName,
          info: item,
          children: []
        }]
      });
    }
  });

  return treeList;
}

export const doSEALLocationByID = (sealID: string) => {
  const targetElement = document.querySelector(`#${sealID}`);
  if (targetElement) {
    targetElement.scrollIntoView({
      behavior: 'smooth', 
      block: 'start' 
    });
  }
}
