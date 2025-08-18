import * as DataSampleTempApi from '@/api/data/dataSampleTemplate';

export interface ISamplingTemplateDataItem {
    id: number
    remark: string
    samplingData
    samplingOrderData: string
    samplingOrderId: number
    samplingOrderScheme: any
    templateId: number
}

export interface ITemplateItem {
    id: number
    name: string
    componentPath: string
    schemaMeta: string
    global: boolean
    sampleTypeId: number
    sampleTypeName: string
    [key: string]: any
}

export interface ITemplateDataItem {
    uuid: string
    templateMetaInfo: ITemplateItem
    /** table list form数据 */
    items: any[]
    /** 顶部表单数据 */
    common: string
    [key: string]: any
}

export const getMockTempInfo = () => {
    return {
        "id": Math.random(),
        "name": "污染物采样现场测试记录",
        "sampleTypeId": 5,
        "sampleTypeName": "废水",
        "global": true,
        "schemaMeta": "{\"meta\": {\"itemFields\": [{\"prop\": \"samplingCode\", \"type\": \"text\", \"label\": \"样品编号\", \"required\": true}, {\"prop\": \"measurePointCode\", \"type\": \"input\", \"label\": \"检测因子\"}, {\"prop\": \"samplingFlowRate\", \"type\": \"input\", \"label\": \"采样流量 L/min)\"}, {\"prop\": \"samplingTime\", \"type\": \"number\", \"label\": \"采样时间(min)\"}, {\"prop\": \"samplingVolume\", \"type\": \"input\", \"label\": \"采样体积(L)\"}, {\"prop\": \"standardStateVolume\", \"type\": \"input\", \"label\": \"标态体积(L)\"}], \"commonFields\": [{\"prop\": \"testType\", \"type\": \"text\", \"label\": \"检测性质\", \"required\": true}, {\"prop\": \"measuredUnit\", \"type\": \"input\", \"label\": \"被测单位\", \"required\": true}, {\"prop\": \"cycle\", \"type\": \"number\", \"label\": \"周期\", \"required\": true}, {\"prop\": \"nightSoundSource\", \"type\": \"select\", \"label\": \"主要声源(夜间)\", \"required\": true, \"formControlConfig\": {\"options\": [{\"label\": \"设备噪声\", \"value\": \"device\"}, {\"label\": \"交通噪声\", \"value\": \"traffic\"}]}}, {\"prop\": \"nightTestTime\", \"type\": \"time-picker\", \"label\": \"测试时间(夜间)\"}]}, \"name\": \"污染物采样现场测试记录\", \"version\": \"1.1.0\", \"templateCode\": \"SAMPLE_SHEET_POLLUTANTS\"}",
        "filePath": "form-template/7.docx",
        "componentPath": "TLJCJJ024001",
        "dataExample": null,
        "remark": "111",
        "createTime": 1755483087000,
        "productDetections": null
    }
}

