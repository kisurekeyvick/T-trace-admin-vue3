<template>
  <ContentWrap>
    <!-- <DevelopingResult /> -->
     <TableFormRender 
        :componentPath="'DataManage/DataSampleTemplatePrefabricate/TLJC_JJ-02-1-001/index.vue'"
        :formJson="formJson"
        :formData="formData"
        :canRelease="true"
        ref="TableFormRenderRef"
     />

     <el-button @click="handleGetData">获取数据</el-button>
  </ContentWrap>
</template>
<script lang="ts" setup>
// import DevelopingResult from '@/components/DevelopingResult/index.vue';
import TableFormRender from '@/components/TableFormRender/index.vue';
import { cloneDeep } from 'lodash-es';

const TableFormRenderRef = ref();

const mockData = {
  templateCode: 'SAMPLE_SHEET_STANDARD',
  meta: {
    commonFields: [
      { "label": "检测性质", "prop": "testType", "type": "text" },
      { "label": "被测单位", "prop": "measuredUnit", "type": "input" },
      { "label": "周期", "prop": "cycle", "type": "number" },
      { "label": "主要声源", "prop": "NightsoundSource", "type": "select",
        formControlConfig: {
          class: '!w-120px',
          options: [
            { label: '设备噪声', value: '1' },
            { label: '交通噪声', value: '2' },
          ]
        },
      },
      { "label": "测试时间", "prop": "NighttestTime", "type": "time-picker", minWidth: '180',
        formControlConfig: {
          class: '!w-150px'
        }
      },
    ],
    itemFields: [
      { "label": "样品编号", "prop": "sampleCode", "type": "text" },
      { "label": "测点编号", "prop": "measurePointCode", "type": "input" },
      { "label": "测点位置", "prop": "measurePoint", "type": "text" },
      {
        "label": "昼间 Leq dB(A)", "prop": 'Daytime', "type": "text",
        children: [
          { "label": "测试时间", "prop": "DaytimetestTime", "type": "time-picker", minWidth: '180', 
            formControlConfig: {
              class: '!w-150px'
            }
          },
          { "label": "主要声源", "prop": "DaytimesoundSource", "type": "select",
            formControlConfig: {
              class: '!w-120px',
              options: [
                { label: '设备噪声', value: '1' },
                { label: '交通噪声', value: '2' },
              ]
            },  
          },
          { "label": "测量值（Leq）", "prop": "Daytimemeasured", "type": "input" },
          { "label": "背景值（Leq）", "prop": "Daytimebackground", "type": "input" },
          { "label": "结果", "prop": "Nightresult", "type": "input" },
        ]
      },
      {
        "label": "夜间 Leq dB(A)", "props": "Night", "type": "text",
        children: [
          { "label": "测试时间", "prop": "NighttestTime", "type": "time-picker", minWidth: '180',
            formControlConfig: {
              class: '!w-150px'
            }
          },
          { "label": "主要声源", "prop": "NightsoundSource", "type": "select",
            formControlConfig: {
              class: '!w-120px',
              options: [
                { label: '设备噪声', value: '1' },
                { label: '交通噪声', value: '2' },
              ]
            },
          },
          { "label": "测量值（Leq）", "prop": "Nightmeasured", "type": "input" },
          { "label": "背景值（Leq）", "prop": "Nightbackground", "type": "input" },
          { "label": "结果", "prop": "Nightresult", "type": "input" },
        ]
      },
    ]
  },
  data: {
    common: {
      "testType": '检测心智',
      "measuredUnit": '某某单位',
      "cycle": '1',
      "NightsoundSource": '1',
      "NighttestTime": ''
    },
    items: [
      {
        "sampleCode": 'ZS2508254076',
        'measurePointCode': '',
        'measurePoint': '北厂界东面边界外1米',

        DaytimetestTime: '',
        DaytimesoundSource: '2', 
        Daytimemeasured: '', 
        Daytimebackground: '', 
        Daytimeresult: '昼间结果',

        NighttestTime: '', 
        NightsoundSource: '1', 
        Nightmeasured: '', 
        Nightbackground: '', 
        Nightresult: '夜间结果'
      },
      {
        "sampleCode": 'ZS2508254076',
        'measurePointCode': '',
        'measurePoint': '北厂界东面边界外1米',

        DaytimetestTime: '',
        DaytimesoundSource: '1', 
        Daytimemeasured: '', 
        Daytimebackground: '', 
        Daytimeresult: '昼间结果',

        NighttestTime: '', 
        NightsoundSource: '2', 
        Nightmeasured: '', 
        Nightbackground: '', 
        Nightresult: '夜间结果'
      },
    ]
  }
};

const formJson = JSON.stringify(mockData);
const formData = cloneDeep(mockData.data);

const handleGetData = async () => {
  const formData = await TableFormRenderRef.value.onGetFormData();
  console.log('获取表单数据：', formData);
}
</script>
