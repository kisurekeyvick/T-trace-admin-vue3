<template>
  <div class="PDFReview" v-loading="isLoading">
    <!-- 印章部分 -->
    <div class="sealList">
      <template v-for="(sealItem, index) in sealList" :key="index">
        <div class="sealItem">
          <p>{{ sealItem.label }}</p>
          <img 
            class="sealItemImg"
            style="width: 80px; height: 80px"
            :src="sealItem.url" 
            draggable="true"
            @dragstart="handleSealDragStart($event, sealItem)"
          />
        </div>
      </template>
      <template v-if="hasMoreSeals">
        <div class="sealItem-loadMore">
          <el-button type="primary" size="small" @click="props.loadMoreSeals?.()">
            加载更多
          </el-button>
        </div>
      </template>
      <template v-if="Array.isArray(sealList) && sealList.length === 0">
        <el-empty description="请配置印章" />
      </template>
    </div>

    <!-- pdf部分 -->
    <div class="pdfList">
      <div class="pdfList-tools">
        <div class="toolItem toolItem-pagination">
          <span class="tools-title">跳转至：</span>
          <el-input-number 
            class="skipInput"
            v-model="pagination.pageNum"
            :style="{width: '100px'}"
            :min="1"
            :max="pagination.total"
            controls-position="right"
            @change="PDFPageChange"
          />
        </div>
        <div class="toolItem">
          <el-button :icon="Delete" type="danger" plain @click="clearCurPage">清空当前页印章</el-button>
        </div>
        <div class="toolItem">
          <el-button :icon="Delete" type="danger" @click="clearAll">全部清空</el-button>
        </div>
        <div class="toolItem">
          <el-button type="primary" @click="save">保存</el-button>
        </div>
        <div class="toolItem">
          <el-button plain @click="cancel">取消</el-button>
        </div>
      </div>
      <div class="pdfList-canvas">
        <div 
          id="PDFReviewCanvas" 
          ref="PDFHTMLRef"
          @dragover="PDFDragOver"
          @drop="PDFDrop"
          @click="PDFClick"
        ></div>
      </div>
    </div>

    <!-- 右侧印章信息 -->
    <div class="sealHistory">
      <el-collapse v-model="activeNames">
        <template v-for="pageSeal in mapedSealLocationList" :key="pageSeal.id">
          <el-collapse-item :name="pageSeal.id">
            <template #title>
              <span class="heastoryTitle">{{ pageSeal.label }}</span>
            </template>
            <template v-for="child in pageSeal.children" :key="child.id">
              <span class="heastoryItem">
                <p>{{ child.label }}</p>
                <el-image 
                  style="width: 80px; height: 80px"
                  :src="child.info.sealUrl"
                  fit="fill"
                />
                <span class="heastoryItem-mask">
                  <div class="maskItem" @click="SEALLocationByID(child.id)">
                    <p>定位</p>
                    <el-icon :size="20"><Location /></el-icon>
                  </div>
                  <el-divider direction="vertical" />
                  <div class="maskItem" @click="SEALDeleteByID(child.id)">
                    <p>删除</p>
                    <el-icon :size="20"><Delete /></el-icon>
                  </div>
                </span>
              </span>
            </template>
          </el-collapse-item>
        </template>
      </el-collapse>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { Delete, Location } from '@element-plus/icons-vue';
import { generateRandomId, clearAllSealImage, clearSealImageByPageNum, formatSealLocationList, clearSealImageBySealID, doSEALLocationByID } from './config';
import type { SealLocation, Pagination, IDragInfo, PdfSealInfo } from './config';
const Pdfh5 = (window as any).Pdfh5;
const activeNames = ref('');
const message = useMessage();
const emit = defineEmits(['save', 'cancel']);
interface SealItem {
  label: string;
  url: string;
  width?: number;
  height?: number;
}
const props = defineProps<{
  pdfUrl: string;
  maxZoom?: number;
  sealList: SealItem[];
  sealStyle?: Record<string, any>;
  sealTotal?: number;
  loadMoreSeals?: () => void;
}>();
const isLoading = ref<boolean>(true);
const PDFHTMLRef = ref<any>(null);
const PDFUtilsRef = ref<any>(null);
const pagination = reactive<Pagination>({ pageNum: 1, total: 1 });
const sealLocationList = ref<Array<SealLocation>>([]);
const pdfSealList = ref<PdfSealInfo[]>([]);
const DEFAULT_SEAL_PX = 128;
const sealScale = ref(1);
const pdfScale = 2;
const finalSealStyle = computed(() => {
  const seal = dragInfo.sealItem as SealItem;
  const rawWidth = seal?.width ?? DEFAULT_SEAL_PX;
  const rawHeight = seal?.height ?? DEFAULT_SEAL_PX;
  const scaleFactor = 1 / sealScale.value;
  return {
    width: `${rawWidth   * scaleFactor * pdfScale}px`,
    height: `${rawHeight  *scaleFactor *pdfScale}px`,
    ...props.sealStyle
  };
});
const mapedSealLocationList = computed(() => formatSealLocationList(sealLocationList.value));
const dragInfo = reactive<IDragInfo>({
  hadDrag: false, initX: 0, initY: 0, sealItem: {}, sealID: '', dragging: false,
  startClientX: 0, startClientY: 0, startLeft: 0, startTop: 0
});

