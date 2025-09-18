export const buildTitle = (action: string) => {
    if (action === 'add') {
      return '新增付款登记申请';
    } else if (action === 'edit') {
      return '编辑付款登记申请';
    }
  
    return '';
  }
  