<template>
  <div
    class="AMapSelect"
    :class="[canSearch ? 'search' : 'default']"
    :style="{
      width: width || '100vw',
      height: height || '100vh'
    }"
  >
    <div class="selector" v-if="canSearch">
      <el-form
        ref="formRef"
        :model="formData"
        :label-width="75"
        :inline="true"
      >
        <el-form-item label="查询方式:" prop="searchType">
          <el-select
            v-model="formData.searchType"
            @change="handleSearchTypeChange"
            :style="{ width: '150px' }"
          >
            <el-option
              v-for="item in queryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <template v-if="formData.searchType === 'area'">
          <el-form-item label="区域查询:" prop="location">
            <el-select
              v-model="formData.location"
              :prefix-icon="Search"
              filterable
              remote
              reserve-keyword
              placeholder="请输入关键字"
              :remote-method="handleSearchLocation"
              :loading="searchLoading"
              :style="{ width: '150px' }"
              @change="handleSelectLocationChange"
            >
              <el-option
                v-for="item in locationOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </template>
        <template v-else-if="formData.searchType === 'lngAndLat'">
          <el-form-item label="经度:" prop="lng">
            <el-input-number
              v-model="formData.lng"
              :min="0"
              :max="180"
              :style="{ width: '100px' }"
              controls-position="right"
            />
          </el-form-item>
          <el-form-item label="纬度:" prop="lat">
            <el-input-number
              v-model="formData.lat"
              :min="0"
              :max="90"
              :style="{ width: '100px' }"
              controls-position="right"
            />
          </el-form-item>
          <el-form-item>
            <el-button 
              type="primary"
              :disabled="!canSearchLngAndLat" 
              @click="handleQueryLngAndLat">
              <Icon class="mr-5px" icon="ep:search" />
              经纬度定位
            </el-button>
            <el-button @click="resetQuery('lngAndLat')">
              <Icon class="mr-5px" icon="ep:refresh" />
              重置经纬度
            </el-button>
          </el-form-item>
        </template>
      </el-form>
    </div>
   
    <div id="AMapControl"></div> 

    <div 
      class="map-tool" 
      v-if="canTool"
    >
      <div class="map-tool_item">
        <span class="latitude">经度：{{ curMousePosition?.lat || '-' }}</span>
        <el-divider direction="vertical" />
        <span class="longitude">纬度：{{ curMousePosition?.lat || '-' }}</span>
        
        <template v-if="curMarkInfo">
          <el-divider direction="vertical" />
          <span class="btn" @click="handleMapMarkContent">标记内容</span>
          <el-divider direction="vertical" />
          <span class="btn danger" :class="[curMarkInfo ? '' : 'disable']" @click="handleDeleteMapMark">删除</span>
        </template>
        <template v-else>
          <el-divider direction="vertical" />
          <span class="btn" :class="[curMousePosition ? '' : 'disable']" @click="handleAddMapMark">标记位置</span>
        </template>
      </div>
    </div>

    <template v-if="markContentDialogProps.show">
      <MarkContentDialog 
        :content="markContentDialogProps.content"
        @close="handleCloseMarkContentDialog"
        @complete="handleCompleteMarkContentDialog"
      />
    </template>
  </div>
</template>
<script lang="ts" setup>
import { ElMessage } from 'element-plus';
import {
  computed, reactive, ref, watchEffect, createVNode, onMounted, watch
} from 'vue';
import { Search } from '@element-plus/icons-vue'
import { cloneDeep, debounce } from 'lodash-es';
import type { FormInstance } from 'element-plus';
import MarkContentDialog from './MarkContentDialog/index.vue';
import { AMapService, defaultMapCenter, defaultZoom } from './utils';
import type { IPointLocation } from './config';

// 定义属性
const props = defineProps<{
  width: string
  height: string
  canSearch: boolean
  canTool: boolean
  data: Array<IPointLocation>
}>();

const aMapService = ref<AMapService | null>(null);

/** emit事件 */
const emit = defineEmits(['mapInit']);

/** 当前鼠标坐标信息 */
const curMousePosition = ref<{ lng: number; lat: number } | null>(null);
/** 当前选中的标记信息 */
const curMarkInfo = ref<{ 
  uuid: string;
  content: string
  [key: string]: any
} | null>(null);

/** 标注弹窗信息 */
const markContentDialogProps = ref<{
  show: boolean
  content: string
}>({
  show: false,
  content: '',
});

/** 查询加载 */
const searchLoading = ref<boolean>(false);

/** 表单变量 */
const formRef = ref<FormInstance>();
const formData = ref<{
  searchType: string
  location: any
  lng: number | undefined
  lat: number | undefined
}>({ 
  searchType: 'area',
  location: undefined,
  lng: undefined,
  lat: undefined
});
const locationOptions = ref<Array<{
  label: string
  value: string
  location: { lat: number; lng: number }
  [key: string]: any
}>>([]);
const queryOptions = ref<Array<{ label: string; value: string }>>([
  { label: '区域定位', value: 'area' },
  { label: '经纬度定位', value: 'lngAndLat' },
]);

/**
 * @function
 * @desc 重置查询
 */
const resetQuery = (resetType: 'area' | 'lngAndLat') => {
  if (resetType === 'lngAndLat') {
    Object.assign(formData.value, {
      lng: undefined,
      lat: undefined
    });

    const [ lng, lat ] = defaultMapCenter;
    aMapService!.value!.locationByCoordinates({ lng, lat }, defaultZoom);
  }
}

