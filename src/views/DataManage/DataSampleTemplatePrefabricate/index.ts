import type { ITemplateDataItem } from '@/views/Sample/SampleOrderSummaryFormPage/config';
import { cloneDeep } from 'lodash-es';
/** ====================================================== */
import JJ021001 from './Template/TLJC_JJ-02-1-001/index.vue';
import JJ021002 from './Template/TLJC_JJ-02-1-002/index.vue';
import JJ021003 from './Template/TLJC_JJ-02-1-003/index.vue';
import JJ021004 from './Template/TLJC_JJ-02-1-004/index.vue';
import JJ021005 from './Template/TLJC_JJ-02-1-005/index.vue';
import JJ021006 from './Template/TLJC_JJ-02-1-006/index.vue';
import JJ021007 from './Template/TLJC_JJ-02-1-007/index.vue';
/** ====================================================== */
import JJ022001 from './Template/TLJC_JJ-02-2-001/index.vue';
import JJ022002 from './Template/TLJC_JJ-02-2-002/index.vue';
import JJ022003 from './Template/TLJC_JJ-02-2-003/index.vue';
import JJ023001 from './Template/TLJC_JJ-02-3-001/index.vue';
import JJ023002 from './Template/TLJC_JJ-02-3-002/index.vue';
/** ====================================================== */
import JJ024001 from './Template/TLJC_JJ-02-4-001/index.vue';
import JJ024002 from './Template/TLJC_JJ-02-4-002/index.vue';
import JJ024003 from './Template/TLJC_JJ-02-4-003/index.vue';
import JJ024004 from './Template/TLJC_JJ-02-4-004/index.vue';
import JJ024005 from './Template/TLJC_JJ-02-4-005/index.vue';
/** ====================================================== */
import JJ025001 from './Template/TLJC_JJ-02-5-001/index.vue';
import JJ025002 from './Template/TLJC_JJ-02-5-002/index.vue';
import JJ025003 from './Template/TLJC_JJ-02-5-003/index.vue';
import JJ025004 from './Template/TLJC_JJ-02-5-004/index.vue';
import JJ025005 from './Template/TLJC_JJ-02-5-005/index.vue';
import JJ025006 from './Template/TLJC_JJ-02-5-006/index.vue';
import JJ025007 from './Template/TLJC_JJ-02-5-007/index.vue';
import JJ025008 from './Template/TLJC_JJ-02-5-008/index.vue';
/** ====================================================== */
import JJ026001 from './Template/TLJC_JJ-02-6-001/index.vue';
import JJ026002 from './Template/TLJC_JJ-02-6-002/index.vue';
import JJ026003 from './Template/TLJC_JJ-02-6-003/index.vue';
import JJ026004 from './Template/TLJC_JJ-02-6-004/index.vue';
import JJ026005 from './Template/TLJC_JJ-02-6-005/index.vue';
import JJ026006 from './Template/TLJC_JJ-02-6-006/index.vue';
import JJ026007 from './Template/TLJC_JJ-02-6-007/index.vue';
/** ====================================================== */
import JJ027001 from './Template/TLJC_JJ-02-7-001/index.vue';
import JJ027002 from './Template/TLJC_JJ-02-7-002/index.vue';
import JJ027003 from './Template/TLJC_JJ-02-7-003/index.vue';
import JJ027004 from './Template/TLJC_JJ-02-7-004/index.vue';
import JJ027005 from './Template/TLJC_JJ-02-7-005/index.vue';
import JJ027006 from './Template/TLJC_JJ-02-7-006/index.vue';
/** ====================================================== */
import JJ028001 from './Template/TLJC_JJ-02-8-001/index.vue';
import JJ028002 from './Template/TLJC_JJ-02-8-002/index.vue';
import JJ028003 from './Template/TLJC_JJ-02-8-003/index.vue';
import JJ028004 from './Template/TLJC_JJ-02-8-004/index.vue';
import JJ028005 from './Template/TLJC_JJ-02-8-005/index.vue';
/** ====================================================== */
import JJ029001 from './Template/TLJC_JJ-02-9-001/index.vue';
import JJ029002 from './Template/TLJC_JJ-02-9-002/index.vue';
/** ====================================================== */
import JJ0210001 from './Template/TLJC_JJ-02-10-001/index.vue';
/** ====================================================== */
import JJ0211001 from './Template/TLJC_JJ-02-11-001/index.vue';
import JJ0211002 from './Template/TLJC_JJ-02-11-002/index.vue';

