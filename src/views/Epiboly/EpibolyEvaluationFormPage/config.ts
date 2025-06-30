export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增验收评价';
  } else if (action === 'edit') {
    return '编辑验收评价';
  } else {
    return '查看验收评价';
  }
}

export const enum formUpdateEnum {
  /** bpmn表单提交之后，回调详情重新渲染 */
  bpmnFormSubmitUpdate = 'bpmnFormSubmitUpdate',
  /** bpmn表单刷新，初次渲染回调详情重新渲染 */
  bpmnFormMountedUpdate = 'bpmnFormMountedUpdate',
  formDetailUpdate = 'formDetailUpdate',
  bpmnProcessFinish = 'bpmnProcessFinish'
}

