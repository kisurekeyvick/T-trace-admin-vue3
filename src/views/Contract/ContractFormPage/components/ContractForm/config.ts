export interface IFormData {
  name: string
  projectCategory: string
  time: any,
  remark: string
  [key: string]: any
}

export const getInitFormData = () => {
  return {
    name: '',
    projectCategory: '',
    time: undefined,
    remark: ''
  }
}
