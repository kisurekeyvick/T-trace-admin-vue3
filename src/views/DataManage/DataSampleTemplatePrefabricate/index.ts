import { cloneDeep } from 'lodash-es';
import JJ021001 from './TLJC_JJ-02-1-001/index.vue';

export const enum TemplateEnum {
    TLJCJJ021001 = 'TLJCJJ021001',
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
        filePath: 'DataManage/DataSampleTemplatePrefabricate/TLJC_JJ-02-1-001/index.vue',
        component: JJ021001,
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
