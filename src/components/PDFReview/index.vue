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
            :style="finalSealStyle" 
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
          <el-button :icon="Delete" @click="clearCurPage">清空当前页的印章</el-button>
        </div>
        <div class="toolItem">
          <el-button :icon="Delete" @click="clearAll">清空当所有印章</el-button>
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

    <!-- <div class="pdfoperation" :class="[
      seal ? 'canOperation' : ''
    ]">
      <div class="pefLeft" v-if="seal">
        <el-image 
          id="sealImg"
          :style="finalSealStyle" 
          :src="seal" 
          fit="fill"
          draggable="true"
        />
      </div>

      <div class="pefRight">
        <div id="PDFReviewCanvas" class="PDFReviewCanvas" ref="PDFHTMLRef"></div>
        <div 
          class="fixedSeal"
          draggable="true"
          :style="dragInfo.fixedSealStyle"
          v-if="dragInfo.hadDrag"
        >
          <el-image 
            id="fixedSealImg"
            :style="finalSealStyle"
            :src="seal" 
            fit="fill"
          />
        </div>
      </div>
    </div> -->
  </div>
</template>
<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes';
import { debounce } from 'min-dash';
import { Delete } from '@element-plus/icons-vue';
import { buildSealLocation, generateRandomId,
  createImgForInsertPdf, clearAllSealImage,
  clearSealImageByPageNum
} from './config';
import type { SealLocation, Pagination, IDragInfo } from './config';

const Pdfh5 = window.Pdfh5 as any;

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
const sealLocationList = reactive<Array<SealLocation>>([]);

/**
 * @desc 公章的样式
 */
const finalSealStyle = computed(() => {
  const defaultSealStyle = {
    width: '150px',
    height: '150px'
  }

  return {
    ...defaultSealStyle,
    ...props.sealStyle
  }
});

/** 拖拽信息 */
const dragInfo = reactive<IDragInfo>({
  hadDrag: false,
  initX: 0,
  initY: 0,
  x: 0,
  y: 0,
  fixedSealStyle: {},
  sealItem: {},
  sealID: ''
});


/**
 * @function
 * @desc 【初始化】pdf初始化展示
 */
const PDFInit = () => {
  PDFUtilsRef.value = new Pdfh5(PDFHTMLRef.value, {
    pdfurl: props.pdfUrl,
    scale: 1.8
  });

  PDFUtilsRef.value.on("complete", (status, msg, time, ...rest) => {
    if (status === 'success') {
      const { totalNum } = PDFUtilsRef.value;
      pagination.pageNum = 1;
      pagination.total = totalNum;
      isLoading.value = false;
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
  Object.assign(dragInfo, {
    initX: event.offsetX,
    initY: event.offsetY,
    sealItem: { ...sealItem },
    sealID: ''
  });
}

/**
 * @function
 * @desc  【拖拽】【公章】【drop事件】
 *       drop触发，将公章内容
 */
const handleSealDropInPDF = (event: any) => {
  const imgMousedownListener = (e: any) => {
    const sealID = e.target.id;
    Object.assign(dragInfo, {
        initX: e.offsetX,
        initY: e.offsetY,
        sealID
    });
  }
  
  const cacheImgLocationItem = createImgForInsertPdf({
    dragInfo, event,
    pagination
  }, imgMousedownListener);

  /** 缓存记录 */
  sealLocationList.push(cacheImgLocationItem);
  




  // setTimeout(() => {
  //   const dragEleInCanvas = document.querySelector(`#fixedSealImg`)!;

  //   dragEleInCanvas && dragEleInCanvas.addEventListener('mousedown', (e: any) => {
  //     Object.assign(dragInfo, {
  //       initX: e.offsetX,
  //       initY: e.offsetY
  //     });
  //   })
  // }, 1000)
}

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
  handleSealDropInPDF(e);
}

const PDFClick = (e: any) => {
  console.log('e', e)
}

/**
 * @function
 * @desc 清空当前页的公章信息
 */
const clearCurPage = () => {
  clearSealImageByPageNum({
    sealLocationList,
    pageNum: pagination.pageNum
  }).then(() => {
    sealLocationList.filter(i => i.pdfPageNum === pagination.pageNum);
  });
}

/**
 * @function
 * @desc 清空所有公章位置信息
 */
const clearAll = () => {
  clearAllSealImage().then(() => {
    sealLocationList.length = 0;
  });
}

onMounted(() => {
  PDFInit();
})
</script>
<script lang="ts">
export default { name: 'PDFReview' };
</script>
<style>
@import 'pdfh5/css/pdfh5.css';
</style>
<style lang="scss" scoped>
@import url('./index.scss');
</style>