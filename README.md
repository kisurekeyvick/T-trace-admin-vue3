# 指标工具管理
+ 待删除
```
(1) store/modules/permission.ts
在async generateRoutes(): Promise<unknown> 位置，临时去除了metric路由，此代码为临时解决方案，最终需要移除该方案。
```

```需要调研的
(2) html2Canvas截图
(3) 可配置表单编辑器
```

+ 接口存疑
```txt
任务模块
(1) admin-api/trace/task-template/create 创建任务
    sampleTypes  的结构应该是 string[]，目前暂时改成String[Array[]]
    detectionFactorIds 检测因子 应该存储的是对象，要么额外返回新的字段

    

```