<template>
  <div class="ContractForm">
    <p class="ContractForm-title" v-if="title">
      {{ title }}
    </p>

    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRule"
      :label-width="160"
      :disabled="readable"
    >
      <div class="form-alert">
        <el-alert :closable="false" title="注意：只能选择已审核通过，并且没有被关联过的报价单" type="warning" show-icon />
      </div>
      
      <el-row :gutter="24">
        <template v-if="action !== 'add'">
          <el-col :span="8">
            <el-form-item label="合同编号:">
              <span class="formBorderBottom">{{ formData.no }}</span>
            </el-form-item>
          </el-col>
        </template>
        <el-col :span="8">
          <el-form-item label="项目名称:" props="name">
            <el-input 
              v-model="formData.name" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="关联报价订单:" prop="name">
            <div class="">
              <template v-if="readable">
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
                    :closable="readable ? false : true"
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
          <el-form-item label="业务员:" prop="ownerUserId">
            <span class="formBorderBottom">{{ businessInfo?.ownerUserName }}</span>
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
          <el-form-item label="受检方是否同委托方:">
            <el-switch
              v-model="formData.isInspectedSameCustomer"
              active-text="同委托方"
              inactive-text="重新选择"
              @change="handleIsInspectedSameCustomerChange"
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
      </el-row>
      

      <el-divider content-position="left">
        2.开票信息  
      </el-divider>
      <el-row>
        <el-col :span="8">
          <el-form-item label="开票信息类型:" props="invoiceType">
            <el-radio-group v-model="formData.invoiceType">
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
        <el-col :span="24" props="serviceType">
          <el-form-item label="服务类型:" >
            <el-radio-group v-model="formData.serviceType">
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
          <el-form-item label="检测类别:" props="testCategory">
            <el-select
              v-model="formData.testCategory"
              placeholder="请选择"
              filterable
              clearable
              class="!w-350px"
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
          <el-form-item label="检测类别(其他):" props="testCategoryOther">
            <el-input 
              v-model="formData.testCategoryOther" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>

        
        
        <el-col :span="24">
          <el-form-item label="样品类别:" props="sampleCategory">
            <el-select
              v-model="formData.sampleCategory"
              placeholder="请选择"
              filterable
              clearable
              class="!w-350px"
            >
              <el-option
                v-for="item in sampleCategoryOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24" v-if="formData.sampleCategory === '其他'">
          <el-form-item label="样品类别(其他):" props="sampleCategoryOther">
            <el-input 
              v-model="formData.sampleCategoryOther" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>

        
        <el-col :span="24">
          <el-form-item label="交付方式:" props="deliveryMethod">
            <el-radio-group v-model="formData.deliveryMethod">
              <el-radio-button :value="0" label="检测方采样" />
              <el-radio-button :value="1" label="委托方寄样" />
              <el-radio-button :value="2" label="委托方送样" />
              <el-radio-button :value="3" label="其他" />
            </el-radio-group>
          </el-form-item>
        </el-col>

        <el-col :span="24" v-if="formData.deliveryMethod === 3">
          <el-form-item label="交付方式(其他):" props="deliveryMethodOther">
            <el-input 
              v-model="formData.deliveryMethodOther" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>

        
        <el-col :span="24">
          <el-form-item label="余样处理:" props="sampleRetention">
            <el-radio-group v-model="formData.sampleRetention">
              <el-radio-button :value="0" label="检测方处理" />
              <el-radio-button :value="1" label="委托方取回" />
              <el-radio-button :value="2" label="其他" />
            </el-radio-group>
          </el-form-item>
        </el-col>

        <el-col :span="24" v-if="formData.sampleRetention === 2">
          <el-form-item label="余样处理(其他):" props="sampleRetentionOther">
            <el-input 
              v-model="formData.sampleRetentionOther" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>
        
        <el-col :span="24">
          <el-form-item label="样品性质:" props="sampleNature">
            <el-radio-group v-model="formData.sampleNature">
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
          <el-form-item label="样品性质(其他):" props="sampleNatureOther">
            <el-input 
              v-model="formData.sampleNatureOther" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="检测方法:" props="testMethod">
            <el-radio-group v-model="formData.testMethod">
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
          <el-form-item label="报告类型:" props="reportType">
            <el-radio-group v-model="formData.reportType">
              <el-radio-button :value="0" label="CMA报告" />
              <el-radio-button :value="100" label="CNAS报告" />
              <el-radio-button :value="200" label="科研教学用" />
              <el-radio-button :value="201" label="内部质量控制用" />
              <el-radio-button :value="202" label="其他" />
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24" v-if="formData.reportType === 202">
          <el-form-item label="报告类型(其他):" props="reportTypeOther">
            <el-input 
              v-model="formData.reportTypeOther" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>

        
        <el-col :span="24">
          <el-form-item label="报告形式:" props="reportStyle">
            <el-radio-group v-model="formData.reportStyle">
              <el-radio-button :value="0" label="电子报告" />
              <el-radio-button :value="1" label="纸质报告" />
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="报告形式(数量):" props="reportCopies">
            <span>壹式</span>
            <el-input 
              v-model="formData.reportCopies" 
              placeholder="请输入"
              clearable
              class="!w-80px marginInput"
            />
            <span>份（一次检测任务可出具报告一式{{ formData.reportCopies || '' }}份，若委托方要求按照如下行的格式出具报告，则超出部分按照100元/份加收，复印件按照20元/份加收）</span>
          </el-form-item>
        </el-col>

        
        <el-col :span="24">
          <el-form-item label="报告格式:" props="reportFormat">
            <el-radio-group v-model="formData.reportFormat">
              <el-radio-button :value="0" label="由检测方指定" />
              <el-radio-button :value="1" label="由委托方指定" />
            </el-radio-group>
          </el-form-item>
        </el-col>

        
        <el-col :span="24">
          <el-form-item label="报告时间:" props="reportTimeType">
            <el-radio-group v-model="formData.reportTimeType">
              <el-radio-button :value="0" label="采样完成" />
              <el-radio-button :value="100" label="送样确认后" />
              <el-radio-button :value="200" label="固定周期（月度、季度、年度）" />
              <el-radio-button :value="300" label="其他" />
            </el-radio-group>
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="报告具体时间:" props="reportTime">
            <el-input 
              v-model="formData.reportTime" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-divider content-position="left">
        6.其他信息
      </el-divider>
      <el-row>
        <el-col :span="24">
          <el-form-item label="是否接受检测项目分包:" props="acceptSubcontract">
            <el-radio-group v-model="formData.acceptSubcontract">
              <el-radio-button :value="1" label="是" />
              <el-radio-button :value="0" label="否" />
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24" v-if="formData.acceptSubcontract === 1">
          <el-form-item label="分包指标:" props="subcontractDetail">
            <el-input 
              v-model="formData.subcontractDetail" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="报告是否添加限值:" props="addLimitToReport">
            <el-radio-group v-model="formData.addLimitToReport">
              <el-radio-button :value="1" label="是" />
              <el-radio-button :value="0" label="否" />
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24" v-if="formData.addLimitToReport === 1">
          <el-form-item label="添加限值原因:" props="reportLimitDetail">
            <el-input 
              v-model="formData.reportLimitDetail" 
              placeholder="请输入"
              clearable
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
          <el-form-item label="付款方式:" props="paymentMethod">
            <el-radio-group v-model="formData.paymentMethod">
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
          <el-form-item label="付款方式(其他):" props="paymentMethodOther">
            <el-input 
              v-model="formData.paymentMethodOther" 
              placeholder="请输入"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-alert :closable="false" title="注：如实际检测内容发生变化，按照实际工作量参照附件中的价格进行结算。对于附件中未有明确的检测内容，双方以补充协议的方式另行约定。" type="warning" show-icon />
    </el-form>









    <!-- <el-divider content-position="left" v-if="false">
      基本信息
    </el-divider>
    <div class="basic-form" v-if="false">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRule"
        :label-width="120"
        :disabled="readable"
      >
        <el-row :gutter="24">
          <template v-if="action !== 'add' && contractInfo">
            <el-col :span="8">
              <el-form-item label="合同编号:" prop="no">
                <span class="formBorderBottom">{{ contractInfo.no }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="合同签约时间:" prop="orderDate">
                <span class="formBorderBottom">{{ contractInfo.orderDateTime }}</span>
              </el-form-item>
            </el-col>
          </template>

          
          <el-col :span="8">
            <el-form-item label="合同单位:" >
              <span class="formBorderBottom">{{ businessInfo?.customerName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系人:" prop="contact">
              <span class="formBorderBottom">{{ businessInfo?.contact }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系方式:" prop="phone">
              <span class="formBorderBottom">{{ businessInfo?.phone }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="业务员:" prop="ownerUserId">
              <span class="formBorderBottom">{{ businessInfo?.ownerUserName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目名称:" prop="name">
              <span class="formBorderBottom">{{ formData?.name }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目所在地:" prop="location">
              <span class="formBorderBottom">{{ businessInfo?.location }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="项目类别:" prop="projectCategory">
              <el-select 
                v-model="formData.projectCategory" 
                clearable class="!w-240px" placeholder="请选择">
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
                start-placeholder="合同开始时间"
                end-placeholder="合同结束时间"
                format="YYYY-MM-DD"
                date-format="YYYY/MM/DD ddd"
                time-format="A hh:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="折扣率(%):" prop="discountPercent">
              <span class="formBorderBottom price-value">{{ businessInfo?.discountPercent }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="人工差旅费(元):" prop="travelPrice">
              <span class="formBorderBottom price-value">{{ businessInfo?.travelPrice }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同金额(元):" prop="phone">
              <span class="formBorderBottom price-value">{{ businessInfo?.totalPrice }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="6">
          <el-col :span="24">
            <el-form-item label="备注:" prop="remark">
              <el-input
                type='textarea'
                :rows="4"
                v-model="formData.remark"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div> -->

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
          @close="handleInspectedAction('close')"
          @complete="handleCompleteChooseInspected"
        />
      </template>
  </div>
</template>
<script lang="ts" setup>
import dayjs from 'dayjs';
import { type FormInstance, type FormRules } from 'element-plus';
import { getProjectTypeOptions } from '@/views/Contract/ContractListManage/config';
import { Plus, Delete, Flag, EditPen, Link } from '@element-plus/icons-vue';
import { cloneDeep, debounce, omit, pick } from 'lodash-es';
import { priceToChineseCurrency } from '@/utils/common';
import ChoosePriceQuoteDialog from '@/views/PriceQuote/PriceRecordList/components/ChoosePriceQuoteDialog/index.vue';
import ChooseCustomerDialog from '@/views/Custom/CustomListManage/components/ChooseCustomerDialog/index.vue';
import { getInitFormData, formatResponeData, getCustomerInfo } from './config';
import { IFormData } from './config';

/** 传递的参数 */
const props = defineProps<{
  readable: boolean
  title: string
  action: 'add' | 'edit' | 'view'
}>();

const router = useRouter();

/** 项目类别 */
const projectTypeOptions = ref<any[]>(getProjectTypeOptions());
/** 关联订单信息 */
const businessInfo = ref<any>(null);
/** 委托方信息 */
const customerInfo = ref<any>(null);
/** 合同固定不变信息 */
const contractInfo = ref<any>(null);

const message = useMessage();

const testCategoryOptions = ref<any[]>([
  '污染源监督性监测',
  '排污单位自行监测',
  '污染源自动监测设施比对监测',
  '土壤和地下水自行监测',
  '自送样监测环境影响评价现状监测',
  '建设项目环境保护验收监测',
  '建设项目施工期监测',
  '土壤污染状况调查监测',
  '危险废物鉴别监测',
  '突发环境事件应急监测',
  '投诉信访监测',
  '环境质量监测',
  '体系监测',
  '其他',
].map(i => ({
  label: i, value: i
})))

const sampleCategoryOptions = ref<any[]>([
  // 水（含大气降水）和废水
  '废水',
  '地下水',
  '地表水',
  '工业循环冷却水及锅炉用水',
  '城镇污水',

  // 土壤和水系沉积物
  '农林土壤/森林土壤',
  '土壤',
  '水系沉积物',

  // 环境空气和废气
  '环境空气',
  '无组织废气',
  '有组织废气',

  '排风罩',

  //固体废物
  '污泥',
  '污染土壤',
  '脱硫石膏',
  '飞灰',
  '金属屑',
  '废盐',
  '其他废催化剂等',

  '城市污泥',
  '电磁辐射',
  '噪声',
  '振动',
  '生活饮用水和水源水',
  '其他'
].map(i => ({
  label: i, value: i
})))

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
const formRule = reactive<FormRules<any>>({
  name: [{  required: true, message: '请输入项目名称', trigger: 'blur' }],
  serviceType: [{  required: true, message: '请选择服务类型', trigger: 'blur' }],
  testMethod: [{  required: true, message: '请选择检测方法', trigger: 'blur' }],
  reportType: [{  required: true, message: '请选择报告类型', trigger: 'blur' }],
  reportTypeOther: [{  required: true, message: '请输入报告类型(其他)', trigger: 'blur' }],
});

/**
 * @function
 * @desc 针对关联报价订单的操作
 */
const handlePriceOrderAction = (action: 'clear' | 'choose' | 'close' | 'skip') => {
  if (action === 'clear') {
    businessInfo.value = null;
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
 * @desc 
 */
const handleIsInspectedSameCustomerChange = (event: boolean) => {
  if (event) {
    inspectedInfo.value = cloneDeep(customerInfo.value);
  } else {
    inspectedInfo.value = null;
  }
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
      const { time } = formData;
      const [ start, end ] = time;
      const payload = {
        ...omit(formData, ['time']),
        startTime: dayjs(start).format('YYYY-MM-DD 00:00:00'),
        endTime: dayjs(end).format('YYYY-MM-DD 23:59:59'),
        ...pick(businessInfo.value, [
          'customerId', 'customerName', 'location',
          'ownerUserId', 'ownerUserName', 'contact', 
          'phone', 'totalPrice',
        ]),
        businessId: businessInfo.value['id'],
        businessName: businessInfo.value['name'],
        orderDate: dayjs().format('YYYY-MM-DD HH:mm:ss')
      };
      
      resolve(payload);
    })
  });
}

/**
 * @function
 * @desc 初始化表单数据
 */
const onInitFormData = async (resData: any) => {
  const { nextFormData, nextBusinessInfo, nextContractInfo } = await formatResponeData(resData);
  Object.assign(formData, {
    ...nextFormData
  });
  businessInfo.value = nextBusinessInfo;
  contractInfo.value = nextContractInfo;
}

defineExpose({
  'onGetFormData': onGetFormData,
  'onInitFormData': onInitFormData
})

</script>
<script lang="ts">
export default { name: 'ContractForm' };
</script>
<style lang="scss" scoped>
@import url('./index.scss');
</style>