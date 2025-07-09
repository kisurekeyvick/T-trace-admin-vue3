<template>
  <div class="PDFReview" v-loading="isLoading">
    <!-- 公章部分 -->
    <div class="sealList">
      <template v-for="(sealItem, index) in sealList" :key="index">
        <div 
          class="sealItem"
        >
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

      <template v-if="Array.isArray(sealList) && sealList.length === 0">
        <el-empty 
          description="请配置公章"
        />
      </template>
    </div>

    <!-- pdf部分 -->
    <div class="pdfList">
      <!-- 工具 -->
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
                <span class="heastoryItem-mask"
                >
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
import { propTypes } from '@/utils/propTypes';
import { debounce } from 'min-dash';
import { Delete, Location } from '@element-plus/icons-vue';
import {
  generateRandomId,
  clearAllSealImage,
  clearSealImageByPageNum, formatSealLocationList, clearSealImageBySealID,
  doSEALLocationByID
} from './config';
import type { SealLocation, Pagination, IDragInfo, PdfSealInfo } from './config';

const Pdfh5 = window.Pdfh5 as any;

const activeNames = ref<string>('')
const message = useMessage();

const emit = defineEmits(['save'])

// 定义属性
const props = defineProps({
  pdfUrl: propTypes.string.def('').isRequired,
  maxZoom: propTypes.number.def(5),
  sealList: propTypes.array.def([]),
  sealStyle: propTypes.object.def({})
});

/** pdf是否加载完成 */
const isLoading = ref<boolean>(true);

/** pdf的实例、pdf方法 */
const PDFHTMLRef = ref<any>(null);
const PDFUtilsRef = ref<any>(null);

/** 分页 */
const pagination = reactive<Pagination>({
  pageNum: 1,
  total: 1,
});

/** 公章位置信息 */
const sealLocationList = ref<Array<SealLocation>>([]);
const pdfSealList = ref<PdfSealInfo[]>([]);

/**
 * @desc 公章的样式
 */
const defaultSealPx = 128; // PDF原始坐标系下的宽高
const sealScale = ref(1); // 实际缩放系数
const finalSealStyle = computed(() => {
  // 计算实际显示宽高，保证和PDF坐标系一致
  const width = (defaultSealPx ) + 'px';
  const height = (defaultSealPx ) + 'px';
  return {
    width,
    height,
    ...props.sealStyle
  };
});

const mapedSealLocationList = computed(() => {
  const treeList = formatSealLocationList(sealLocationList.value);
  return treeList;
})

/** 拖拽信息 */
const dragInfo = reactive<IDragInfo>({
  hadDrag: false,
  initX: 0,
  initY: 0,
  x: 0,
  y: 0,
  fixedSealStyle: {},
  sealItem: {},
  sealID: '',
  dragging: false,
  startClientX: 0,
  startClientY: 0,
  startLeft: 0,
  startTop: 0
});


/**
 * @function
 * @desc 【初始化】pdf初始化展示
 */
const scale = 2;
const PDFInit = () => {
  PDFUtilsRef.value = new Pdfh5(PDFHTMLRef.value, {
    pdfurl: props.pdfUrl,
    scale: scale,
    zoomEnable: false,
  });

  PDFUtilsRef.value.on("complete", (status, msg, time, ...rest) => {
    if (status === 'success') {
      const { totalNum } = PDFUtilsRef.value;
      pagination.pageNum = 1;
      pagination.total = totalNum;
      isLoading.value = false;

      // 获取canvas实际缩放系数
      nextTick(() => {
        const container = PDFHTMLRef.value;
        const canvas = container ? container.querySelector('canvas') : null;
        if (canvas) {
          const containerWidth = container.getBoundingClientRect().width;
          const canvasWidth = canvas.width;
          // 避免除0
          sealScale.value = containerWidth > 0 ? (canvasWidth / containerWidth) : 1;
        }
      });
    }
  });

  PDFUtilsRef.value.on('scroll', (scrollTop: number, currentNum: number) => {
    pagination.pageNum = currentNum;
  });
}

