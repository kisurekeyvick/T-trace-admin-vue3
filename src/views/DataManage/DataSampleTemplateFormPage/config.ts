export type IOptions = Array<{ label: string; value: any }>

export const buildTitle = (action: string) => {
    if (action === 'add') {
      return '新增采样模版';
    } else if (action === 'edit') {
      return '编辑采样模版';
    } else {
      return '查看采样模版';
    }
}

export interface IFormData {
  name: string
  sampleTypeId: string | undefined
  global: boolean
  remark: string
  filePath: string
  componentPath: string
}

/**
 * @function
 * @desc 初始化表单数据
 * @returns 
 */
export const getInitFormData = () => {
  return {
    name: '',
    sampleTypeId: undefined,
    global: false,
    remark: '',
    filePath: '',
    componentPath: ''
  }
}

/**
 * @function
 * @desc 获取表单的规则校验
 * @returns 
 */
export const getFormRule = () => {
  return  {
    name: [{  required: true, message: '请输入模版名称', trigger: 'blur' }],
    sampleTypeId: [{  required: true, message: '请选择模版类型', trigger: 'blur' }],
  }
}