const PDFInit = () => {
  PDFUtilsRef.value = new Pdfh5(PDFHTMLRef.value, {
    pdfurl: props.pdfUrl,
    scale: pdfScale,
    zoomEnable: false,
  });
  PDFUtilsRef.value.on("complete", (status: string) => {
    if (status === 'success') {
      const { totalNum } = PDFUtilsRef.value;
      pagination.pageNum = 1;
      pagination.total = totalNum;
      isLoading.value = false;
      nextTick(() => {
        const container = PDFHTMLRef.value;
        const page = container?.querySelector('.pageContainer');
        const canvas = page?.querySelector('canvas');
        if (canvas && page) {
          const containerWidth = page.getBoundingClientRect().width;
          const canvasWidth = canvas.width;
          sealScale.value = containerWidth > 0 ? (canvasWidth / containerWidth) : 1;
          updateAllSealElementStyle();
        }
      });
    }
  });
  PDFUtilsRef.value.on('scroll', (scrollTop: number, currentNum: number) => {
    pagination.pageNum = currentNum;
  });
};
const updateAllSealElementStyle = () => {
  const container = PDFHTMLRef.value as HTMLElement | null;
  if (!container) return;
  for (const info of pdfSealList.value) {
    const page = container.querySelector(`.pageContainer${info.pdfPageNum}`) as HTMLElement | null;
    const canvas = page?.querySelector('canvas') as HTMLCanvasElement | null;
    const img = document.getElementById(info.sealID) as HTMLImageElement | null;
    if (page && canvas && img) {
      const pdfWidth = canvas.clientWidth;
      const pdfHeight = canvas.clientHeight;
      const width = info.widthRatio * pdfWidth;
      const height = info.heightRatio * pdfHeight;
      img.style.width = `${width}px`;
      img.style.height = `${height}px`;
      img.style.left = `${info.ratioX * pdfWidth - width / 2}px`;
      img.style.top = `${info.ratioY * pdfHeight - height / 2}px`;

      const locIdx = sealLocationList.value.findIndex(i => i.sealID === info.sealID);
      if (locIdx > -1) {
        Object.assign(sealLocationList.value[locIdx], {
          pdfWidth,
          pdfHeight,
          sealX: info.ratioX * pdfWidth,
          sealY: info.ratioY * pdfHeight,
        });
      }
    }
  }
};
const handleWindowResize = () => {
  nextTick(() => {
    const container = PDFHTMLRef.value;
    const page = container?.querySelector('.pageContainer');
    const canvas = page?.querySelector('canvas');
    if (canvas && page) {
      const containerWidth = page.getBoundingClientRect().width;
      const canvasWidth = canvas.width;
      sealScale.value = containerWidth > 0 ? (canvasWidth / containerWidth) : 1;
      updateAllSealElementStyle();
    }
  });
};
onMounted(() => {
  PDFInit();
  window.addEventListener('resize', handleWindowResize);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', handleWindowResize);
});
const PDFPageChange = () => {
  nextTick(() => {
    PDFUtilsRef.value.goto(pagination.pageNum);
  });
}

const hasMoreSeals = computed(() => {
  return props.sealTotal && props.sealList.length < props.sealTotal;
});


/**
 * @function 
 * @desc 【拖拽】【dragStart事件】
 */
const handleSealDragStart = (event: any, sealItem) => {
  const startImg = event.target as HTMLImageElement
  const startRect = startImg.getBoundingClientRect()
  const width = parseFloat(finalSealStyle.value.width as string)
  const height = parseFloat(finalSealStyle.value.height as string)

  const ratioX =  startRect.width/width
  const ratioY =  startRect.height/height

  Object.assign(dragInfo, {
    // Scale the offset so the drop position matches the enlarged image
    initX: event.offsetX * ratioX,
    initY: event.offsetY * ratioY,
    sealItem: { ...sealItem },
    sealID: '',
    hadDrag: false
  })
}

