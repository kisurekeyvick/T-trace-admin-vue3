import { urlPicToBase64 } from '@/utils/common';
import dayjs from 'dayjs';

export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增分包申请';
  } else if (action === 'edit') {
    return '编辑分包申请';
  } else {
    return '查看分包申请';
  }
}

export const getBpmnFormData = async ({
  todoTask, formData, id, loginUserInfo
}: {
  formData: any
  todoTask: any
  id: string,
  loginUserInfo: any
}) => {
  const { taskDefinitionKey } = todoTask;
  const { nickname, signaturePicture } = loginUserInfo;
  const finalSignaturePicture = await urlPicToBase64(signaturePicture);

  let payload: any = {}
  let useApiName = '';
  if (taskDefinitionKey === '审核阶段') {
    /** 审核阶段 */
    payload = {
      id,
      reviewer: nickname,
      reviewerBase64: finalSignaturePicture,
      reviewTime: dayjs().format('YYYY-MM-DD HH:mm'),
      comment: formData['comment']
    };

    useApiName = 'updateEpibolyApprove';
  } else if (taskDefinitionKey === '批准阶段') {
    /** 批准阶段 */
    payload = {
      id,
      approver: nickname,
      approverBase64: finalSignaturePicture,
      approveTime: dayjs().format('YYYY-MM-DD HH:mm')
    };

    useApiName = 'updateEpibolyReview';
  }
  

  return {
    payload,
    useApiName
  };
}

export const enum formUpdateEnum {
  /** bpmn表单提交之后，回调详情重新渲染 */
  bpmnFormSubmitUpdate = 'bpmnFormSubmitUpdate',
  /** bpmn表单刷新，初次渲染回调详情重新渲染 */
  bpmnFormMountedUpdate = 'bpmnFormMountedUpdate',
  formDetailUpdate = 'formDetailUpdate',
  bpmnProcessFinish = 'bpmnProcessFinish'
}