export const enum TemplateEnum {
    /** ======================= */
    TLJCJJ021001 = 'TLJCJJ021001',
    TLJCJJ021002 = 'TLJCJJ021002',
    TLJCJJ021003 = 'TLJCJJ021003',
    TLJCJJ021004 = 'TLJCJJ021004',
    TLJCJJ021005 = 'TLJCJJ021005',
    TLJCJJ021006 = 'TLJCJJ021006',
    TLJCJJ021007 = 'TLJCJJ021007',
    /** ======================= */
    TLJCJJ022001 = 'TLJCJJ022001',
    TLJCJJ022002 = 'TLJCJJ022002',
    TLJCJJ022003 = 'TLJCJJ022003',
    TLJCJJ023001 = 'TLJCJJ023001',
    TLJCJJ023002 = 'TLJCJJ023002',
    /** ======================= */
    TLJCJJ024001 = 'TLJCJJ024001',
    TLJCJJ024002 = 'TLJCJJ024002',
    TLJCJJ024003 = 'TLJCJJ024003',
    TLJCJJ024004 = 'TLJCJJ024004',
    TLJCJJ024005 = 'TLJCJJ024005',
    /** ======================= */
    TLJCJJ025001 = 'TLJCJJ025001',
    TLJCJJ025002 = 'TLJCJJ025002',
    TLJCJJ025003 = 'TLJCJJ025003',
    TLJCJJ025004 = 'TLJCJJ025004',
    TLJCJJ025005 = 'TLJCJJ025005',
    TLJCJJ025006 = 'TLJCJJ025006',
    TLJCJJ025007 = 'TLJCJJ025007',
    TLJCJJ025008 = 'TLJCJJ025008',
    /** ======================= */
    TLJCJJ026001 = 'TLJCJJ026001',
    TLJCJJ026002 = 'TLJCJJ026002',
    TLJCJJ026003 = 'TLJCJJ026003',
    TLJCJJ026004 = 'TLJCJJ026004',
    TLJCJJ026005 = 'TLJCJJ026005',
    TLJCJJ026006 = 'TLJCJJ026006',
    TLJCJJ026007 = 'TLJCJJ026007',
    /** ======================= */
    TLJCJJ027001 = 'TLJCJJ027001',
    TLJCJJ027002 = 'TLJCJJ027002',
    TLJCJJ027003 = 'TLJCJJ027003',
    TLJCJJ027004 = 'TLJCJJ027004',
    TLJCJJ027005 = 'TLJCJJ027005',
    TLJCJJ027006 = 'TLJCJJ027006',
    /** ======================= */
    TLJCJJ028001 = 'TLJCJJ028001',
    TLJCJJ028002 = 'TLJCJJ028002',
    TLJCJJ028003 = 'TLJCJJ028003',
    TLJCJJ028004 = 'TLJCJJ028004',
    TLJCJJ028005 = 'TLJCJJ028005',
    /** ======================= */
    TLJCJJ029001 = 'TLJCJJ029001',
    TLJCJJ029002 = 'TLJCJJ029002',
    /** ======================= */
    TLJCJJ0210001 = 'TLJCJJ0210001',
    /** ======================= */
    TLJCJJ0211001 = 'TLJCJJ0211001',
    TLJCJJ0211002 = 'TLJCJJ0211002',
}

