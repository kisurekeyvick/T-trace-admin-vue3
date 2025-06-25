<template>
  <div class="PDFReview">
    <div class="tools">
      <div class="tools-pagination">
        <span class="tools-title">跳转至：</span>
        <el-input-number 
          class="skipInput"
          v-model="pagination.pageNum"
          :style="{width: '100px'}"
          :min="1"
          :max="pagination.total"
          controls-position="right"
          @change="pdfPageChange"
        />
      </div>
    </div>

    <div class="pdfoperation" :class="[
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
        <div id="PDFReviewCanvas" class="PDFReviewCanvas" ref="PDFDivRef"></div>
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
    </div>
  </div>
</template>
<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { debounce } from 'min-dash';

const Pdfh5 = window.Pdfh5 as any;

// 定义属性
const props = defineProps({
  pdfUrl: propTypes.string.def('').isRequired,
  maxZoom: propTypes.number.def(5),
  seal: propTypes.string.def(''),
  sealStyle: propTypes.object.def({})
});

const PDFDivRef = ref<any>(null);
const pdfRef = ref<any>(null);

/** 分页 */
const pagination = reactive<{
  pageNum: number
  total: number
}>({
  pageNum: 1,
  total: 1,
});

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
const dragInfo = reactive<{
  hadDrag: boolean,
  initX: number
  initY: number
  xOffset: number
  yOffset: number
  x: number
  y: number,
  fixedSealStyle: any
}>({
  hadDrag: false,
  initX: 0,
  initY: 0,
  xOffset: 0,
  yOffset: 0,
  x: 0,
  y: 0,
  fixedSealStyle: {}
});


/**
 * @function
 * @desc 初始化
 */
const pdfInit = () => {
  pdfRef.value = new Pdfh5(PDFDivRef.value, {
    pdfurl: props.pdfUrl,
    scale: 1.8,
  });

  pdfRef.value.on("complete", (status, msg, time, ...rest) => {
    if (status === 'success') {
      const { totalNum } = pdfRef.value;
      pagination.pageNum = 1;
      pagination.total = totalNum;
    }
  });

  pdfRef.value.on('scroll', (scrollTop: number, currentNum: number) => {
    pagination.pageNum = currentNum;
  });
}

/**
 * @function
 * @desc pdf页面发生变化
 */
const pdfPageChange = () => {
  nextTick(() => {
    pdfRef.value.goto(pagination.pageNum);
  });
}

const insertSealEle = (event: any) => {
  const { offsetX, offsetY } = event;
  const x = offsetX + dragInfo.initX + 20;
  const y = offsetY - dragInfo.initY + 20;

  Object.assign(dragInfo, {
    x, y,
    hadDrag: true,
    fixedSealStyle: {
      left: x + 'px',
      top: y + 'px'
    }
  });

  setTimeout(() => {
    const dragEleInCanvas = document.querySelector(`#fixedSealImg`)!;

    dragEleInCanvas && dragEleInCanvas.addEventListener('mousedown', (e: any) => {
      Object.assign(dragInfo, {
        initX: e.offsetX,
        initY: e.offsetY
      });
    })
  }, 1000)
}

const listenDrag = () => {
  if (!props.seal) {
    return;
  }

  const dropEle = document.querySelector(`#PDFReviewCanvas`)!;
  const dragEle = document.querySelector(`#sealImg`)!;
  

  dragEle.addEventListener('mousedown', (e: any) => {
    Object.assign(dragInfo, {
      initX: e.offsetX,
      initY: e.offsetY
    });
  })

 

  dropEle.addEventListener('dragover', (e: any) => {
    /** 阻止默认行为以允许放置 */
    e.preventDefault();
  });

  // 放置操作完成时触发的事件，处理放置逻辑
  dropEle.addEventListener('drop', (e: any) => {
    e.preventDefault(); // 阻止默认行为以允许放置
    insertSealEle(e);
  });
}

onMounted(() => {
  pdfInit();
  listenDrag();
})

onUnmounted(() => {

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