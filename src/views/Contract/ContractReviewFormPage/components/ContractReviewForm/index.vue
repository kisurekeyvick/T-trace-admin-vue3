<template>
  <div class="ContractReviewForm">
    <p class="ContractReviewForm-title" v-if="title">
      {{ title }}
    </p>

    <div class="basic-form">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRule"
        :label-width="110"
        :disabled="readable"
      >
        <div class="baseData">
          <el-row :gutter="24">
            <el-col :span="24" class="baseDataCol first">
              <el-form-item label="项目名称:" prop="projectName">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.projectName }}</span>
                </template>
                <template v-else>
                  <el-input 
                    v-model="formData.projectName" 
                    placeholder="请输入" 
                    class="!w-240px" 
                    clearable 
                  />
                </template>
                <!-- <template v-if="contractRef">
                  <el-tag 
                    class="elTagTaskItem"
                    type="success"
                    closable
                    @close="handleContractAction('clear')"
                  >{{ contractRef?.businessName }}</el-tag>
                </template>

                <el-button 
                  class="elTagTaskItem-editBtn"
                  type="primary" 
                  plain
                  size="small"
                  :icon="EditPen"  
                  circle
                  @click="handleContractAction('choose')"
                /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="项目编号:" prop="projectCode">
                <!-- {{ contractRef?.businessno }} -->
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.projectCode }}</span>
                </template>
                <template v-else>
                  <el-input 
                    v-model="formData.projectCode" 
                    placeholder="请输入" 
                    class="!w-240px" 
                    clearable 
                  />
                </template>
                
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="合同编号:" prop="contractNo">
                <!-- {{ contractRef?.no }} -->
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.contractNo }}</span>
                </template>
                <template v-else>
                  <el-input 
                    v-model="formData.contractNo" 
                    placeholder="请输入" 
                    class="!w-240px" 
                    clearable 
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="计划开展时间:" prop="planStartTime">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.planStartTime }}</span>
                </template>
                <template v-else>
                  <el-date-picker
                    v-model="formData.planStartTime"
                    placeholder="选择日期"
                    type="date"
                    class="!w-240px"
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="12" class="baseDataCol">
              <el-form-item label="评审时间:" prop="reviewTime">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.reviewTime }}</span>
                </template>
                <template v-else>
                  <el-date-picker
                    v-model="formData.reviewTime"
                    placeholder="选择日期"
                    type="date"
                    class="!w-240px"
                  />
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="24" class="baseDataCol textarea">
              <el-form-item label="备注:" prop="remark">
                <template v-if="action === 'audit'">
                  <span class="formItemValue">{{ formData.remark }}</span>
                </template>
                <template v-else>
                  <el-input 
                    :rows="5"
                    type="textarea"
                    v-model="formData.remark"
                    placeholder="请输入" clearable label=''
                    :maxlength="75"
                    show-word-limit
                  />
                </template>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <template v-if="canShowProcessOpinionForm">
          <ProcessOpinionForm
            ref="processOpinionFormRef"
            :processInfo="processInfo"
          />
        </template>
        

        <!-- <el-divider content-position="left" v-if="reviewVisible">
          项目合同信息评审
        </el-divider>

        <div class="opinionBox" v-if="reviewVisible">
          <div class="opinionBoxItem staticItem">
            <p>评审要求</p>
            <p>项目合同内容清楚、明确</p>
            <p>监测方案内容与排污许可证一致(频次、点位、因子、采样个数等)</p>
            <p>检测内容符合相关法规、技术规范要求，分析方法及评价标准选用准确、合适</p>
            <p>完成时间要求应满足</p>
            <p>资源应满足项目开展要求</p>
            <p>分包和协作单位工作条件应满足要求</p>
            <p>委托方要求与合同草案无差异，委托方附加要求合理</p>
          </div>
          <div class="opinionBoxItem activeItem" v-if="visibleBlock.market">
            <p class="activeItem-title">市场意见</p>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.marketOpinion.contractClearCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('marketOpinion', 'contractClear')"
              />

              <template v-if="!formData.marketOpinion.contractClearCheck">
                <el-input 
                  v-model="formData.marketOpinion.contractClear"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.marketOpinion.planMatchesPermitCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('marketOpinion', 'planMatchesPermit')"
              />

              <template v-if="!formData.marketOpinion.planMatchesPermitCheck">
                <el-input 
                  v-model="formData.marketOpinion.planMatchesPermit"
                  placeholder="请输入" clearable label=''
                  :disabled="opinionFormDisable"
                  :maxlength="4"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.marketOpinion.contentCompliesRegulationCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('marketOpinion', 'contentCompliesRegulation')"
              />

              <template v-if="!formData.marketOpinion.contentCompliesRegulationCheck">
                <el-input 
                  v-model="formData.marketOpinion.contentCompliesRegulation"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.marketOpinion.timeRequirementMetCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('marketOpinion', 'timeRequirementMet')"
              />

              <template v-if="!formData.marketOpinion.timeRequirementMetCheck">
                <el-input 
                  v-model="formData.marketOpinion.timeRequirementMet"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.marketOpinion.resourceSufficientCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('marketOpinion', 'resourceSufficient')"
              />

              <template v-if="!formData.marketOpinion.resourceSufficientCheck">
                <el-input 
                  v-model="formData.marketOpinion.resourceSufficient"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.marketOpinion.subcontractorQualifiedCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('marketOpinion', 'subcontractorQualified')"
              />

              <template v-if="!formData.marketOpinion.subcontractorQualifiedCheck">
                <el-input 
                  v-model="formData.marketOpinion.subcontractorQualified"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem last">
              <el-checkbox 
                v-model="formData.marketOpinion.clientNoObjectionCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('marketOpinion', 'clientNoObjection')"
              />

              <template v-if="!formData.marketOpinion.clientNoObjectionCheck">
                <el-input 
                  v-model="formData.marketOpinion.clientNoObjection"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
          </div>
          <div class="opinionBoxItem activeItem" v-if="visibleBlock.field">
            <p class="activeItem-title">外场意见</p>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.fieldOpinion.contractClearCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('fieldOpinion', 'contractClear')"
              />

              <template v-if="!formData.fieldOpinion.contractClearCheck">
                <el-input 
                  v-model="formData.fieldOpinion.contractClear"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.fieldOpinion.planMatchesPermitCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('fieldOpinion', 'planMatchesPermit')"
              />

              <template v-if="!formData.fieldOpinion.planMatchesPermitCheck">
                <el-input 
                  v-model="formData.fieldOpinion.planMatchesPermit"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.fieldOpinion.contentCompliesRegulationCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('fieldOpinion', 'contentCompliesRegulation')"
              />

              <template v-if="!formData.fieldOpinion.contentCompliesRegulationCheck">
                <el-input 
                  v-model="formData.fieldOpinion.contentCompliesRegulation"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.fieldOpinion.timeRequirementMetCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('fieldOpinion', 'timeRequirementMet')"
              />

              <template v-if="!formData.fieldOpinion.timeRequirementMetCheck">
                <el-input 
                  v-model="formData.fieldOpinion.timeRequirementMet"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.fieldOpinion.resourceSufficientCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('fieldOpinion', 'resourceSufficient')"
              />

              <template v-if="!formData.fieldOpinion.resourceSufficientCheck">
                <el-input 
                  v-model="formData.fieldOpinion.resourceSufficient"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.fieldOpinion.subcontractorQualifiedCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('fieldOpinion', 'subcontractorQualified')"
              />

              <template v-if="!formData.fieldOpinion.subcontractorQualifiedCheck">
                <el-input 
                  v-model="formData.fieldOpinion.subcontractorQualified"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem last">
              <el-checkbox 
                v-model="formData.fieldOpinion.clientNoObjectionCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('fieldOpinion', 'clientNoObjection')"
              />

              <template v-if="!formData.fieldOpinion.clientNoObjectionCheck">
                <el-input 
                  v-model="formData.fieldOpinion.clientNoObjection"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
          </div>
          <div class="opinionBoxItem activeItem" v-if="visibleBlock.lab">
            <p class="activeItem-title">实验室意见</p>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.labOpinion.contractClearCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('labOpinion', 'contractClear')"
              />

              <template v-if="!formData.labOpinion.contractClearCheck">
                <el-input 
                  v-model="formData.labOpinion.contractClear"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.labOpinion.planMatchesPermitCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('labOpinion', 'planMatchesPermit')"
              />

              <template v-if="!formData.labOpinion.planMatchesPermitCheck">
                <el-input 
                  v-model="formData.labOpinion.planMatchesPermit"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.labOpinion.contentCompliesRegulationCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('labOpinion', 'contentCompliesRegulation')"
              />

              <template v-if="!formData.labOpinion.contentCompliesRegulationCheck">
                <el-input 
                  v-model="formData.labOpinion.contentCompliesRegulation"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.labOpinion.timeRequirementMetCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('labOpinion', 'timeRequirementMet')"
              />

              <template v-if="!formData.labOpinion.timeRequirementMetCheck">
                <el-input 
                  v-model="formData.labOpinion.timeRequirementMet"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.labOpinion.resourceSufficientCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('labOpinion', 'resourceSufficient')"
              />

              <template v-if="!formData.labOpinion.resourceSufficientCheck">
                <el-input 
                  v-model="formData.labOpinion.resourceSufficient"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.labOpinion.subcontractorQualifiedCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('labOpinion', 'subcontractorQualified')"
              />

              <template v-if="!formData.labOpinion.subcontractorQualifiedCheck">
                <el-input 
                  v-model="formData.labOpinion.subcontractorQualified"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem last">
              <el-checkbox 
                v-model="formData.labOpinion.clientNoObjectionCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('labOpinion', 'clientNoObjection')"
              />

              <template v-if="!formData.labOpinion.clientNoObjectionCheck">
                <el-input 
                  v-model="formData.labOpinion.clientNoObjection"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
          </div>
          <div class="opinionBoxItem activeItem" v-if="visibleBlock.composite">
            <p class="activeItem-title">综合室意见</p>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.compositeOpinion.contractClearCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('compositeOpinion', 'contractClear')"
              />

              <template v-if="!formData.compositeOpinion.contractClearCheck">
                <el-input 
                  v-model="formData.compositeOpinion.contractClear"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.compositeOpinion.planMatchesPermitCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('compositeOpinion', 'planMatchesPermit')"
              />

              <template v-if="!formData.compositeOpinion.planMatchesPermitCheck">
                <el-input 
                  v-model="formData.compositeOpinion.planMatchesPermit"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.compositeOpinion.contentCompliesRegulationCheck" label=""
                :disabled="opinionFormDisable" 
                @change="clearInput('compositeOpinion', 'contentCompliesRegulation')"
              />

              <template v-if="!formData.compositeOpinion.contentCompliesRegulationCheck">
                <el-input 
                  v-model="formData.compositeOpinion.contentCompliesRegulation"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.compositeOpinion.timeRequirementMetCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('compositeOpinion', 'timeRequirementMet')"
              />

              <template v-if="!formData.compositeOpinion.timeRequirementMetCheck">
                <el-input 
                  v-model="formData.compositeOpinion.timeRequirementMet"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.compositeOpinion.resourceSufficientCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('compositeOpinion', 'resourceSufficient')"
              />

              <template v-if="!formData.compositeOpinion.resourceSufficientCheck">
                <el-input 
                  v-model="formData.compositeOpinion.resourceSufficient"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem">
              <el-checkbox 
                v-model="formData.compositeOpinion.subcontractorQualifiedCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('compositeOpinion', 'subcontractorQualified')"
              />

              <template v-if="!formData.compositeOpinion.subcontractorQualifiedCheck">
                <el-input 
                  v-model="formData.compositeOpinion.subcontractorQualified"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
            <el-form-item class="activeItemFormItem last">
              <el-checkbox 
                v-model="formData.compositeOpinion.clientNoObjectionCheck" label="" 
                :disabled="opinionFormDisable"
                @change="clearInput('compositeOpinion', 'clientNoObjection')"
              />

              <template v-if="!formData.compositeOpinion.clientNoObjectionCheck">
                <el-input 
                  v-model="formData.compositeOpinion.clientNoObjection"
                  placeholder="请输入" clearable label=''
                  :maxlength="4"
                  :disabled="opinionFormDisable"
                  :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
                />
              </template>
            </el-form-item>
          </div>
        </div>

        <div class="resultSign" v-if="visibleBlock.sign || visibleBlock.final">
          <div class="departmentList" v-if="visibleBlock.sign">
            <div class="department-item" v-if="visibleBlock.market">
              <span class="itemLabel first">市场部</span>
              <span class="itemSignPic">
                <template v-if="formData.marketOpinion.signaturePicture">
                  <el-image style="width: 100px; height: 100px" :src="formData.marketOpinion.signaturePicture" fit="fill" />
                </template>
                <template v-else-if="!opinionFormDisable">
                  <el-tooltip
                    effect="dark" content="点击进行签名" placement="top"
                  >
                    <el-button type="primary" :icon="Edit" circle @click="handleSign('marketOpinion')" />
                  </el-tooltip>
                </template>
              </span>
            </div>
            <div class="department-item" v-if="visibleBlock.field">
              <span class="itemLabel">现场室</span>
              <span class="itemSignPic">
                <template v-if="formData.fieldOpinion.signaturePicture">
                  <el-image style="width: 100px; height: 100px" :src="formData.fieldOpinion.signaturePicture" fit="fill" />
                </template>
                <template v-else-if="!opinionFormDisable">
                  <el-tooltip
                    effect="dark" content="点击进行签名" placement="top"
                  >
                    <el-button type="primary" :icon="Edit" circle @click="handleSign('fieldOpinion')" />
                  </el-tooltip>
                </template>
              </span>
            </div>
            <div class="department-item" v-if="visibleBlock.lab">
              <span class="itemLabel">实验室</span>
              <span class="itemSignPic">
                <template v-if="formData.labOpinion.signaturePicture">
                  <el-image style="width: 100px; height: 100px" :src="formData.labOpinion.signaturePicture" fit="fill" />
                </template>
                <template v-else-if="!opinionFormDisable">
                  <el-tooltip
                    effect="dark" content="点击进行签名" placement="top"
                  >
                    <el-button type="primary" :icon="Edit" circle @click="handleSign('labOpinion')" />
                  </el-tooltip>
                </template>
              </span>
            </div>
            <div class="department-item" v-if="visibleBlock.composite">
              <span class="itemLabel">综合室</span>
              <span class="itemSignPic">
                <template v-if="formData.compositeOpinion.signaturePicture">
                  <el-image style="width: 100px; height: 100px" :src="formData.compositeOpinion.signaturePicture" fit="fill" />
                </template>
                <template v-else-if="!opinionFormDisable">
                  <el-tooltip
                    effect="dark" content="点击进行签名" placement="top"
                  >
                    <el-button type="primary" :icon="Edit" circle @click="handleSign('compositeOpinion')" />
                  </el-tooltip>
                </template>
              </span>
            </div>
          </div>
          <div class="conclusion" v-if="visibleBlock.final">
            <span class="itemLabel first conclusionLabel">结论</span>
            <el-form-item class="activeItemFormItem" prop="reviewConclusion">
              <el-input 
                :rows="5"
                type="textarea"
                v-model="formData.reviewConclusion"
                placeholder="请输入" clearable label=''
                style="{{  width: '100%' }}"
                :disabled="signFormDisable"
                :maxlength="150"
                show-word-limit
                :rules="[{required: true, message: '请输入', trigger: 'blur' }]"
              />
            </el-form-item>
          </div>
        </div> -->
      </el-form>

      <template v-if="chooseContractProps.show">
        <ContractChooseDialog 
          :title="chooseContractProps.title"
          :choosedContract="chooseContractProps.choosedContract"
          @close="handleContractAction('close')"
          @complete="handleCompleteChooseContract"
        />
      </template>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { type FormInstance, type FormRules } from 'element-plus';