const filePreifx = 'DataManage/DataSampleTemplatePrefabricate/Template';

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
    /** ======================= */
    [TemplateEnum.TLJCJJ021001]: {
        label: 'TLJC JJ-02-1-001地表水采样记录',
        key: TemplateEnum.TLJCJJ021001,
        filePath: `${filePreifx}/TLJC_JJ-02-1-001/index.vue`,
        component: JJ021001,
    },
    [TemplateEnum.TLJCJJ021002]: {
        label: 'TLJC JJ-02-1-002污染源废水采样记录',
        key: TemplateEnum.TLJCJJ021002,
        filePath: `${filePreifx}/TLJC_JJ-02-1-002/index.vue`,
        component: JJ021002,
    },
    [TemplateEnum.TLJCJJ021003]: {
        label: 'TLJC JJ-02-1-003地下水采样记录',
        key: TemplateEnum.TLJCJJ021003,
        filePath: `${filePreifx}/TLJC_JJ-02-1-003/index.vue`,
        component: JJ021003,
    },
    [TemplateEnum.TLJCJJ021004]: {
        label: 'TLJC JJ-02-1-004集中或分散饮用水采样记录',
        key: TemplateEnum.TLJCJJ021004,
        filePath: `${filePreifx}/TLJC_JJ-02-1-004/index.vue`,
        component: JJ021004,
    },
    [TemplateEnum.TLJCJJ021005]: {
        label: 'TLJC JJ-02-1-005环境类饮用水采样记录',
        key: TemplateEnum.TLJCJJ021005,
        filePath: `${filePreifx}/TLJC_JJ-02-1-005/index.vue`,
        component: JJ021005,
    },
    [TemplateEnum.TLJCJJ021006]: {
        label: 'TLJC JJ-02-1-006地下水监测井成井洗井记录表',
        key: TemplateEnum.TLJCJJ021006,
        filePath: `${filePreifx}/TLJC_JJ-02-1-006/index.vue`,
        component: JJ021006,
    },
    [TemplateEnum.TLJCJJ021007]: {
        label: 'TLJC JJ-02-1-007地下水监测井采样洗井-样品采集记录表',
        key: TemplateEnum.TLJCJJ021007,
        filePath: `${filePreifx}/TLJC_JJ-02-1-007/index.vue`,
        component: JJ021007,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ022001]: {
        label: 'TLJC JJ-02-2-001炉窑情况登记表',
        key: TemplateEnum.TLJCJJ022001,
        filePath: `${filePreifx}/TLJC_JJ-02-2-001/index.vue`,
        component: JJ022001,
    },
    [TemplateEnum.TLJCJJ022002]: {
        label: 'TLJC JJ-02-2-002设备情况登记表',
        key: TemplateEnum.TLJCJJ022002,
        filePath: `${filePreifx}/TLJC_JJ-02-2-002/index.vue`,
        component: JJ022002,
    },
    [TemplateEnum.TLJCJJ022003]: {
        label: 'TLJC JJ-02-2-003油烟净化设施情况登记表',
        key: TemplateEnum.TLJCJJ022003,
        filePath: `${filePreifx}/TLJC_JJ-02-2-003/index.vue`,
        component: JJ022003,
    },
    [TemplateEnum.TLJCJJ023001]: {
        label: 'TLJC JJ-02-3-001自动烟尘(气)采样仪原始记录',
        key: TemplateEnum.TLJCJJ023001,
        filePath: `${filePreifx}/TLJC_JJ-02-3-001/index.vue`,
        component: JJ023001,
    },
    [TemplateEnum.TLJCJJ023002]: {
        label: 'TLJC JJ-02-3-002饮食业油烟采样仪原始记录',
        key: TemplateEnum.TLJCJJ023002,
        filePath: `${filePreifx}/TLJC_JJ-02-3-002/index.vue`,
        component: JJ023002,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ024001]: {
        label: 'TLJC JJ-02-4-001污染物采样现场测试记录',
        key: TemplateEnum.TLJCJJ024001,
        filePath: `${filePreifx}/TLJC_JJ-02-4-001/index.vue`,
        component: JJ024001,
    },
    [TemplateEnum.TLJCJJ024002]: {
        label: 'TLJC JJ-02-4-002污染源无组织排放（大气环境）采样',
        key: TemplateEnum.TLJCJJ024002,
        filePath: `${filePreifx}/TLJC_JJ-02-4-002/index.vue`,
        component: JJ024002,
    },
    [TemplateEnum.TLJCJJ024003]: {
        label: 'TLJC JJ-02-4-003大气环境采样记录',
        key: TemplateEnum.TLJCJJ024003,
        filePath: `${filePreifx}/TLJC_JJ-02-4-003/index.vue`,
        component: JJ024003,
    },
    [TemplateEnum.TLJCJJ024004]: {
        label: 'TLJC JJ-02-4-004污染源臭气采样记录',
        key: TemplateEnum.TLJCJJ024004,
        filePath: `${filePreifx}/TLJC_JJ-02-4-004/index.vue`,
        component: JJ024004,
    },
    [TemplateEnum.TLJCJJ024005]: {
        label: 'TLJC JJ-02-4-005环境空气无组织臭气采样记录',
        key: TemplateEnum.TLJCJJ024005,
        filePath: `${filePreifx}/TLJC_JJ-02-4-005/index.vue`,
        component: JJ024005,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ025001]: {
        label: 'TLJC JJ-02-5-001烟气分析仪测量记录',
        key: TemplateEnum.TLJCJJ025001,
        filePath: `${filePreifx}/TLJC_JJ-02-5-001/index.vue`,
        component: JJ025001,
    },
    [TemplateEnum.TLJCJJ025002]: {
        label: 'TLJC JJ-02-5-002烟气黑度原始记录',
        key: TemplateEnum.TLJCJJ025002,
        filePath: `${filePreifx}/TLJC_JJ-02-5-002/index.vue`,
        component: JJ025002,
    },
    [TemplateEnum.TLJCJJ025003]: {
        label: 'TLJC JJ-02-5-003污染源无组织排放（大气环境）测试记录',
        key: TemplateEnum.TLJCJJ025003,
        filePath: `${filePreifx}/TLJC_JJ-02-5-003/index.vue`,
        component: JJ025003,
    },
    [TemplateEnum.TLJCJJ025004]: {
        label: 'TLJC JJ-02-5-004烟气中氨测试记录(新增)',
        key: TemplateEnum.TLJCJJ025004,
        filePath: `${filePreifx}/TLJC_JJ-02-5-004/index.vue`,
        component: JJ025004,
    },
    [TemplateEnum.TLJCJJ025005]: {
        label: 'TLJC JJ-02-5-005烟气中非甲烷总烃测试记录',
        key: TemplateEnum.TLJCJJ025005,
        filePath: `${filePreifx}/TLJC_JJ-02-5-005/index.vue`,
        component: JJ025005,
    },
    [TemplateEnum.TLJCJJ025006]: {
        label: 'TLJC JJ-02-5-006烟气中氯化氢测试记录(新增)',
        key: TemplateEnum.TLJCJJ025006,
        filePath: `${filePreifx}/TLJC_JJ-02-5-006/index.vue`,
        component: JJ025006,
    },
    [TemplateEnum.TLJCJJ025007]: {
        label: 'TLJC JJ-02-5-007烟气中氟化氢测试记录(新增)',
        key: TemplateEnum.TLJCJJ025007,
        filePath: `${filePreifx}/TLJC_JJ-02-5-007/index.vue`,
        component: JJ025007,
    },
    [TemplateEnum.TLJCJJ025008]: {
        label: 'TLJC JJ-02-5-008烟气中二氧化碳测试记录',
        key: TemplateEnum.TLJCJJ025008,
        filePath: `${filePreifx}/TLJC_JJ-02-5-008/index.vue`,
        component: JJ025008,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ026001]: {
        label: 'TLJC JJ-02-6-001声环境噪声测试原始记录',
        key: TemplateEnum.TLJCJJ026001,
        filePath: `${filePreifx}/TLJC_JJ-02-6-001/index.vue`,
        component: JJ026001,
    },
    [TemplateEnum.TLJCJJ026002]: {
        label: 'TLJC JJ-02-6-002交通噪声监测原始记录',
        key: TemplateEnum.TLJCJJ026002,
        filePath: `${filePreifx}/TLJC_JJ-02-6-002/index.vue`,
        component: JJ026002,
    },
    [TemplateEnum.TLJCJJ026003]: {
        label: 'TLJC JJ-02-6-003污染源环境噪声测量原始记录',
        key: TemplateEnum.TLJCJJ026003,
        filePath: `${filePreifx}/TLJC_JJ-02-6-003/index.vue`,
        component: JJ026003,
    },
    [TemplateEnum.TLJCJJ026004]: {
        label: 'TLJC JJ-02-6-004结构传播敏感建筑物室内噪声监测原始记录',
        key: TemplateEnum.TLJCJJ026004,
        filePath: `${filePreifx}/TLJC_JJ-02-6-004/index.vue`,
        component: JJ026004,
    },
    [TemplateEnum.TLJCJJ026005]: {
        label: 'TLJC JJ-02-6-005铁路噪声监测原始记录',
        key: TemplateEnum.TLJCJJ026005,
        filePath: `${filePreifx}/TLJC_JJ-02-6-005/index.vue`,
        component: JJ026005,
    },
    [TemplateEnum.TLJCJJ026006]: {
        label: 'TLJC JJ-02-6-006附表 2  功能区声环境监测点位基础信息表',
        key: TemplateEnum.TLJCJJ026006,
        filePath: `${filePreifx}/TLJC_JJ-02-6-006/index.vue`,
        component: JJ026006,
    },
    [TemplateEnum.TLJCJJ026007]: {
        label: 'TLJC JJ-02-6-007附表1 区域声环境监测点位基础信息表',
        key: TemplateEnum.TLJCJJ026007,
        filePath: `${filePreifx}/TLJC_JJ-02-6-007/index.vue`,
        component: JJ026007,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ027001]: {
        label: 'TLJC JJ-02-7-001环境振动测试原始记录',
        key: TemplateEnum.TLJCJJ027001,
        filePath: `${filePreifx}/TLJC_JJ-02-7-001/index.vue`,
        component: JJ027001,
    },
    [TemplateEnum.TLJCJJ027002]: {
        label: 'TLJC JJ-02-7-002电磁辐射工频场强 测量记录表',
        key: TemplateEnum.TLJCJJ027002,
        filePath: `${filePreifx}/TLJC_JJ-02-7-002/index.vue`,
        component: JJ027002,
    },
    [TemplateEnum.TLJCJJ027003]: {
        label: 'TLJC JJ-02-7-003 5G移动通信 基站电磁辐 射环境监测 记录表',
        key: TemplateEnum.TLJCJJ027003,
        filePath: `${filePreifx}/TLJC_JJ-02-7-003/index.vue`,
        component: JJ027003,
    },
    [TemplateEnum.TLJCJJ027004]: {
        label: 'TLJC JJ-02-7-004城市轨道交通沿线建筑物室内二次辐射噪声测量记录表',
        key: TemplateEnum.TLJCJJ027004,
        filePath: `${filePreifx}/TLJC_JJ-02-7-004/index.vue`,
        component: JJ027004,
    },
    [TemplateEnum.TLJCJJ027005]: {
        label: 'TLJC JJ-02-7-005室内噪声测量原始记录',
        key: TemplateEnum.TLJCJJ027005,
        filePath: `${filePreifx}/TLJC_JJ-02-7-005/index.vue`,
        component: JJ027005,
    },
    [TemplateEnum.TLJCJJ027006]: {
        label: 'TLJC JJ-02-7-006城市轨道交通沿线建筑物振动测量记录表',
        key: TemplateEnum.TLJCJJ027006,
        filePath: `${filePreifx}/TLJC_JJ-02-7-006/index.vue`,
        component: JJ027006,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ028001]: {
        label: 'TLJC JJ-02-8-001土壤采样记录',
        key: TemplateEnum.TLJCJJ028001,
        filePath: `${filePreifx}/TLJC_JJ-02-8-001/index.vue`,
        component: JJ028001,
    },
    [TemplateEnum.TLJCJJ028002]: {
        label: 'TLJC JJ-02-8-002固体废弃物采样记录',
        key: TemplateEnum.TLJCJJ028002,
        filePath: `${filePreifx}/TLJC_JJ-02-8-002/index.vue`,
        component: JJ028002,
    },
    [TemplateEnum.TLJCJJ028003]: {
        label: 'TLJC JJ-02-8-003底质（底泥、沉积物）采样记录',
        key: TemplateEnum.TLJCJJ028003,
        filePath: `${filePreifx}/TLJC_JJ-02-8-003/index.vue`,
        component: JJ028003,
    },
    [TemplateEnum.TLJCJJ028004]: {
        label: 'TLJC JJ-02-8-004土壤钻孔记录表',
        key: TemplateEnum.TLJCJJ028004,
        filePath: `${filePreifx}/TLJC_JJ-02-8-004/index.vue`,
        component: JJ028004,
    },
    [TemplateEnum.TLJCJJ028005]: {
        label: 'TLJC JJ-02-8-005土壤重金属快速检测原始记录表',
        key: TemplateEnum.TLJCJJ028005,
        filePath: `${filePreifx}/TLJC_JJ-02-8-005/index.vue`,
        component: JJ028005,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ029001]: {
        label: 'TLJC JJ-02-9-001现场监测工况原始记录单',
        key: TemplateEnum.TLJCJJ029001,
        filePath: `${filePreifx}/TLJC_JJ-02-9-001/index.vue`,
        component: JJ029001,
    },
    [TemplateEnum.TLJCJJ029002]: {
        label: 'TLJC JJ-02-9-002产氨量现场检测记录表',
        key: TemplateEnum.TLJCJJ029002,
        filePath: `${filePreifx}/TLJC_JJ-02-9-002/index.vue`,
        component: JJ029002,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ0210001]: {
        label: 'TLJC JJ-02-10-001浮游植物采样表',
        key: TemplateEnum.TLJCJJ0210001,
        filePath: `${filePreifx}/TLJC_JJ-02-10-001/index.vue`,
        component: JJ0210001,
    },
    /** ======================= */
    [TemplateEnum.TLJCJJ0211001]: {
        label: 'TLJC JJ-02-11-001 LDAR环境背景检测记录',
        key: TemplateEnum.TLJCJJ0211001,
        filePath: `${filePreifx}/TLJC_JJ-02-11-001/index.vue`,
        component: JJ0211001,
    },
    [TemplateEnum.TLJCJJ0211002]: {
        label: 'TLJC JJ-02-11-002 LDAR检测原始记录',
        key: TemplateEnum.TLJCJJ0211002,
        filePath: `${filePreifx}/TLJC_JJ-02-11-002/index.vue`,
        component:JJ0211002,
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

/** 模版配置信息 */
export interface ITemplateData extends ITemplateDataItem {
}