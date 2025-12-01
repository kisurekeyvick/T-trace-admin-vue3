<template>
  <div class="ContractForm">
    <p class="ContractForm-title" v-if="title">
      {{ title }}
    </p>

    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane label="基础信息" name="baseDetail">
        <el-form
          ref="formRef"
          :model="formData"
          :rules="formRule"
          :label-width="120"
        >
          <div class="form-alert" v-if="!inBpmnView">
            <el-alert :closable="false" title="注意：只能选择已审核通过，并且没有被关联过的报价单" type="warning" show-icon />
          </div>
          
          <el-row :gutter="12">
            <template v-if="action !== 'add'">
              <el-col :span="8">
                <el-form-item label="合同编号:">
                  <span class="formBorderBottom">{{ formData.no }}</span>
                </el-form-item>
              </el-col>
            </template>
            <el-col :span="8">
              <el-form-item label="项目名称:" prop="name">
                <el-input 
                  v-model="formData.name" 
                  placeholder="请输入"
                  clearable
                  :disabled="disableFormItemByAlteration({action, readable})"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="关联报价订单:" required>
                <div class="">
                  <template v-if="disableFormItemByAlteration({action, readable})">
                    <!-- 只读状态 -->
                    <el-tag 
                      class="elTagTaskItem"
                      type="success"
                      :closable="false"
                      @click="handlePriceOrderAction('skip')"
                    >
                      <el-icon><Link /></el-icon>
                      {{ businessInfo?.name }}
                    </el-tag>
                  </template>
                  <template v-else>
                    <!-- 编辑状态 -->
                    <template v-if="businessInfo">
                      <el-tag 
                        class="elTagTaskItem"
                        type="success"
                        :closable="disableFormItemByAlteration({action, readable}) ? false : true"
                        @close="handlePriceOrderAction('clear')"
                      >{{ businessInfo?.name }}</el-tag>
                    </template>

                    <el-button 
                      class="elTagTaskItem-editBtn"
                      type="primary" 
                      plain
                      size="small"
                      :icon="EditPen"  
                      circle
                      @click="handlePriceOrderAction('choose')"
                    />
                  </template>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="业务员:">
                <span class="formBorderBottom">{{ businessInfo?.ownerUserName }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="项目类别:" prop="projectCategory">
                <el-select 
                  v-model="formData.projectCategory" 
                  :disabled="disableFormItemByAlteration({action, readable})"
                  clearable class="!w-240px" placeholder="请选择"
                >
                  <el-option
                    v-for="dict in projectTypeOptions"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同周期:" prop="time">
                <el-date-picker
                  v-model="formData.time"
                  type="daterange"
                  start-placeholder="开始时间"
                  end-placeholder="结束时间"
                  format="YYYY-MM-DD"
                  date-format="YYYY/MM/DD ddd"
                  time-format="A hh:mm:ss"
                  :disabled="disableFormItemByAlteration({action, readable})"
                />
              </el-form-item>
            </el-col>
            <!-- <el-col :span="8">
              <el-form-item label="折扣率(%):" prop="discountPercent">
                <span class="formBorderBottom price-value">{{ businessInfo?.discountPercent }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="人工差旅费(元):" prop="travelPrice">
                <span class="formBorderBottom price-value">{{ businessInfo?.travelPrice }}</span>
              </el-form-item>
            </el-col> -->
            <el-col :span="8">
              <el-form-item label="合同金额(元):" prop="phone">
                <template v-if="businessInfo && disableFormItemByAlteration({action, readable})">
                  <el-input-number
                    v-model="businessInfo.totalPrice"
                    :min="0"
                    :step="0.01"
                    :precision="2"
                    controls-position="right"
                  />
                </template>
                <template v-else>
                  <span class="formBorderBottom price-value">{{ businessInfo?.totalPrice }}</span>
                </template>
              </el-form-item>
            </el-col>
          </el-row>
          <el-divider content-position="left">
            1.委托方信息
          </el-divider>
          <el-row>
            <el-col :span="8">
              <el-form-item label="委托方:" >
                <span class="formBorderBottom">{{ customerInfo?.name }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="委托方联系人:">
                <span class="formBorderBottom">{{ customerInfo?.contacts }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="委托方通讯地址:">
                <span class="formBorderBottom">{{ customerInfo?.address }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="委托方联系电话:">
                <span class="formBorderBottom">{{ customerInfo?.phone }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="委托人电子邮箱:">
                <span class="formBorderBottom">{{ customerInfo?.email }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="委托方固定电话:">
                <span class="formBorderBottom">{{ customerInfo?.landline }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="customerInfo">
              <el-form-item class="bigFormItem" label="受检方是否同委托方:">
                <el-switch
                  v-model="formData.isInspectedSameCustomer"
                  active-text="同委托方"
                  inactive-text="手动选择"
                  @change="handleIsInspectedSameCustomerChange"
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="受检方:" required>
                <template v-if="readable">
                  <span class="formBorderBottom">{{ inspectedInfo?.name }}</span>
                </template>
                <template v-else>
                  <div class="">
                    <template v-if="inspectedInfo">
                      <el-tag 
                        class="elTagTaskItem"
                        type="success"
                        closable
                        @close="handleInspectedAction('clear')"
                      >{{ inspectedInfo?.name }}</el-tag>
                    </template>

                    <el-button 
                      class="elTagTaskItem-editBtn"
                      type="primary" 
                      plain
                      size="small"
                      :icon="EditPen"  
                      circle
                      @click="handleInspectedAction('choose')"
                    />
                  </div>
                </template>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="受检方联系人:">
                <span class="formBorderBottom">{{ inspectedInfo?.contacts }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="受检方通讯地址:">
                <span class="formBorderBottom">{{ inspectedInfo?.address }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="受检方联系电话:">
                <span class="formBorderBottom">{{ inspectedInfo?.phone }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="报告抬头:" prop="reportTitle">
                <el-input 
                  v-model="formData.reportTitle" 
                  placeholder="请输入"
                  clearable
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="报告地址:" prop="reportTitleAddress">
                <el-input 
                  v-model="formData.reportTitleAddress" 
                  type="textarea"
                  placeholder="请输入"
                  clearable
                  :rows="3"
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
          </el-row>
          

          <el-divider content-position="left">
            2.开票信息  
          </el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item label="开票信息类型:" prop="invoiceType">
                <el-radio-group v-model="formData.invoiceType" :disabled="readable">
                  <el-radio-button :value="0" label="6%增值税专用发票" />
                  <el-radio-button :value="1" label="6%增值税普通发票" />
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="发票抬头:">
                <span class="formBorderBottom">{{ customerInfo?.invoiceCompanyName }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="统一信用代码:">
                <span class="formBorderBottom">{{ customerInfo?.invoiceTax }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="注册地址:">
                <span class="formBorderBottom">{{ customerInfo?.invoiceCompanyAddress }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="固定电话:">
                <span class="formBorderBottom">{{ customerInfo?.landline }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="开户行:">
                <span class="formBorderBottom">{{ customerInfo?.invoiceBank }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="账号:">
                <span class="formBorderBottom">{{ customerInfo?.invoiceBankAccount }}</span>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">
            3.服务类型
          </el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item label="服务类型:" prop="serviceType">
                <el-radio-group v-model="formData.serviceType" :disabled="readable">
                  <el-radio-button :value="0" label="普通服务" />
                  <el-radio-button :value="1" label="加急服务：加收50%附加费 " />
                  <el-radio-button :value="2" label="特急服务：加收100%附加费" />
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          

          <el-divider content-position="left">
            4.样品信息
          </el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item label="检测类别:" prop="testCategory">
                <el-select
                  v-model="formData.testCategory"
                  placeholder="请选择"
                  filterable
                  clearable
                  :disabled="readable"
                  class="!w-350px"
                  @change="optionChangeMakeOtherRest('testCategoryOther')"
                >
                  <el-option
                    v-for="item in testCategoryOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formData.testCategory === '其他'">
              <el-form-item label="检测类别(其他):" prop="testCategoryOther">
                <el-input 
                  v-model="formData.testCategoryOther" 
                  placeholder="请输入"
                  clearable
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="24">
              <el-form-item label="样品类别:" prop="sampleCategory">
                <el-tree-select
                  v-model="formData.sampleCategory"
                  :data="sampleCategoryOptions"
                  check-strictly
                  clearable
                  filterable
                  multiple
                  :render-after-expand="false"
                  style="width: 350px"
                />
                <!-- <el-select
                  v-model="formData.sampleCategory"
                  placeholder="请选择"
                  filterable
                  clearable
                  class="!w-350px"
                  @change="optionChangeMakeOtherRest('sampleCategoryOther')"
                  :disabled="readable"
                >
                  <el-option
                    v-for="item in sampleCategoryOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select> -->
              </el-form-item>
            </el-col>
            <!-- formData.sampleCategory === '其他' -->
            <el-col :span="24" v-if="isSampleCategoryIncludeOther({
              sampleCategory: formData.sampleCategory,
              sampleCategoryOptions
            })">
              <el-form-item label="样品类别(其他):" prop="sampleCategoryOther">
                <el-input 
                  v-model="formData.sampleCategoryOther" 
                  placeholder="请输入"
                  clearable
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>

            
            <el-col :span="24">
              <el-form-item label="交付方式:" prop="deliveryMethod">
                <el-radio-group 
                  v-model="formData.deliveryMethod"
                  :disabled="readable"
                  @change="optionChangeMakeOtherRest('deliveryMethodOther')"
                >
                  <el-radio-button :value="0" label="检测方采样" />
                  <el-radio-button :value="1" label="委托方寄样" />
                  <el-radio-button :value="2" label="委托方送样" />
                  <el-radio-button :value="3" label="其他" />
                </el-radio-group>
              </el-form-item>
            </el-col>

            <el-col :span="24" v-if="formData.deliveryMethod === 3">
              <el-form-item label="交付方式(其他):" prop="deliveryMethodOther">
                <el-input 
                  v-model="formData.deliveryMethodOther" 
                  placeholder="请输入"
                  clearable
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>

            
            <el-col :span="24">
              <el-form-item label="余样处理:" prop="sampleRetention">
                <el-radio-group 
                  v-model="formData.sampleRetention"
                  :disabled="readable"
                  @change="optionChangeMakeOtherRest('sampleRetentionOther')"
                >
                  <el-radio-button :value="0" label="检测方处理" />
                  <el-radio-button :value="1" label="委托方取回" />
                  <el-radio-button :value="2" label="其他" />
                </el-radio-group>
              </el-form-item>
            </el-col>

            <el-col :span="24" v-if="formData.sampleRetention === 2">
              <el-form-item label="余样处理(其他):" prop="sampleRetentionOther">
                <el-input 
                  v-model="formData.sampleRetentionOther" 
                  placeholder="请输入"
                  clearable
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="24">
              <el-form-item label="样品性质:" prop="sampleNature">
                <el-radio-group 
                  v-model="formData.sampleNature"
                  :disabled="readable"
                  @change="optionChangeMakeOtherRest('sampleNatureOther')"
                >
                  <el-radio-button :value="0" label="安全，无需特殊处理措施" />
                  <el-radio-button :value="100" label="腐蚀性" />
                  <el-radio-button :value="101" label="刺激性" />
                  <el-radio-button :value="102" label="致癌" />
                  <el-radio-button :value="103" label="易燃易爆" />
                  <el-radio-button :value="104" label="挥发性" />
                  <el-radio-button :value="105" label="其他" />
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formData.sampleNature === 105">
              <el-form-item label="样品性质(其他):" prop="sampleNatureOther">
                <el-input 
                  v-model="formData.sampleNatureOther" 
                  placeholder="请输入"
                  clearable
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="检测方法:" prop="testMethod">
                <el-radio-group v-model="formData.testMethod" :disabled="readable">
                  <el-radio-button :value="0" label="由检测方指定" />
                  <el-radio-button :value="1" label="由委托方指定（如委托方未指定，视为同意检测方指定的方法）" />
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">
            5.报告要求
          </el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item label="报告类型:" prop="reportType">
                <el-checkbox-group 
                  v-model="formData.reportType"
                  :disabled="readable"
                  @change="optionChangeMakeOtherRest('reportTypeOther')"
                >
                  <el-checkbox-button :value="0" label="CMA报告" />
                  <el-checkbox-button :value="100" label="CNAS报告" />
                  <el-checkbox-button :value="200" label="科研教学用" />
                  <el-checkbox-button :value="201" label="内部质量控制用" />
                  <el-checkbox-button :value="202" label="其他" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formData?.reportType?.includes(202)">
              <el-form-item label="报告类型(其他):" prop="reportTypeOther">
                <el-input 
                  v-model="formData.reportTypeOther" 
                  placeholder="请输入"
                  clearable
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
            
            <el-col :span="24">
              <el-form-item label="报告形式:" prop="reportStyle">
                <el-checkbox-group v-model="formData.reportStyle" :disabled="readable">
                  <el-checkbox-button :value="0" label="电子报告" />
                  <el-checkbox-button :value="1" label="纸质报告" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="报告形式(数量):" prop="reportCopies" class="inlineElFormItem">
                <span>壹式</span>
                <el-input 
                  v-model="formData.reportCopies" 
                  placeholder="请输入"
                  clearable
                  class="!w-80px marginInput"
                  :disabled="readable"
                />
                <span>份（一次检测任务可出具报告一式{{ formData.reportCopies || '' }}份，若委托方要求按照如下行的格式出具报告，则超出部分按照100元/份加收，复印件按照20元/份加收）</span>
              </el-form-item>
            </el-col>

            
            <el-col :span="24">
              <el-form-item label="报告格式:" prop="reportFormat">
                <el-checkbox-group v-model="formData.reportFormat" :disabled="readable">
                  <el-checkbox-button :value="0" label="由检测方指定" />
                  <el-checkbox-button :value="1" label="由委托方指定" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>

            
            <el-col :span="24">
              <el-form-item label="报告时间:" prop="reportTimeType">
                <el-checkbox-group v-model="formData.reportTimeType" :disabled="readable">
                  <el-checkbox-button :value="0" label="采样完成后" />
                  <el-checkbox-button :value="100" label="送样确认后" />
                  <el-checkbox-button :value="200" label="固定周期（月度、季度、年度）" />
                  <el-checkbox-button :value="300" label="其他" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="报告具体时间:" prop="reportTime" class="inlineElFormItem">
                <el-input 
                  v-model="formData.reportTime" 
                  placeholder="请输入"
                  clearable
                  class="!w-250px marginInput"
                  :disabled="readable"
                />
                <span style="margin-left: 8px;">个工作日</span>
                <!-- <template v-if="formData.reportTimeType.includes(0) || formData.reportTimeType.includes(100)">
                  <el-input 
                    v-model="formData.reportTime" 
                    placeholder="请输入"
                    clearable
                    class="!w-120px marginInput"
                    :disabled="readable"
                  />
                  <span style="margin-left: 8px;">个工作日</span>
                </template>
                <template v-else>
                  <el-input 
                    v-model="formData.reportTime" 
                    placeholder="请输入"
                    clearable
                    class="!w-550px"
                    :disabled="readable"
                  />
                </template> -->
              </el-form-item>
            </el-col>

          </el-row>

          <el-divider content-position="left">
            6.其他信息
          </el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item class="bigFormItem" label="是否接受检测项目分包:" prop="acceptSubcontract">
                <el-radio-group 
                  v-model="formData.acceptSubcontract"
                  :disabled="readable"
                  @change="optionChangeMakeOtherRest('subcontractDetail')"
                >
                  <el-radio-button :value="1" label="是" />
                  <el-radio-button :value="0" label="否" />
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formData.acceptSubcontract === 1">
              <el-form-item label="分包指标:" prop="subcontractDetail">
                <el-input 
                  v-model="formData.subcontractDetail" 
                  placeholder="请输入"
                  clearable
                  class="!w-550px"
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item class="bigFormItem" label="报告是否添加限值:" prop="addLimitToReport">
                <el-radio-group 
                  v-model="formData.addLimitToReport"
                  :disabled="readable"
                  @change="optionChangeMakeOtherRest('reportLimitDetail')"
                >
                  <el-radio-button :value="1" label="是" />
                  <el-radio-button :value="0" label="否" />
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formData.addLimitToReport === 1">
              <el-form-item label="添加限值原因:" prop="reportLimitDetail">
                <el-input 
                  v-model="formData.reportLimitDetail" 
                  placeholder="请输入"
                  clearable
                  class="!w-550px"
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-divider content-position="left">
            7.合同金额总计
          </el-divider>

          <div class="priceBox">
            <template v-if="businessInfo">
              <div class="priceBox-value">
                合同金额总计（含税）  ￥ <span class="yellow-price">{{ businessInfo?.totalPrice }}</span> 元  (大写：<span class="yellow-price">{{ priceToChineseCurrency(businessInfo?.totalPrice || 0) }}</span> ) 
              </div>
            </template>
            <template v-else>
              <el-empty description="请选择报价单" />
            </template>
          </div>

          <el-divider content-position="left">
            8.付款方式
          </el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item label="付款方式:" prop="paymentMethod">
                <el-radio-group 
                  v-model="formData.paymentMethod"
                  :disabled="readable"
                  @change="optionChangeMakeOtherRest('paymentMethodOther')"
                >
                  <el-radio-button :value="0" label="一次性支付：报告签收前完成支付" />
                  <el-radio-button :value="100" label="月度" />
                  <el-radio-button :value="101" label="季度" />
                  <el-radio-button :value="102" label="半年度" />
                  <el-radio-button :value="103" label="年度" />
                  <el-radio-button :value="200" label="其他" />
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="formData.paymentMethod === 200">
              <el-form-item label="付款方式(其他):" prop="paymentMethodOther">
                <el-input 
                  v-model="formData.paymentMethodOther" 
                  placeholder="请输入"
                  clearable
                  class="!w-550px"
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-alert v-if="!inBpmnView" class="marginElAlert" :closable="false" title="注：如实际检测内容发生变化，按照实际工作量参照附件中的价格进行结算。对于附件中未有明确的检测内容，双方以补充协议的方式另行约定。" type="warning" show-icon />
        
          <el-divider content-position="left">
            9.备注
          </el-divider>
          <el-row>
            <el-col :span="24">
              <el-form-item label="备注:" prop="remark">
                <el-input 
                  v-model="formData.remark" 
                  placeholder="请输入"
                  clearable
                  type="textarea"
                  :rows="5"
                  :disabled="readable"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>

      </el-tab-pane>
      <template v-if="action === 'view' && !inBpmnView">
        <el-tab-pane label="审批记录" name="bpmnRecord">
          <el-scrollbar>
            <ProcessInstanceTaskList
              ref="processInstanceTaskListRef"
            />
          </el-scrollbar>
        </el-tab-pane>
      </template>
    </el-tabs>

    <template v-if="chooseBusinessProps.show">
      <ChoosePriceQuoteDialog 
        :title="chooseBusinessProps.title"
        :choosedBusiness="chooseBusinessProps.choosedBusiness"
        @close="handlePriceOrderAction('close')"
        @complete="handleCompletePriceOrder"
      />
    </template>

    <template v-if="chooseInspectedProps.show">
        <ChooseCustomerDialog 
          :title="chooseInspectedProps.title"
          :choosedCustomer="chooseInspectedProps.choosedInspected"
          :canAddCustomer="true"
          @close="handleInspectedAction('close')"
          @complete="handleCompleteChooseInspected"
        />
      </template>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { type FormInstance, type FormRules } from 'element-plus';
import ProcessInstanceTaskList from '@/views/bpm/processInstance/detail/ProcessInstanceTaskList.vue';
import { getProjectTypeOptions } from '@/views/Contract/ContractListManage/config';
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import { cloneDeep, debounce, omit, pick } from 'lodash-es';
import { priceToChineseCurrency } from '@/utils/common';
import ChoosePriceQuoteDialog from '@/views/PriceQuote/PriceRecordList/components/ChoosePriceQuoteDialog/index.vue';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import { getInitFormData, formatResponeData, getCustomerInfo,
  getTestCategoryOptions, getFormRule,
  formatRequestData, disableFormItemByAlteration, isSampleCategoryIncludeOther
} from './config';
import { IFormData } from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view' | 'alterationView' | 'contractAlteration'
  inBpmnView: boolean
  sampleCategoryOptions: any[]
}>();

const router = useRouter();
const message = useMessage();

/** 当前的Tab */
const activeTab = ref('baseDetail')

/** 项目类别 */
const projectTypeOptions = ref<any[]>(getProjectTypeOptions());
/** 关联订单信息 */
const businessInfo = ref<any>(null);
/** 委托方信息 */
const customerInfo = ref<any>(null);

/** 检测类别 */
const testCategoryOptions = ref<any[]>(getTestCategoryOptions())

/** 选择订单弹窗 */
const chooseBusinessProps  = ref<{
  show: boolean
  title: string
  choosedBusiness: any,
}>({
  show: false,
  title: '',
  choosedBusiness: null,
})

/** 选择受检方弹窗 */
const inspectedInfo = ref<any>(null);
const chooseInspectedProps = ref<{
  show: boolean
  title: string
  choosedInspected: any,
}>({
  show: false,
  title: '',
  choosedInspected: null,
});

/** 表单配置 */
const formRef = ref<FormInstance>();
const formData = reactive<IFormData>(getInitFormData());
const formRule = reactive<FormRules<any>>(getFormRule());

/** 流程审批实例 */
const processInstanceTaskListRef = ref<any>(null);

/**
 * @function
 * @desc 针对关联报价订单的操作
 */
const handlePriceOrderAction = (action: 'clear' | 'choose' | 'close' | 'skip') => {
  if (action === 'clear') {
    businessInfo.value = null;
    customerInfo.value = null;
  } else if (action === 'choose') {
    chooseBusinessProps.value = {
      show: true,
      title: '报价单选择',
      choosedBusiness: cloneDeep(businessInfo.value)
    };
  } else if (action === 'close') {
    chooseBusinessProps.value.show = false;
  } else if (action === 'skip') {
    /** 跳转到订单详情 */
    const path = router.resolve({ name: 'PriceCalculator', query: {
      action: 'view',
      formId: businessInfo.value['id']
    } }).href;

    window.open(path, '_blank');
  }
}

/**
 * @function
 * @desc 完成选择报价单
 */
const handleCompletePriceOrder = async (businessInfoValue) => {
  handlePriceOrderAction('close');
  formData.name = businessInfoValue.name;
  businessInfo.value = businessInfoValue;
  customerInfo.value = await getCustomerInfo(businessInfoValue);
}


/**
 * @function
 * @desc 针对选择客户的操作
 */
const handleInspectedAction = (action: 'clear' | 'choose' | 'close') => {
  if (action === 'clear') {
    /** 清空选择的客户 */
    inspectedInfo.value = null;
  } else if (action === 'choose') {
    /** 选择客户 */
    chooseInspectedProps.value = {
      show: true,
      title: '受检单位选择',
      choosedInspected: cloneDeep(inspectedInfo.value)
    };
  } else if (action === 'close') {
    /** 关闭选择客户 */
    chooseInspectedProps.value.show = false;
  }
}

/**
 * @function
 * @desc 完成采样人员选择
 */
const handleCompleteChooseInspected = (choosedInspectedValue) => {
  handleInspectedAction('close');
  inspectedInfo.value = {
    ...choosedInspectedValue
  };
}

/**
 * @function
 * @desc 受检方是否同委托方发生变化
 */
const handleIsInspectedSameCustomerChange = (event: boolean) => {
  if (event) {
    inspectedInfo.value = cloneDeep(customerInfo.value);
    formData.reportTitle = customerInfo?.value?.name;
  } else {
    inspectedInfo.value = null;
    formData.reportTitle= '';
  }
}

/**
 * @function
 * @desc 选项发生变化时，对应的"其他"字段会重置
 */
const optionChangeMakeOtherRest = (fieldName: string) => {
  formData[fieldName] = undefined;
}

/**
 * @function
 * @desc 获取表单数据
 */
const onGetFormData = () => {
  if (!businessInfo) {
    message.warning('请选择关联订单');
    return Promise.reject();
  }

  return new Promise((resolve, reject) => {
    formRef.value?.validate().then(res => {
      const payload = formatRequestData({
        formData: {...cloneDeep(formData)},
        businessInfo: businessInfo.value,
        customerInfo: customerInfo.value,
        inspectedInfo: inspectedInfo.value,
        sampleCategoryOptions: props.sampleCategoryOptions
      });

      resolve(payload);
    })
  });
}

const loadBpmnTasks = (id: string) => {
  if (processInstanceTaskListRef.value) {
    processInstanceTaskListRef.value.onLoadTasks(id);
  }
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async (resData: any) => {
  const { 
    formData: nextFormData, customer: nextCustomer,
    inspected: nextInspected, business: nextBusiness
 } = await formatResponeData({ 
  resData,
  sampleCategoryOptions: props.sampleCategoryOptions
});
  Object.assign(formData, {
    ...nextFormData
  });
  businessInfo.value = nextBusiness;
  customerInfo.value = nextCustomer;
  inspectedInfo.value = nextInspected;

  nextTick(() => {
    const { processInstanceId } = resData;
    loadBpmnTasks(processInstanceId);
  });
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})

onMounted(() => {
  console.log('OK')
  console.log('sampleCategoryOptions', props.sampleCategoryOptions)
})

</script>
<script lang="ts">
export default { name: 'ContractForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>