/**
 * @function
 * @desc 获取地图mark坐标数据
 */
const getMapPointLocation = () => {
  const list = aMapService!.value!.getMarkerInfo();
  console.log('获取坐标信息数据', list);
  return list;
}

/**
 * @function
 * @desc 查询地理位置
 */
const handleSearchLocation = debounce(async (keywords: string) => {
  searchLoading.value = true;
  aMapService.value?.searchLocation(keywords).then(res => {
    console.log('res.tips', res.tips)
    const list = res.tips.filter(item => item.location).map(item => {
      const { location } = item;
      return {
        label: item.name,
        value: item.id,
        location: {
          lat: location['lat'],
          lng: location['lng']
        },
        info: location
      }
    });
    console.log('list', list);
    locationOptions.value = list;
  }).finally(() => {
    searchLoading.value = false;
  });
}, 200);

/**
 * @function
 * @desc 查询类型发生变化
 */
const handleSearchTypeChange = () => {
  Object.assign(formData.value, {
    location: undefined,
    lng: undefined,
    lat: undefined,
  });
}

/**
 * @function
 * @desc 地理位置发生变化
 */
const handleSelectLocationChange = (value: string) => {
  const target = locationOptions.value.find(item => item.value === value);
  const { lng, lat } = target!.location;

  /** 当前鼠标坐标信息 */
  curMousePosition.value = {
    lng, lat
  };

  aMapService!.value!.locationByCoordinates({ lng, lat });
}

/**
 * @desc 计算是否能够查询经纬度
 */
const canSearchLngAndLat = computed(() => {
  const { lng, lat } = formData.value;
  if (lat !== undefined && lng !== undefined) {
    return true;
  }

  return false;
})

/**
 * @function
 * @desc 经纬度查询
 */
const handleQueryLngAndLat = () => {
  const { lng, lat } = formData.value;
  curMousePosition.value = { lng: lng!, lat: lat! };
  aMapService!.value!.locationByCoordinates({ lng: lng!, lat: lat! });
}

/**
 * @function
 * @desc 地图标记
 */
const handleAddMapMark = () => {
  if (!curMousePosition.value) {
    return;
  }

  const { lng, lat } = curMousePosition.value!;
  aMapService.value?.addMarker({ 
    location: [lng, lat]
  }, (res) => {
    const { uuid, content } = res;
    curMarkInfo.value = {
      uuid, position: [lng, lat],
      content
    };
  });
}

/**
 * @function
 * @desc 删除地图mark标记
 */
const handleDeleteMapMark = () => {
  if (curMarkInfo.value) {
    aMapService.value?.clearMarker({
      uuid: curMarkInfo.value.uuid
    });

    curMarkInfo.value = null;
  }
}

/**
 * @function
 * @desc 编辑mark标注内容
 */
const handleMapMarkContent = () => {
  const { content } = curMarkInfo.value!;
  markContentDialogProps.value = {
    show: true, content: content || ''
  };
}

/**
 * @function
 * @desc 【关闭】mark标注内容
 */
const handleCloseMarkContentDialog = () => {
  markContentDialogProps.value.show = false;
}

/**
 * @function
 * @desc 【完成】mark标注内容
 */
const handleCompleteMarkContentDialog = (formData: {
  label: string
  content: string
}) => {
  handleCloseMarkContentDialog();

  aMapService.value?.updateContent({
    uuid: curMarkInfo!.value!.uuid,
    label: formData.label,
    content: formData.content
  }, () => {

  });
}

/**
 * @function
 * @desc 地图点击
 */
const listenMapClick = (event) => {
  const { lnglat } = event;
  const { lat, lng } = lnglat;
  curMousePosition.value = {
    lng, lat
  };

  /** 地图点击(不点击标记)，则直接清除标记信息 */
  curMarkInfo.value = null;
}

/**
 * @function
 * @desc 点击到了某个mark
 */
const listenMarkClick = (event) => {
  const { uuid, position, content } = event;
  curMarkInfo.value = { uuid, position: cloneDeep(position), content };
  const [ lng, lat ] = position;
  curMousePosition.value = { lng, lat };
}

/**
 * @function
 * @desc 监听地图初始化完成
 */
const listenMapInitComplete = () => {
  emit('mapInit');
}

/**
 * @function
 * @desc 设置地图中心位置
 */
const locationAMapCenter = (position: IPointLocation['location'], zoom?: number) => {
  const { lng, lat } = position;
  Object.assign(formData.value, {
    searchType: 'lngAndLat',
    location: [lng, lat],
    lng,
    lat
  });
  aMapService!.value!.locationByCoordinates({ lng: lng!, lat: lat! }, zoom);
}

/**
 * @function
 * @desc 设置地图标记
 */
const setMapMarkerList = ({
  positionList, center, zoom
}: {
  positionList: IPointLocation[], center: IPointLocation['location'],
  zoom?: number
}) => {
  locationAMapCenter(center, zoom);
  aMapService!.value!.insertMarkerList(positionList);
}

defineExpose({
  'locationAMapCenter': locationAMapCenter,
  'getMapPointLocation': getMapPointLocation,
  'setMapMarkerList': setMapMarkerList
});

onMounted(() => {
  aMapService.value = new AMapService({
    mapId: 'AMapControl',
    listener: {
      onClick: listenMapClick,
      onMarkClick: listenMarkClick,
      onMapInit: listenMapInitComplete
    }
  });
})
</script>
<script lang="ts">
export default { name: 'AMapSelect' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>