/**
 * @function
 * @desc 【pdf分页】pdf页面发生变化
 */
const PDFPageChange = () => {
  nextTick(() => {
    PDFUtilsRef.value.goto(pagination.pageNum);
  });
}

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

  // 获取 seal 的像素宽高
  const widthPx = parseFloat(finalSealStyle.value.width as string);
  const heightPx = parseFloat(finalSealStyle.value.height as string);

  // ⚠️ 计算 CSS 下 seal 左上角坐标（鼠标减去中心）
  const sealCssLeft = canvas.offsetLeft + offsetX - widthPx / 2;
  const sealCssTop = canvas.offsetTop + offsetY - heightPx / 2;

  // 创建 seal DOM 元素
  let sealID = dragInfo.sealID;
  let img: HTMLImageElement | null = null;
  if (sealID) {
    img = document.querySelector(`#${sealID}`) as HTMLImageElement;
  }

  if (!img) {
    sealID = generateRandomId('INSERT_SEAL_');
    img = document.createElement('img');
    const { sealItem } = dragInfo;
    img.src = sealItem.url;
    img.alt = sealItem.label;
    img.draggable = false;
    img.id = sealID;
    img.className = 'NSERT_SEAL';
    img.onmousedown = startSealMove;
    const viewer = document.querySelector('.pdfViewer');
    viewer?.appendChild(img);
  }

  img!.onmousedown = startSealMove;

  img.style.cssText = `
    width: ${finalSealStyle.value.width};
    height: ${finalSealStyle.value.height};
    position: absolute;
    z-index: 200;
    left: ${sealCssLeft}px;
    top: ${sealCssTop}px;
  `;

  // 获取当前页码
  const pageContainer = canvas.parentElement;
  let pageNum = pagination.pageNum;
  const match = pageContainer?.className.match(/pageContainer(\d+)/);
  if (match) pageNum = Number(match[1]);

  // ✅ 修正：计算 PDF 坐标时必须除以 sealScale
  const realScale = sealScale.value; // canvas 实际像素 / CSS 尺寸
  debugger
  const sealCenterPdfX = (offsetX * realScale - widthPx / 2 * realScale) / scale;
  const sealCenterPdfY = (offsetY * realScale + heightPx / 2 * realScale) / scale;

  const width = widthPx / scale;
  const height = heightPx / scale;

  // 保存本地位置
  const cache: SealLocation = {
    pdfPageNum: pageNum,
    pdfWidth: canvas.clientWidth,
    pdfHeight: canvas.clientHeight,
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

  // 保存 PDF 坐标（用于提交后台）
  const info: PdfSealInfo = {
    sealID,
    pdfPageNum: pageNum,
    pdfX: sealCenterPdfX,
    pdfY: sealCenterPdfY,
    width,
    height,
    sealUrl: dragInfo.sealItem.url
  };

  const index = pdfSealList.value.findIndex(i => i.sealID === sealID);
  if (index > -1) {
    pdfSealList.value[index] = info;
  } else {
    pdfSealList.value.push(info);
  }

  dragInfo.sealID = sealID;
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

  Object.assign(dragInfo, {
    initX: centerX,
    initY: centerY,
    sealID: img.id,
    sealItem: { label: img.alt, url: img.src },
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
  const diffX = e.clientX - (dragInfo.startClientX || 0);
  const diffY = e.clientY - (dragInfo.startClientY || 0);
  const left = (dragInfo.startLeft || 0) + diffX;
  const top = (dragInfo.startTop || 0) + diffY;
  
  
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
  
  // img.style.left = `${left}px`;
  // img.style.top = `${top}px`;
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

const PDFClick = (e: any) => {
  console.log('e', e)
}

/**
 * @function
 * @desc 清空当前页的公章信息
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
 * @desc 清空所有公章位置信息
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
 * @desc 删除某个公章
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