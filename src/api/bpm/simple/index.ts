import request from '@/config/axios'
import { useDEVBaseUrl } from '@/config/axios/config';

export const updateBpmSimpleModel = async (data) => {
  return await request.post({
    url: '/bpm/model/simple/update',
    data: data,
    useBaseUrl: useDEVBaseUrl()
  })
}

export const getBpmSimpleModel = async (id) => {
  return await request.get({
    url: '/bpm/model/simple/get?id=' + id,
    useBaseUrl: useDEVBaseUrl()
  })
}
