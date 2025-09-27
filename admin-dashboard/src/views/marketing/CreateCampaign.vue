<template>
  <div class="create-campaign">
    <div class="page-header">
      <h1>创建营销活动</h1>
      <p>创建和设置各类营销活动，包括满减、折扣、抽奖等</p>
    </div>

    <el-form :model="campaignForm" :rules="formRules" ref="campaignFormRef" label-width="120px">
      <el-row :gutter="20">
        <el-col :span="16">
          <el-card class="form-card">
            <template #header>
              <span>基本信息</span>
            </template>
            
            <el-form-item label="活动名称" prop="name">
              <el-input v-model="campaignForm.name" placeholder="请输入活动名称" />
            </el-form-item>
            
            <el-form-item label="活动类型" prop="type">
              <el-select v-model="campaignForm.type" placeholder="请选择活动类型" style="width: 100%;">
                <el-option label="满减优惠" value="discount" />
                <el-option label="折扣销售" value="sale" />
                <el-option label="积分倍增" value="points" />
                <el-option label="抽奖活动" value="lottery" />
                <el-option label="新人优惠" value="newuser" />
                <el-option label="会员专享" value="member" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="活动描述" prop="description">
              <el-input 
                v-model="campaignForm.description" 
                type="textarea" 
                :rows="3" 
                placeholder="请输入活动描述"
              />
            </el-form-item>
            
            <el-form-item label="活动时间" prop="dateRange">
              <el-date-picker
                v-model="campaignForm.dateRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                style="width: 100%;"
              />
            </el-form-item>
            
            <el-form-item label="目标用户" prop="targetUsers">
              <el-checkbox-group v-model="campaignForm.targetUsers">
                <el-checkbox label="all">全部用户</el-checkbox>
                <el-checkbox label="new">新用户</el-checkbox>
                <el-checkbox label="vip">会员用户</el-checkbox>
                <el-checkbox label="inactive">流失用户</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-card>
          
          <el-card class="form-card" style="margin-top: 20px;">
            <template #header>
              <span>活动规则</span>
            </template>
            
            <el-form-item label="优惠方式" prop="discountType">
              <el-radio-group v-model="campaignForm.discountType">
                <el-radio label="amount">固定金额</el-radio>
                <el-radio label="percent">折扣百分比</el-radio>
                <el-radio label="free">免费送上</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="优惠值" prop="discountValue" v-if="campaignForm.discountType !== 'free'">
              <el-input-number 
                v-model="campaignForm.discountValue" 
                :min="0" 
                :max="campaignForm.discountType === 'percent' ? 100 : 9999"
                style="width: 200px;"
              />
              <span style="margin-left: 10px; color: #606266;">
                {{ campaignForm.discountType === 'percent' ? '%' : '元' }}
              </span>
            </el-form-item>
            
            <el-form-item label="使用条件" prop="conditions">
              <el-input 
                v-model="campaignForm.conditions" 
                placeholder="例如：满100元可用"
              />
            </el-form-item>
            
            <el-form-item label="每人限用" prop="userLimit">
              <el-input-number v-model="campaignForm.userLimit" :min="1" :max="999" style="width: 200px;" />
              <span style="margin-left: 10px; color: #606266;">次</span>
            </el-form-item>
            
            <el-form-item label="总限量" prop="totalLimit">
              <el-input-number v-model="campaignForm.totalLimit" :min="1" style="width: 200px;" />
              <span style="margin-left: 10px; color: #606266;">份</span>
            </el-form-item>
          </el-card>
        </el-col>
        
        <el-col :span="8">
          <el-card class="preview-card">
            <template #header>
              <span>活动预览</span>
            </template>
            
            <div class="campaign-preview">
              <div class="preview-header">
                <h3>{{ campaignForm.name || '活动名称' }}</h3>
                <el-tag :type="getTypeColor(campaignForm.type)">{{ getTypeText(campaignForm.type) }}</el-tag>
              </div>
              
              <div class="preview-content">
                <p>{{ campaignForm.description || '活动描述将在此处显示...' }}</p>
                
                <div class="preview-discount" v-if="campaignForm.discountType && campaignForm.discountValue">
                  <div class="discount-badge">
                    <span class="discount-text">
                      {{ formatDiscountText() }}
                    </span>
                  </div>
                </div>
                
                <div class="preview-conditions" v-if="campaignForm.conditions">
                  <p><strong>使用条件：</strong>{{ campaignForm.conditions }}</p>
                </div>
                
                <div class="preview-limits">
                  <p><strong>限制：</strong>每人限{{ campaignForm.userLimit || 1 }}次，共{{ campaignForm.totalLimit || 100 }}份</p>
                </div>
                
                <div class="preview-time" v-if="campaignForm.dateRange && campaignForm.dateRange.length">
                  <p><strong>有效期：</strong>{{ formatDateRange() }}</p>
                </div>
              </div>
            </div>
          </el-card>
          
          <el-card style="margin-top: 20px;">
            <template #header>
              <span>快速设置</span>
            </template>
            
            <div class="quick-settings">
              <el-button type="primary" @click="loadTemplate('flash')" size="small">限时闪购</el-button>
              <el-button type="success" @click="loadTemplate('newuser')" size="small">新人礼包</el-button>
              <el-button type="warning" @click="loadTemplate('member')" size="small">会员日</el-button>
              <el-button type="info" @click="loadTemplate('festival')" size="small">节日活动</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <div class="form-actions">
        <el-button @click="handleReset">重置</el-button>
        <el-button type="info" @click="handleSaveDraft">保存草稿</el-button>
        <el-button type="success" @click="handlePreview">预览效果</el-button>
        <el-button type="primary" @click="handleSubmit">创建活动</el-button>
      </div>
    </el-form>

    <div class="development-notice">
      <el-alert
        title="功能开发中..."
        type="info"
        description="创建营销活动功能正在开发中，当前为演示界面"
        show-icon
        :closable="false"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