const dropSealToPDF = (event: DragEvent | MouseEvent) => {
  event.preventDefault?.();

  let canvas: HTMLCanvasElement | null = null;
  const elements = document.elementsFromPoint(event.clientX, event.clientY);
  for (const el of elements) {
    if (el instanceof HTMLCanvasElement) {
      canvas = el;
      break;
    }
  }
  if (!canvas) return;

  const canvasRect = canvas.getBoundingClientRect();
  const offsetX = event.clientX - canvasRect.left;
  const offsetY = event.clientY - canvasRect.top;

  let sealID = dragInfo.sealID;
  let img: HTMLImageElement | null = null;
  if (sealID) {
    img = document.querySelector(`#${sealID}`) as HTMLImageElement;
  }

  // 获取 seal 的像素宽高
  let widthPx: number;
  let heightPx: number;
  if (img) {
    const rect = img.getBoundingClientRect();
    widthPx = rect.width;
    heightPx = rect.height;
  } else {
    widthPx = parseFloat(finalSealStyle.value.width as string);
    heightPx = parseFloat(finalSealStyle.value.height as string);
  }

  // 创建 seal DOM 元素

  if (!img) {
    sealID = generateRandomId('INSERT_SEAL_');
    img = document.createElement('img');
    const { sealItem } = dragInfo;
    img.src = sealItem.url;
    img.alt = sealItem.label;
    img.draggable = false;
    img.id = sealID;
    if (sealItem.id) {
      img.dataset.sealManageId = String(sealItem.id);
    }
    img.className = 'INSERT_SEAL';
    img.style.pointerEvents = 'auto';
    img.style.cursor = 'move';
    img.style.position = 'absolute';
    img.style.zIndex = '9999';
    img.onmousedown = (e) => { console.log('mousedown', e); startSealMove(e); };
    const viewer = canvas.parentElement;
    viewer?.appendChild(img);
    // 只在新建时设置初始位置，中心对齐
    img.style.width = finalSealStyle.value.width as string;
    img.style.height = finalSealStyle.value.height as string;
    img.style.left = `${canvas.offsetLeft + offsetX - widthPx / 2}px`;
    img.style.top = `${canvas.offsetTop + offsetY - heightPx / 2}px`;
  }

  if (dragInfo.sealItem.id) {
    img!.dataset.sealManageId = String(dragInfo.sealItem.id);
  }

  img!.onmousedown = startSealMove;

  // 获取当前页码
  const pageContainer = canvas.parentElement;
  let pageNum = pagination.pageNum;
  const match = pageContainer?.className.match(/pageContainer(\d+)/);
  if (match) pageNum = Number(match[1]);
  // 计算印章在pdf上的比例位置
  // const realScale = sealScale.value; // canvas 实际像素 / CSS 尺寸
  const pdfWidth = canvas.clientWidth;
  const pdfHeight = canvas.clientHeight;

  // 印章中心点在canvas上的坐标（CSS像素）
  const sealCenterCssX = offsetX;
  const sealCenterCssY = offsetY;

  // 转为比例（0~1）
  const ratioX = sealCenterCssX / pdfWidth;
  const ratioY = sealCenterCssY / pdfHeight;

  // 印章宽高比例
  const widthRatio = widthPx / pdfWidth;
  const heightRatio = heightPx / pdfHeight;

  // 保存本地位置
  const cache: SealLocation = {
    pdfPageNum: pageNum,
    pdfWidth,
    pdfHeight,
    sealName: dragInfo.sealItem.label,
    sealUrl: dragInfo.sealItem.url,
    sealID,
    sealX: offsetX,
    sealY: offsetY,
    domRef: img,
    scrollTop: offsetY + canvas.offsetTop
  };

  const idx = sealLocationList.value.findIndex(i => i.sealID === sealID);
  if (idx > -1) {
    sealLocationList.value[idx] = cache;
  } else {
    sealLocationList.value.push(cache);
  }

  // 保存比例坐标（用于提交后台）
  const info: PdfSealInfo = {
    sealID,
    pdfPageNum: pageNum,
    ratioX, // 印章中心点x方向占pdf宽度的比例
    ratioY, // 印章中心点y方向占pdf高度的比例
    widthRatio, // 印章宽度占pdf宽度的比例
    heightRatio, // 印章高度占pdf高度的比例
    sealManageId: dragInfo.sealItem.id 
  };

  const index = pdfSealList.value.findIndex(i => i.sealID === sealID);
  if (index > -1) {
    pdfSealList.value[index] = info;
  } else {
    pdfSealList.value.push(info);
  }

  dragInfo.sealID = sealID;
  dragInfo.hadDrag = true;
  dragInfo.hadDrag = true;
};