import { cloneDeep, omit, pick } from 'lodash-es';
import { Plus, EditPen, Edit } from '@element-plus/icons-vue';
import ContractChooseDialog from '@/views/Contract/ContractListManage/components/ContractChooseDialog/index.vue';
import ProcessOpinionForm from '@/views/Contract/ContractReviewFormPage/components/ProcessOpinionForm/index.vue';
import type { IFormData } from './config';
import { getInitFormData } from './config';
import { formUpdateEnum } from '@/views/Contract/ContractReviewFormPage/config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view' | 'audit' | 'auditFinish'
  processInfo: any
  // visibleBlock: {
  //   market: boolean,
  //   field: boolean,
  //   lab: boolean,
  //   composite: boolean,
  //   final: boolean,
  //   sign: boolean
  // }
  // loginUserInfo: any
}>();

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>({
  projectName: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  projectCode: [{  required: true, message: '请输入项目编号', trigger: 'blur' }],
  contractNo: [{  required: true, message: '请输入合同编号', trigger: 'blur' }],
  planStartTime: [{  required: true, message: '请选择计划开展时间', trigger: 'blur' }],
  reviewTime: [{  required: true, message: '请选择评审时间', trigger: 'blur' }],
  // reviewConclusion: [{  required: true, message: '请输入结论', trigger: 'blur' }],
});