const campaignFormRef = ref()

const campaignForm = reactive({
  name: '',
  type: '',
  description: '',
  dateRange: [],
  targetUsers: ['all'],
  discountType: 'amount',
  discountValue: 0,
  conditions: '',
  userLimit: 1,
  totalLimit: 100
})

const formRules = {
  name: [
    { required: true, message: '请输入活动名称', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择活动类型', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入活动描述', trigger: 'blur' }
  ],
  dateRange: [
    { required: true, message: '请选择活动时间', trigger: 'change' }
  ]
}

const getTypeColor = (type) => {
  const colorMap = {
    discount: 'primary',
    sale: 'success',
    points: 'warning',
    lottery: 'danger',
    newuser: 'info',
    member: 'primary'
  }
  return colorMap[type] || 'info'
}

const getTypeText = (type) => {
  const textMap = {
    discount: '满减优惠',
    sale: '折扣销售',
    points: '积分倍增',
    lottery: '抽奖活动',
    newuser: '新人优惠',
    member: '会员专享'
  }
  return textMap[type] || '选择类型'
}

const formatDiscountText = () => {
  if (!campaignForm.discountType || !campaignForm.discountValue) return ''
  
  if (campaignForm.discountType === 'amount') {
    return `减${campaignForm.discountValue}元`
  } else if (campaignForm.discountType === 'percent') {
    return `${campaignForm.discountValue}折`
  } else if (campaignForm.discountType === 'free') {
    return '免费送'
  }
  return ''
}

const formatDateRange = () => {
  if (!campaignForm.dateRange || campaignForm.dateRange.length < 2) return ''
  const start = new Date(campaignForm.dateRange[0]).toLocaleString('zh-CN')
  const end = new Date(campaignForm.dateRange[1]).toLocaleString('zh-CN')
  return `${start} 至 ${end}`
}

const loadTemplate = (template) => {
  const templates = {
    flash: {
      name: '限时闪购活动',
      type: 'sale',
      description: '24小时限时特价，数量有限，抢完即止！',
      discountType: 'percent',
      discountValue: 50,
      conditions: '限量100件',
      userLimit: 1,
      totalLimit: 100
    },
    newuser: {
      name: '新用户礼包',
      type: 'newuser',
      description: '新用户专享优惠，首单立减，不容错过！',
      discountType: 'amount',
      discountValue: 20,
      conditions: '仅限新用户首单',
      userLimit: 1,
      totalLimit: 1000
    },
    member: {
      name: '会员日活动',
      type: 'member',
      description: '会员专享积分倍增，购物越多赚越多！',
      discountType: 'percent',
      discountValue: 80,
      conditions: '仅限会员用户',
      userLimit: 5,
      totalLimit: 500
    },
    festival: {
      name: '节日狂欢活动',
      type: 'discount',
      description: '节日特惠，满减优惠，多买多省！',
      discountType: 'amount',
      discountValue: 50,
      conditions: '满200元可用',
      userLimit: 3,
      totalLimit: 1000
    }
  }
  
  const selectedTemplate = templates[template]
  if (selectedTemplate) {
    Object.assign(campaignForm, selectedTemplate)
    ElMessage.success(`已加载${selectedTemplate.name}模板`)
  }
}

const handleReset = () => {
  campaignFormRef.value?.resetFields()
  ElMessage.info('表单已重置')
}

const handleSaveDraft = () => {
  ElMessage.info('保存草稿功能开发中...')
}

const handlePreview = () => {
  ElMessage.info('预览效果功能开发中...')
}

const handleSubmit = () => {
  campaignFormRef.value?.validate((valid) => {
    if (valid) {
      ElMessage.success('创建营销活动功能开发中...')
    } else {
      ElMessage.error('请完善表单信息')
    }
  })
}
</script>

<style scoped>
.create-campaign {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 28px;
}

.page-header p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.form-card,
.preview-card {
  border-radius: 8px;
}

.campaign-preview {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.preview-header h3 {
  margin: 0;
  color: white;
  font-size: 18px;
}

.preview-content p {
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.6;
}

.preview-discount {
  text-align: center;
  margin: 20px 0;
}

.discount-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid white;
  border-radius: 50px;
  padding: 10px 20px;
}

.discount-text {
  font-size: 24px;
  font-weight: bold;
  color: white;
}

.preview-conditions,
.preview-limits,
.preview-time {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.3);
}

.preview-conditions p,
.preview-limits p,
.preview-time p {
  margin: 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
}

.quick-settings {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quick-settings .el-button {
  width: 100%;
}

.form-actions {
  text-align: center;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #EBEEF5;
}

.form-actions .el-button {
  margin: 0 10px;
}

.development-notice {
  margin-top: 20px;
}
</style>