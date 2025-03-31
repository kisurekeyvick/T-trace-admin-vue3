import request from '@/config/axios'
import { useDEVBaseUrl } from '@/config/axios/config';

export const getProcessDefinition = async (id?: string, key?: string) => {
  return await request.get({
    url: '/bpm/process-definition/get',
    params: { id, key }, 
    useBaseUrl: useDEVBaseUrl()
  })
}

export const getProcessDefinitionPage = async (params) => {
  return await request.get({
    url: '/bpm/process-definition/page',
    params, 
    useBaseUrl: useDEVBaseUrl()
  })
}

export const getProcessDefinitionList = async (params) => {
  return await request.get({
    url: '/bpm/process-definition/list',
    params, 
    useBaseUrl: useDEVBaseUrl()
  })
}

export const getSimpleProcessDefinitionList = async () => {
  return await request.get({
    url: '/bpm/process-definition/simple-list', 
    useBaseUrl: useDEVBaseUrl()
  })
}
