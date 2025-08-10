export const enum FormControlEnum {
    'text' = 'text',
    'input' = 'input',
    'number' = 'number',
    'select' = 'select',
    'radio' = 'radio',
    'treeSelect' = 'tree-select',
    'switch' = 'switch',
    'datePicker' = 'date-picker',
    'timePicker' = 'time-picker'
}

export interface IFormColumn {
    uuid: string
    /** 字段的中文名称 */
    label: string
    /** 字段的属性值 */
    prop: string
    /** 控件类型 */
    type: FormControlEnum
    /** 控件配置 */
    formControlConfig: {
        class?: string,
        options?: Array<{ label: string; value: string | number }>
        type: 'year' | 'years' |'month' | 'months' | 'date' | 'dates' | 'datetime' | 'week' | 'datetimerange' | 'daterange' | 'monthrange' | 'yearrange'
    },
    children?: IFormColumn[]
    minWidth?: string
}

/**
 * @function
 * @desc format table表单数据
 */
export const formatTableFormData = () => {

}

/**
 * @function
 * @desc 解析表单json
 */
export const parseFromJson = () => {

}