const startSealMove = (e: MouseEvent) => {
  const img = e.target as HTMLImageElement;
  if (!img) return;

  // 计算图片中心点
  const rect = img.getBoundingClientRect();
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  // 让图片中心对准鼠标
  const parentRect = img.parentElement?.getBoundingClientRect();
  if (parentRect) {
    const left = e.clientX - parentRect.left - centerX;
    const top = e.clientY - parentRect.top - centerY;
    img.style.left = `${left}px`;
    img.style.top = `${top}px`;
  }

  const sealManageId = img.dataset.sealManageId
    ? Number(img.dataset.sealManageId)
    : undefined;
  Object.assign(dragInfo, {
    initX: centerX,
    initY: centerY,
    sealID: img.id,
    sealItem: { label: img.alt, url: img.src, id: sealManageId },
    dragging: true,
    startClientX: e.clientX,
    startClientY: e.clientY,
    startLeft: parseFloat(img.style.left) || 0,
    startTop: parseFloat(img.style.top) || 0,
    hadDrag: false
  });
  document.addEventListener('mousemove', moveSeal);
  document.addEventListener('mouseup', endSealMove);
};

const moveSeal = (e: MouseEvent) => {
  if (!dragInfo.dragging) return;
  const img = document.querySelector(`#${dragInfo.sealID}`) as HTMLImageElement;
  if (!img) return;
  // 计算图片中心点
  const rect = img.getBoundingClientRect();
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  // 让图片中心对准鼠标
  const parentRect = img.parentElement?.getBoundingClientRect();
  if (parentRect) {
    const left = e.clientX - parentRect.left - centerX;
    const top = e.clientY - parentRect.top - centerY;
    img.style.left = `${left}px`;
    img.style.top = `${top}px`;
  }
};

const endSealMove = (e: MouseEvent) => {
  if (!dragInfo.dragging) return;
  document.removeEventListener('mousemove', moveSeal);
  document.removeEventListener('mouseup', endSealMove);
  dragInfo.dragging = false;
  dropSealToPDF(e);
};

/**
 * @function
 * @desc  【拖拽】【DPF】【dragOver事件】
 */
const PDFDragOver = (e: any) => {
    /** 阻止默认行为以允许放置 */
    e.preventDefault();
}

/**
 * @function
 * @desc  【拖拽】【PDF】【drop事件】
 */
const PDFDrop = (e: any) => {
  /** 阻止默认行为以允许放置 */
  e.preventDefault();
  if (dragInfo.hadDrag) return;
  dropSealToPDF(e);
}

const PDFClick = () => {};

/**
 * @function
 * @desc 清空当前页的印章信息
 */
const clearCurPage = async () => {
  try {
    await message.confirm(`是否只删除当前页?`, '提示');
    clearSealImageByPageNum({
      sealLocationList: sealLocationList.value,
      pageNum: pagination.pageNum
    }).then(() => {
      sealLocationList.value = sealLocationList.value.filter(
        i => i.pdfPageNum !== pagination.pageNum
      );
      pdfSealList.value = pdfSealList.value.filter(
        i => i.pdfPageNum !== pagination.pageNum
      );
    });
  } catch (error) {}
}

/**
 * @function
 * @desc 清空所有印章位置信息
 */
const clearAll = async () => {
  try {
    await message.confirm(`是否全部删除?`, '提示');
    clearAllSealImage().then(() => {
      sealLocationList.value.length = 0;
      pdfSealList.value.length = 0;
    });
  } catch (error) {}
}

/**
 * @function
 * @desc 删除某个印章
 */
const SEALDeleteByID = async (sealID: string) => {
  try {
    await message.confirm(`是否确认删除?`, '提示');
    clearSealImageBySealID(sealID).then(() => {
      const index = sealLocationList.value.findIndex(i => i.sealID === sealID);
      if (index > -1) sealLocationList.value.splice(index, 1);
      const idx = pdfSealList.value.findIndex(i => i.sealID === sealID);
      if (idx > -1) pdfSealList.value.splice(idx, 1);
    });
  } catch (error) {}
}

/**
 * @function
 * @desc 印章定位
 */
const SEALLocationByID = (sealID: string) => {
  doSEALLocationByID(sealID);
}

/**
 * @function
 * @desc 保存
 */
const save = () => {
  emit('save', {
    sealLocationList: sealLocationList.value,
    pdfSealList: pdfSealList.value
  })
}

const cancel = () => {
  emit('cancel')
}

onMounted(() => {
  PDFInit();
})
</script>
<script lang="ts">
export default { name: 'PDFReview' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>
