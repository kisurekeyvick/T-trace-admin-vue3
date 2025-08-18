import { cloneDeep } from 'lodash-es';
import JJ021001 from './Template/TLJC_JJ-02-1-001/index.vue';
import JJ021005 from './Template/TLJC_JJ-02-1-005/index.vue';
import JJ024001 from './Template/TLJC_JJ-02-4-001/index.vue';

export const enum TemplateEnum {
    TLJCJJ021001 = 'TLJCJJ021001',
    TLJCJJ021005 = 'TLJCJJ021005',
    TLJCJJ024001 = 'TLJCJJ024001'
}

/**
 * 文件映射关系
 */
export const mapFileList: {
    [key: string]: {
        label: string
        key: TemplateEnum
        filePath: string,
        component: any
        [key: string]: any
    }
} = {
    [TemplateEnum.TLJCJJ021001]: {
        label: 'TLJC JJ-02-1-001地表水采样记录',
        key: TemplateEnum.TLJCJJ021001,
        filePath: 'DataManage/DataSampleTemplatePrefabricate/Template/TLJC_JJ-02-1-001/index.vue',
        component: JJ021001,
    },
    [TemplateEnum.TLJCJJ021005]: {
        label: 'TLJC JJ-02-1-005环境类饮用水采样记录',
        key: TemplateEnum.TLJCJJ021005,
        filePath: 'DataManage/DataSampleTemplatePrefabricate/Template/TLJC_JJ-02-1-005/index.vue',
        component: JJ021005,
    },
    [TemplateEnum.TLJCJJ024001]: {
        label: 'TLJC JJ-02-4-001污染物采样现场测试记录',
        key: TemplateEnum.TLJCJJ024001,
        filePath: 'DataManage/DataSampleTemplatePrefabricate/Template/TLJC_JJ-02-4-001/index.vue',
        component: JJ024001,
    },
}

/**
 * @function
 * @desc 将文件映射format为select选择器所需要的数据
 * @returns 
 */
export const getTemplateMapOptions = () => {
    return Object.keys(cloneDeep(mapFileList)).map(key => {
        const target = mapFileList[key];
        return {
            label: target.label,
            value: target.key
        }
    });
}

/**
 * @function
 * @desc 基于key获取模版文件
 * @param key 
 * @returns 
 */
export const getTempFilePathByKey = (key: TemplateEnum | string) => {
    const target = mapFileList[key];
    return target.filePath;
}

export interface IValue {
    /** 采样单汇总ID */
    samplingOrderId?: number
    /** 头部表单数据 */
    common: any,
    /** table表单数据 */
    items: any[]
}