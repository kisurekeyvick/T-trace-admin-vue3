<template>
  <ContentWrap>
    <!-- <DevelopingResult /> -->
     <TableFormRender 
        :formJson="formJson"
        :value="value"
        :canRelease="true"
     />
  </ContentWrap>
</template>
<script lang="ts" setup>
// import DevelopingResult from '@/components/DevelopingResult/index.vue';
import TableFormRender from '@/components/TableFormRender/index.vue';

const formJson = JSON.stringify([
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
]);

const value = [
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
];
</script>
