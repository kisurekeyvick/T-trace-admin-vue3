import * as TaskApi from '@/api/bpm/task';
import { BpmnContractDraftingStepEnum } from '@/views/MyRootBpmnConfig/BpmnProcessConfig';
import { downloadFileByPromise } from '@/utils/common';
import { ElMessage } from 'element-plus';
export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @desc 获取项目类别
 * @returns 
 */
export const projectTypeList = {
  '0': '政府委托',
  '1': '企业委托',
  '2': '自送样'
};
export const getProjectTypeOptions = () => {
  return [
    { label: '政府委托', value: 0 },
    { label: '企业委托', value: 1 },
    { label: '自送样', value: 2 },
  ]
}

/**
 * @function
 * @desc 获取合同状态
 * @returns 
 */
export const contractStatusList = {
  '0': { label: '草稿', tagType: 'info', },
  '10': { label: '审核中', tagType: 'info', },
  '20': { label: '审核退回', tagType: 'danger', },
  '25': { label: '审核通过', tagType: 'success', },
  '30': { label: '待执行', tagType: 'primary', },
  '40': { label: '执行中(待开票)', tagType: 'warning', },
  '50': { label: '执行中(待收款)', tagType: 'warning', },
  '60': { label: '已结束', tagType: 'success', },
}

export const getContractStatusOptions = () => {
  return [
    { label: '草稿', value: 0 },
    { label: '审核中', value: 10 },
    { label: '审核退回', value: 20 },
    { label: '审核通过', value: 25 },
    { label: '待执行', value: 30 },
    { label: '执行中(待开票)', value: 40 },
    { label: '执行中(待收款)', value: 50 },
    { label: '已结束', value: 60 },
  ]
}

export const contractTypeList = {
  '0': { label: '默认', tagType: 'primary', },
  '1': { label: '历史存量导入', tagType: 'warning', },
}

export const getContractTypeOptions = () => {
  return [
    { label: '默认', value: 0 },
    { label: '历史存量导入', value: 1 },
  ]
}

/**
 * @function
 * @desc 是否能够下载合同
 */
export const canShowDownlaod = (record: any) => {
  const { status, stockType } = record;
  return Number(stockType) === 0;
}

/**
 * @function
 * @desc 是否能够下载pdf
 * @param record 
 * @returns 
 */
export const canShowPDFDownlaod  = (record: any) => {
  const { status, stockType } = record;
  return Number(stockType) === 0 && (!([0, 10, 20].includes(Number(status))));
}

/**
 * @function
 * @desc 是否能够下载合同
 */
export const canShowDownlaodProcerssFile = (record: any) => {
  const { processInstanceId } = record;
  // if (!fileUrl) {
  //   return false;
  // }
  // const numStatus = Number(status);
  // const bool = !([0, 10, 20, 25].includes(numStatus))
  return processInstanceId ? true : false;
}

/**
 * @function
 * @desc 是否能够上传合同
 *        草稿、审核退回  允合同上传
 */
export const canShowUpload = (record: any) => {
  const { status } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus);
}

/**
 * @function
 * @desc 是否能够查看
 */
export const canShowView = (record: any) => {
  const { stockType } = record;
  return Number(stockType) === 0;
}

/**
 * @function
 * @desc 是否能够删除合同
 *        草稿、审核退回  允合同删除
 */
export const canShowDelete = (record: any) => {
  const { status } = record;
  const numStatus = Number(status);
  return [0].includes(numStatus);
}

/**
 * @function
 * @desc 是否能够编辑合同
 *        草稿、审核退回  允合同编辑
 */
export const canShowEdit = (record: any) => {
  const { status, stockType } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus) && Number(stockType) === 0;
}

/**
 * @function
 * @desc 是否能够发起审核
 * @param record 
 *        草稿、审核退回  允许同发起审核
 */
export const canShowLaunchAudit = (record: any) => {
  const { status, stockType } = record;
  const numStatus = Number(status);
  return [0, 20].includes(numStatus) && Number(stockType) === 0;
}

/**
 * @function
 * @desc 是否能够重新变更
 * @param record 
 *        只有审核通过之后，才能进行变更
 */
export const canReChange = (record: any) => {
  const { status, stockType } = record;
  const numStatus = Number(status);
  // return Number(stockType) === 0
  return (![0, 10, 20].includes(numStatus)) && Number(stockType) === 0;
} 

/**
 * @function
 * @desc 下载文件
 * @param processInstanceId 
 */
export const downloadProcessFile = async (processInstanceId: string) => {
  if (!processInstanceId) {
    return Promise.reject('未经过审核流程，没有可供下载的文件');
  }

  const messageInstance = ElMessage({
    message: h('p', { style: 'line-height: 1; font-size: 14px' }, [
      h('span', null, '文件正在下载中......'),
    ]),
    duration: 0
  });

  const tasks = await TaskApi.getTaskListByProcessInstanceId(processInstanceId);
  const taskDefinitionKeyList = [BpmnContractDraftingStepEnum.StampContract];
  const fileFieldsNameList = ['sealedFile'];

  try {
   const formVariablesList = (tasks as any[]).filter(i => taskDefinitionKeyList.includes(i.taskDefinitionKey)).map(i => i.formVariables).filter(i => i);
   const fileList: string[] = [];
   formVariablesList.forEach(i => {
    Object.keys(i).forEach(key => {
      if (fileFieldsNameList.includes(key)) {
        const file = i[key];
        if (typeof file === 'string') {
          fileList.push(file);
        } else if (Array.isArray(file)) {
          fileList.push(...file);
        }
      }
    });
   });
   
   /** TODO：调用api获取映射文件的名字 */
   const mapFileList = [...fileList];

   const resFileList = mapFileList.map(i => {
    return {
      name: '文件.pdf',
      url: i
    }
   });

   const fileResList = resFileList.map((item) => {
    const { url, name } = item;
    return downloadFileByPromise(url, name);
   });

   Promise.all(fileResList).catch((err) => {
    ElMessage({
      message: err,
      type: 'error'
    });
   }).finally(() => {
    messageInstance.close();
   });
  } catch (error) {
    messageInstance.close();
  }
}

export const getFixdOperationWidth = (list: any[]) => {
  const exitDraft = list.some(i => {
    const numStatus = Number(i.status);
    return [0, 20].includes(numStatus) && Number(i.stockType) === 0;
  });
  
  if (exitDraft) {
    /** 存在草稿 */
    return 280;
  } else {
    return 230;
  }
} 