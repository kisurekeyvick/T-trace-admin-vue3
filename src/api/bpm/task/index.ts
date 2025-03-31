import request from '@/config/axios'
import { useDEVBaseUrl } from '@/config/axios/config';

/**
 * 任务状态枚举
 */
export enum TaskStatusEnum {
  /**
   * 未开始
   */
  NOT_START = -1,

  /**
   * 待审批
   */
  WAIT = 0,
  /**
   * 审批中
   */
  RUNNING = 1,
  /**
   * 审批通过
   */
  APPROVE = 2,

  /**
   * 审批不通过
   */
  REJECT = 3,

  /**
   * 已取消
   */
  CANCEL = 4,
  /**
   * 已退回
   */
  RETURN = 5,
  /**
   * 审批通过中
   */
  APPROVING = 7
}

export const getTaskTodoPage = async (params: any) => {
  return await request.get({ url: '/bpm/task/todo-page', params, useBaseUrl: useDEVBaseUrl() })
}

export const getTaskDonePage = async (params: any) => {
  return await request.get({ url: '/bpm/task/done-page', params, useBaseUrl: useDEVBaseUrl() })
}

export const getTaskManagerPage = async (params: any) => {
  return await request.get({ url: '/bpm/task/manager-page', params, useBaseUrl: useDEVBaseUrl() })
}

export const approveTask = async (data: any) => {
  return await request.put({ url: '/bpm/task/approve', data, useBaseUrl: useDEVBaseUrl() })
}

export const rejectTask = async (data: any) => {
  return await request.put({ url: '/bpm/task/reject', data, useBaseUrl: useDEVBaseUrl() })
}

export const getTaskListByProcessInstanceId = async (processInstanceId: string) => {
  return await request.get({
    url: '/bpm/task/list-by-process-instance-id?processInstanceId=' + processInstanceId,
    useBaseUrl: useDEVBaseUrl()
  })
}

// 获取所有可退回的节点
export const getTaskListByReturn = async (id: string) => {
  return await request.get({ url: '/bpm/task/list-by-return', params: { id }, useBaseUrl: useDEVBaseUrl() })
}

// 退回
export const returnTask = async (data: any) => {
  return await request.put({ url: '/bpm/task/return', data, useBaseUrl: useDEVBaseUrl() })
}

// 委派
export const delegateTask = async (data: any) => {
  return await request.put({ url: '/bpm/task/delegate', data, useBaseUrl: useDEVBaseUrl() })
}

// 转派
export const transferTask = async (data: any) => {
  return await request.put({ url: '/bpm/task/transfer', data, useBaseUrl: useDEVBaseUrl() })
}

// 加签
export const signCreateTask = async (data: any) => {
  return await request.put({ url: '/bpm/task/create-sign', data, useBaseUrl: useDEVBaseUrl() })
}

// 减签
export const signDeleteTask = async (data: any) => {
  return await request.delete({ url: '/bpm/task/delete-sign', data, useBaseUrl: useDEVBaseUrl() })
}

// 抄送
export const copyTask = async (data: any) => {
  return await request.put({ url: '/bpm/task/copy', data, useBaseUrl: useDEVBaseUrl() })
}

// 获取我的待办任务
export const myTodoTask = async (processInstanceId: string) => {
  return await request.get({ url: '/bpm/task/my-todo?processInstanceId=' + processInstanceId, useBaseUrl: useDEVBaseUrl() })
}

// 获取减签任务列表
export const getChildrenTaskList = async (id: string) => {
  return await request.get({ url: '/bpm/task/list-by-parent-task-id?parentTaskId=' + id, useBaseUrl: useDEVBaseUrl() })
}