/** 选择合同 */
const contractRef = ref<any>(null); 
const chooseContractProps = ref<{
  show: boolean
  title: string
  choosedContract: any,
}>({
  show: false,
  title: '',
  choosedContract: null,
});

/** 流程表单实例 */
const processOpinionFormRef = ref<any>(null);

/** 是否展示部门评审信息 */
const canShowProcessOpinionForm = computed(() => {
  const visibleBlock = props.processInfo.visibleBlock;
  const { market, field, lab, composite } = visibleBlock;
  return market || field || lab || composite;
})

// const signFormDisable = computed(() => {
//   if (props.action === 'auditFinish') {
//     return true;
//   }

//   const { final } = props.visibleBlock;
//   return !final;
// })

// const opinionFormDisable = computed(() => {
//   if (props.action === 'auditFinish') {
//     return true;
//   }

//   const { final } = props.visibleBlock;
//   return final;
// })

/**
 * @function
 * @desc 针对选择关联的操作
 */
const handleContractAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清除选择的合同 */
    contractRef.value = null;
  } else if (action === 'choose') {
    /** 开始选择合同 */
    chooseContractProps.value = {
      show: true,
      title: '合同选择',
      choosedContract: contractRef.value || null
    };
  } else if (action === 'close') {
    /** 取消选择合同 */
    chooseContractProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成选择合同
 */
const handleCompleteChooseContract = async(contractInfo) => {
  handleContractAction('close');
  if (contractInfo) {
    console.log('contractInfo', contractInfo)
    contractRef.value = cloneDeep(contractInfo);
  }
}

// /**
//  * @function
//  * @desc 清除输入框
//  */
// const clearInput = (parentKey: string, childKey: string) => {
//   formData[parentKey][childKey] = undefined;
// }

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  return new Promise((resolve) => {
    formRef.value?.validate().then( async () => {
      const payload = {
        ...formData,
      };

      if (props?.processInfo?.businessKey) {
        const processFormData = await processOpinionFormRef.value.onGetFormData();
        Object.assign(payload, processFormData);
      }
      debugger
      resolve(payload);
    });
  })
}

// /**
//  * @function
//  * @desc 执行签名
//  */
// const handleSign = (field: string) => {
//   formData[field]['signaturePicture'] = props.loginUserInfo.signaturePicture || '';
// }

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async ({
  source, action, bpmnFormData, updateField
}: {
  source: any;
  action: formUpdateEnum,
  bpmnFormData: any
  updateField: string
}) => {
  Object.assign(formData, {
    ...pick(source, [
      'projectName', 'projectCode', 'contractNo',
      'planStartTime', 'reviewTime', 'remark'
    ])
  });

  if (
    action === formUpdateEnum.bpmnFormSubmitUpdate ||
    action === formUpdateEnum.bpmnFormMountedUpdate ||
    action === formUpdateEnum.bpmnProcessFinish
  ) {
    processOpinionFormRef.value.updateBpmnFormData({
      bpmnFormData, action, updateField
    });


    /** 如果是bpmn流程的回显 */
    // Object.assign(formData, {
    //   ...bpmnFormData,
    // });
  }
}

/**
 * @function
 * @desc 表单重置
 */
const onResetFormData = () => {
  formRef.value?.resetFields();
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData,
  'onResetFormData': onResetFormData
})
</script>
<script lang="ts">
export default { name: 'ContractReviewForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>