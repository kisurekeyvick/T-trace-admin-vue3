export const buildTitle = (action: string) => {
  if (action === 'add') {
    return '新增分包和检测方法征求意见表';
  } else if (action === 'edit') {
    return '编辑分包和检测方法征求意见表';
  } else {
    return '查看分包和检测方法征求意见表';
  }
}