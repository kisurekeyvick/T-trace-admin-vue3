export const buildSealLocation = () => {

}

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
  sealID: string
}

export interface PdfSealInfo {
  sealID: string
  pdfPageNum: number
  pdfX: number
  pdfY: number
  width: number
  height: number
  sealUrl: string
}

const getPageContainerOffsetTopByPageNum = (pageNum: number) => {
  if (pageNum <= 1) {
    return 0
  } else {
    const page = document.querySelector(`.pageContainer${pageNum}`)! as HTMLDivElement;
    const offsetHeight = page.offsetTop;
    return offsetHeight;
  }
}

export const createImgForInsertPdf = ({
  dragInfo, event, pagination, sealStyle
}: {
  dragInfo: IDragInfo; event: any;
  pagination: Pagination;
  sealStyle: any
}, mousedownListener: any) => {
  const offsetTop = getPageContainerOffsetTopByPageNum(pagination.pageNum);
  const { offsetX, offsetY } = event;
  const x = offsetX + dragInfo.initX;
  const y = offsetY - dragInfo.initY;
  const left = `${x}px`;
  const top = `${y + offsetTop}px`;

  if (dragInfo.sealID) {
    /** 如果是存在的，走更新节点属性 */
    const sealID = dragInfo.sealID;
    const { sealItem } = dragInfo;
    const img = document.querySelector(`#${sealID}`)! as HTMLImageElement;
    img.draggable = true;
    img.style.cssText = `
      width: ${sealStyle?.width || '120px'};
      height: ${sealStyle?.height || '120px'};
      position: absolute;
      z-index: 200;
      left: ${left};
      top: ${top};
      draggable: true;
    `;

    const page = document.querySelector('.pageContainer')!;
    const cache: SealLocation = {
      pdfPageNum: pagination.pageNum,
      pdfWidth: page?.clientWidth,
      pdfHeight: page?.clientHeight,
      sealName: sealItem.label,
      sealUrl: sealItem.url,
      sealID,
      sealX: x,
      sealY: y,
      domRef: img,
      scrollTop: y + offsetTop
    };

    return {
      cache,
      isNew: false,
    };
  } else {
    /** 不存在的，走新增 */
    /** 创建元素 */
    const img = document.createElement('img');
    const sealID = generateRandomId('INSERT_SEAL_');
    const { sealItem } = dragInfo;
    img.src = sealItem.url;
    img.alt = sealItem.label;
    img.draggable = true;
    img.id = sealID;
    img.className = 'NSERT_SEAL';
    img.style.cssText = `
      width: 150px;
      height: 150px;
      position: absolute;
      z-index: 200;
      left: ${left};
      top: ${top};
    `;
    img.addEventListener('mousedown', mousedownListener);

    // const pdfClassName = `.pageContainer${pagination.pageNum}`;
    // const parentHTML = document.querySelector(pdfClassName)!;
    // parentHTML.insertBefore(img, parentHTML.firstChild)
    // parentHTML.appendChild(img);

    /** 找到父级节点，并插入 */
    const pdfClassName = '.pdfViewer'; //`.pageContainer${pageNum}`;
    const parentHTML = document.querySelector(pdfClassName)!;
    parentHTML.appendChild(img);

    const page = document.querySelector('.pageContainer')!;
    const cache: SealLocation = {
      pdfPageNum: pagination.pageNum,
      pdfWidth: page?.clientWidth,
      pdfHeight: page?.clientHeight,
      sealName: sealItem.label,
      sealUrl: sealItem.url,
      sealID,
      sealX: x,
      sealY: y,
      domRef: img,
      scrollTop: y + offsetTop
    };
    
    return {
      cache,
      isNew: true
    };
  }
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
