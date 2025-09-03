import { cloneDeep } from "lodash-es";

export const enum FormControlEnum {
    /** 纯文本 */
    'text' = 'text',
    /** 文本输入 */
    'input' = 'input',
    /** 数字输入 */
    'number' = 'number',
    /** 下拉选择 */
    'select' = 'select',
    /** 单选 */
    'radio' = 'radio',
    /** tree选择器 */
    'treeSelect' = 'tree-select',
    /** 开关 */
    'switch' = 'switch',
    /** 时间选择 datepicker */
    'datePicker' = 'date-picker',
    /** 时间选择 具体时间选择 */
    'timePicker' = 'time-picker'
}

export interface IBaseForm {
    /** 字段的中文名称 */
    label: string
    /** 字段的属性值 */
    prop: string
    /** 控件类型 */
    type: FormControlEnum
    /** 控件配置 */
    formControlConfig: {
        /** 控件样式 */
        class?: string,
        /** 控件选项(下拉框、radio单选、checkbox单/多选) */
        options?: Array<{ label: string; value: string | number }>
        /** 控件类型(日期控件格式、输入框控件格式) */
        type: 'year' | 'years' |'month' | 'months' | 'date' | 'dates' | 'datetime' | 'week' | 'datetimerange' | 'daterange' | 'monthrange' | 'yearrange'
    },
}

export interface IFormColumn extends IBaseForm {
    uuid: string
    children?: IFormColumn[]
    minWidth?: string
    header: {
        sameValueBtn: boolean
    }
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
export const parseTableFromJson = (jsonStr: string) => {
    if (!jsonStr) {
        return []
    }

    const data = JSON.parse(jsonStr);
    const { itemFields } = data.meta
    return itemFields;
}

/**
 * @function
 * @desc 解析传统表单
 * @param jsonStr 
 * @returns 
 */
export const parseBaseFormJson = (jsonStr: string, value: any) => {
    const data = JSON.parse(jsonStr);
    const { commonFields } = data.meta;
    const nextFormData = {};
    const nextFormConfigList = cloneDeep(commonFields);
    (commonFields || []).forEach((item: any) => {
        const { prop } = item;
        Object.assign(nextFormData, {
            [prop]: value[prop] || undefined
        });
    });
    return {
        nextFormData, nextFormConfigList
    };
}