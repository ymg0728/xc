<template>
  <div class="order-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>📦 订单管理系统</h1>
          <p>基于微信小程序前台深度分析的完整订单管理功能</p>
        </div>
        <div class="header-actions">
          <el-button type="primary" @click="syncWithFrontend" :loading="syncing">
            <el-icon><Refresh /></el-icon>
            同步前台数据
          </el-button>
          <el-button @click="exportOrders" :loading="exporting">
            <el-icon><Download /></el-icon>
            导出订单
          </el-button>
          <el-button @click="batchOperation" :disabled="selectedOrders.length === 0">
            <el-icon><Operation /></el-icon>
            批量操作({{ selectedOrders.length }})
          </el-button>
        </div>
      </div>
    </div>

    <!-- 实时前台预览区域 -->
    <div class="frontend-preview-section">
      <el-card>
        <template #header>
          <div class="preview-header">
            <span>📱 前台订单状态实时预览</span>
            <el-switch
              v-model="showPreview"
              active-text="显示预览"
              inactive-text="隐藏预览"
            />
          </div>
        </template>
        <div v-show="showPreview" class="frontend-preview">
          <div class="mini-program-simulator">
            <div class="status-tabs-preview">
              <div v-for="tab in frontendStatusTabs" :key="tab.key"
                   class="tab-preview" :class="{ active: tab.key === selectedFrontendTab }">
                <span class="tab-text">{{ tab.name }}</span>
                <span class="tab-count" v-if="tab.count > 0">{{ tab.count }}</span>
              </div>
            </div>
            <div class="orders-preview">
              <div v-for="order in previewOrders.slice(0, 3)" :key="order.id" class="order-card-preview">
                <div class="order-header-preview">
                  <span class="order-status">{{ getStatusText(order.status) }}</span>
                  <span class="order-number">{{ order.orderNumber }}</span>
                </div>
                <div class="order-products-preview">
                  <div v-for="item in order.items?.slice(0, 2)" :key="item.id" class="product-preview">
                    <img :src="item.product?.images?.[0] || '/placeholder.jpg'" class="product-image-mini" />
                    <div class="product-info-mini">
                      <div class="product-name-mini">{{ item.product?.name }}</div>
                      <div class="product-price-mini">¥{{ item.price }} × {{ item.quantity }}</div>
                    </div>
                  </div>
                </div>
                <div class="order-footer-preview">
                  <span class="total-amount">合计: ¥{{ order.totalAmount }}</span>
                  <div class="action-buttons-preview">
                    <span class="btn-preview" v-if="order.status === 'pending_payment'">立即付款</span>
                    <span class="btn-preview" v-if="order.status === 'shipped'">确认收货</span>
                    <span class="btn-preview" v-if="order.status === 'pending_review'">去评价</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 订单状态管理标签 -->
    <div class="status-management-tabs">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange" type="card">
        <el-tab-pane
          v-for="status in orderStatusManagement"
          :key="status.key"
          :name="status.key"
        >
          <template #label>
            <div class="status-tab-label">
              <span class="status-icon">{{ status.icon }}</span>
              <span class="status-text">{{ status.label }}</span>
              <el-badge :value="status.count" :hidden="status.count === 0" class="status-badge" />
            </div>
          </template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-card>
        <div class="search-form">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-input
                v-model="searchParams.keyword"
                placeholder="搜索订单号、用户昵称、商品名称..."
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.paymentMethod" placeholder="支付方式" clearable>
                <el-option label="全部支付方式" value="" />
                <el-option label="微信支付" value="wechat" />
                <el-option label="支付宝" value="alipay" />
                <el-option label="余额支付" value="balance" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.sortBy" placeholder="排序方式">
                <el-option label="创建时间" value="createdAt" />
                <el-option label="更新时间" value="updatedAt" />
                <el-option label="订单金额" value="totalAmount" />
                <el-option label="支付时间" value="paidAt" />
              </el-select>
            </el-col>
            <el-col :span="6">
              <el-date-picker
                v-model="searchParams.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                @change="handleSearch"
              />
            </el-col>
            <el-col :span="4">
              <el-input-number
                v-model="searchParams.minAmount"
                placeholder="最小金额"
                :min="0"
                controls-position="right"
                style="width: 100%"
              />
            </el-col>
          </el-row>
          <div class="search-actions">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 统计信息 -->
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon total">📊</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.totalOrders }}</div>
                <div class="stats-label">总订单数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon revenue">💰</div>
              <div class="stats-info">
                <div class="stats-number">¥{{ formatAmount(stats.totalRevenue) }}</div>
                <div class="stats-label">总收入</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon pending">⏳</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.pendingOrders }}</div>
                <div class="stats-label">待处理订单</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon completed">✅</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.completedOrders }}</div>
                <div class="stats-label">已完成订单</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 订单列表 -->
    <div class="list-section">
      <el-card>
        <template #header>
          <div class="list-header">
            <span>订单列表 ({{ totalCount }})</span>
            <div class="list-actions">
              <el-select v-model="pageSize" @change="handleSizeChange" style="width: 120px;">
                <el-option label="10条/页" :value="10" />
                <el-option label="20条/页" :value="20" />
                <el-option label="50条/页" :value="50" />
                <el-option label="100条/页" :value="100" />
              </el-select>
            </div>
          </div>
        </template>

        <el-table
          v-loading="loading"
          :data="filteredOrders"
          @selection-change="handleSelectionChange"
          stripe
          row-class-name="order-table-row"
          style="width: 100%"
        >
          <el-table-column type="selection" width="55" />

          <el-table-column label="订单信息" min-width="300">
            <template #default="{ row }">
              <div class="order-info-cell">
                <div class="order-header">
                  <div class="order-number">
                    <span class="order-number-text">{{ row.orderNumber }}</span>
                    <el-tag
                      :color="getStatusColor(row.status)"
                      :type="getStatusType(row.status)"
                      size="small"
                      effect="dark"
                    >
                      {{ getStatusText(row.status) }}
                    </el-tag>
                  </div>
                  <div class="order-tags" v-if="row.tags && row.tags.length > 0">
                    <el-tag
                      v-for="tag in row.tags"
                      :key="tag"
                      size="small"
                      type="info"
                      effect="plain"
                    >
                      {{ tag }}
                    </el-tag>
                  </div>
                </div>
                <div class="order-timeline">
                  <div class="timeline-item">
                    <span class="time-label">创建:</span>
                    <span class="time-value">{{ formatDate(row.createdAt) }}</span>
                  </div>
                  <div v-if="row.paidAt" class="timeline-item">
                    <span class="time-label">支付:</span>
                    <span class="time-value">{{ formatDate(row.paidAt) }}</span>
                  </div>
                  <div v-if="row.shippedAt" class="timeline-item">
                    <span class="time-label">发货:</span>
                    <span class="time-value">{{ formatDate(row.shippedAt) }}</span>
                  </div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="用户信息" width="180">
            <template #default="{ row }">
              <div class="user-info-cell">
                <div class="user-avatar">
                  <img v-if="row.user?.avatar" :src="row.user.avatar" :alt="row.user.nickname" />
                  <div v-else class="default-avatar">{{ row.user?.nickname?.charAt(0) || 'U' }}</div>
                </div>
                <div class="user-details">
                  <div class="user-name">{{ row.user?.nickname || '未知用户' }}</div>
                  <div class="user-phone">{{ row.user?.phone || '-' }}</div>
                  <div class="user-id">用户ID: {{ row.userId }}</div>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="商品信息" min-width="280">
            <template #default="{ row }">
              <div class="products-info-cell">
                <div
                  v-for="(item, index) in row.items?.slice(0, 3)"
                  :key="index"
                  class="product-item"
                >
                  <div class="product-image">
                    <img :src="item.product?.images?.[0] || '/placeholder-product.jpg'" :alt="item.product?.name" />
                  </div>
                  <div class="product-details">
                    <div class="product-name" :title="item.product?.name">{{ item.product?.name }}</div>
                    <div class="product-specs">
                      <span v-if="item.selectedColor" class="spec-item">颜色: {{ item.selectedColor }}</span>
                      <span v-if="item.selectedStorage" class="spec-item">存储: {{ item.selectedStorage }}</span>
                      <span v-if="item.selectedMemory" class="spec-item">内存: {{ item.selectedMemory }}</span>
                    </div>
                    <div class="product-quantity-price">
                      <span class="quantity">×{{ item.quantity }}</span>
                      <span class="price">¥{{ item.price }}</span>
                    </div>
                  </div>
                </div>
                <div v-if="row.items?.length > 3" class="more-products">
                  <el-button size="small" text type="primary" @click="viewOrderDetail(row)">
                    +{{ row.items.length - 3 }}个商品 查看全部
                  </el-button>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="订单金额" width="140" sortable="custom">
            <template #default="{ row }">
              <div class="amount-cell">
                <div class="total-amount">¥{{ formatAmount(row.totalAmount) }}</div>
                <div v-if="row.discountAmount > 0" class="discount-amount">
                  优惠: -¥{{ formatAmount(row.discountAmount) }}
                </div>
                <div class="payment-info">
                  <el-icon class="payment-icon">
                    <CreditCard v-if="row.paymentInfo?.paymentMethod === 'wechat'" />
                    <Wallet v-else-if="row.paymentInfo?.paymentMethod === 'alipay'" />
                    <Money v-else />
                  </el-icon>
                  <span>{{ getPaymentMethodText(row.paymentInfo?.paymentMethod) }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="物流信息" width="200">
            <template #default="{ row }">
              <div v-if="row.status === 'shipped' && row.logistics?.trackingNumber" class="logistics-info">
                <div class="logistics-company">
                  <el-icon><Van /></el-icon>
                  {{ row.logistics.companyName || '未知物流' }}
                </div>
                <div class="tracking-number">{{ row.logistics.trackingNumber }}</div>
                <div class="logistics-status">
                  <el-tag size="small" :type="getLogisticsStatusType(row.logistics.status)">
                    {{ getLogisticsStatusText(row.logistics.status) }}
                  </el-tag>
                </div>
              </div>
              <div v-else class="no-logistics">
                <span v-if="['pending_payment', 'pending_shipment'].includes(row.status)">待发货</span>
                <span v-else>无物流信息</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="收货信息" min-width="200">
            <template #default="{ row }">
              <div v-if="row.shippingAddress" class="shipping-info">
                <div class="recipient-info">
                  <span class="recipient-name">{{ row.shippingAddress.name }}</span>
                  <span class="recipient-phone">{{ row.shippingAddress.phone }}</span>
                </div>
                <div class="address-info">
                  <div class="address-text" :title="row.shippingAddress.fullAddress">
                    {{ row.shippingAddress.fullAddress }}
                  </div>
                </div>
              </div>
              <span v-else class="no-address">暂无收货信息</span>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <div class="action-buttons">
                <el-button size="small" type="primary" @click="viewOrderDetail(row)">
                  <el-icon><View /></el-icon>
                  详情
                </el-button>

                <!-- 基于订单状态的动态操作按钮 -->
                <template v-if="row.status === 'pending_payment'">
                  <el-button size="small" type="warning" @click="handleModifyPrice(row)">
                    <el-icon><Edit /></el-icon>
                    改价
                  </el-button>
                  <el-button size="small" type="danger" @click="handleCancelOrder(row)">
                    <el-icon><Close /></el-icon>
                    取消
                  </el-button>
                </template>

                <template v-else-if="row.status === 'pending_shipment'">
                  <el-button size="small" type="success" @click="handleShipOrder(row)">
                    <el-icon><Truck /></el-icon>
                    发货
                  </el-button>
                  <el-dropdown @command="(cmd) => handleSecondaryAction(cmd, row)">
                    <el-button size="small">
                      更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item command="modify_address">
                          <el-icon><Location /></el-icon>修改地址
                        </el-dropdown-item>
                        <el-dropdown-item command="cancel" class="danger">
                          <el-icon><Close /></el-icon>取消订单
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </template>

                <template v-else-if="row.status === 'shipped'">
                  <el-button size="small" type="info" @click="handleTrackOrder(row)">
                    <el-icon><View /></el-icon>
                    跟踪
                  </el-button>
                  <el-button size="small" type="success" @click="handleConfirmDelivery(row)">
                    <el-icon><Check /></el-icon>
                    确认送达
                  </el-button>
                </template>

                <template v-else-if="row.status === 'pending_review'">
                  <el-button size="small" type="warning" @click="handleRemindReview(row)">
                    <el-icon><ChatDotRound /></el-icon>
                    提醒评价
                  </el-button>
                  <el-button size="small" type="success" @click="handleCompleteOrder(row)">
                    <el-icon><CircleCheck /></el-icon>
                    完成
                  </el-button>
                </template>

                <template v-else-if="row.status === 'completed'">
                  <el-button size="small" type="info" @click="handleViewReview(row)">
                    <el-icon><Star /></el-icon>
                    评价
                  </el-button>
                  <el-button size="small" type="warning" @click="handleAfterSale(row)">
                    <el-icon><Service /></el-icon>
                    售后
                  </el-button>
                </template>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="totalCount"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 批量操作对话框 -->
    <el-dialog
      v-model="showBatchDialog"
      title="批量操作"
      width="500px"
    >
      <div class="batch-operations">
        <el-form label-width="100px">
          <el-form-item label="操作类型">
            <el-select v-model="batchAction" placeholder="选择批量操作">
              <el-option label="批量确认" value="confirm" />
              <el-option label="批量发货" value="ship" />
              <el-option label="批量取消" value="cancel" />
              <el-option label="导出选中" value="export" />
            </el-select>
          </el-form-item>

          <div class="selected-orders-info">
            <p>已选择 {{ selectedOrders.length }} 个订单</p>
            <p>总金额: ¥{{ calculateSelectedTotal() }}</p>
          </div>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="showBatchDialog = false">取消</el-button>
        <el-button type="primary" @click="executeBatchOperation" :loading="batchProcessing">
          执行操作
        </el-button>
      </template>
    </el-dialog>

    <!-- 发货对话框 -->
    <el-dialog
      v-model="showShipDialog"
      title="订单发货"
      width="600px"
    >
      <el-form ref="shipFormRef" :model="shipForm" :rules="shipRules" label-width="100px">
        <el-form-item label="物流公司" prop="logisticsCompany">
          <el-select v-model="shipForm.logisticsCompany" placeholder="选择物流公司">
            <el-option label="顺丰速运" value="shunfeng" />
            <el-option label="圆通速递" value="yuantong" />
            <el-option label="中通快递" value="zhongtong" />
            <el-option label="申通快递" value="shentong" />
            <el-option label="韵达速递" value="yunda" />
            <el-option label="邮政EMS" value="ems" />
            <el-option label="京东物流" value="jd" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="快递单号" prop="trackingNumber">
          <el-input v-model="shipForm.trackingNumber" placeholder="请输入快递单号" />
        </el-form-item>

        <el-form-item label="发货备注">
          <el-input
            v-model="shipForm.remark"
            type="textarea"
            placeholder="发货备注（可选）"
            :rows="3"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showShipDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmShip" :loading="shipping">
          确认发货
        </el-button>
      </template>
    </el-dialog>

    <!-- 售后管理对话框 -->
    <el-dialog
      v-model="showAfterSaleDialog"
      title="售后管理"
      width="80%"
      :close-on-click-modal="false"
    >
      <div v-if="currentAfterSaleOrder" class="after-sale-content">
        <!-- 订单基本信息 -->
        <el-card class="order-basic-info" style="margin-bottom: 20px;">
          <template #header>
            <span>📦 订单基本信息</span>
          </template>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="info-item">
                <span class="label">订单号：</span>
                <span class="value">{{ currentAfterSaleOrder.orderNumber }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">订单金额：</span>
                <span class="value">¥{{ currentAfterSaleOrder.totalAmount }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">订单状态：</span>
                <el-tag :type="getStatusType(currentAfterSaleOrder.status)">
                  {{ getStatusText(currentAfterSaleOrder.status) }}
                </el-tag>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">用户：</span>
                <span class="value">{{ currentAfterSaleOrder.user?.nickname }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">联系电话：</span>
                <span class="value">{{ currentAfterSaleOrder.user?.phone }}</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="info-item">
                <span class="label">下单时间：</span>
                <span class="value">{{ formatDate(currentAfterSaleOrder.createdAt) }}</span>
              </div>
            </el-col>
          </el-row>
        </el-card>

        <!-- 售后记录列表 -->
        <el-card style="margin-bottom: 20px;">
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span>🔧 售后记录</span>
              <el-button size="small" type="primary" @click="showNewAfterSaleForm = true">
                新建售后
              </el-button>
            </div>
          </template>

          <div v-if="afterSaleRecords.length === 0" class="no-after-sale">
            <el-empty description="暂无售后记录" />
          </div>

          <div v-else class="after-sale-list">
            <div v-for="record in afterSaleRecords" :key="record.id" class="after-sale-item">
              <div class="after-sale-header">
                <div class="after-sale-type">
                  <el-tag :type="record.type === 'refund' ? 'warning' : 'info'">
                    {{ record.type === 'refund' ? '退款申请' : record.type === 'exchange' ? '换货申请' : '维修申请' }}
                  </el-tag>
                  <span class="after-sale-time">{{ formatDate(record.createdAt) }}</span>
                </div>
                <div class="after-sale-status">
                  <el-tag :type="getAfterSaleStatusType(record.status)">
                    {{ getAfterSaleStatusText(record.status) }}
                  </el-tag>
                </div>
              </div>

              <div class="after-sale-details">
                <div class="detail-row">
                  <span class="detail-label">原因：</span>
                  <span class="detail-value">{{ record.reason }}</span>
                </div>
                <div v-if="record.amount" class="detail-row">
                  <span class="detail-label">金额：</span>
                  <span class="detail-value">¥{{ record.amount }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">描述：</span>
                  <span class="detail-value">{{ record.description }}</span>
                </div>
                <div v-if="record.handlerName" class="detail-row">
                  <span class="detail-label">处理人：</span>
                  <span class="detail-value">{{ record.handlerName }}</span>
                </div>
              </div>

              <div v-if="record.customerMessage" class="customer-message">
                <div class="message-header">👤 用户留言：</div>
                <div class="message-content">{{ record.customerMessage }}</div>
              </div>

              <div v-if="record.merchantReply" class="merchant-reply">
                <div class="message-header">🏪 商家回复：</div>
                <div class="message-content">{{ record.merchantReply }}</div>
              </div>

              <div class="after-sale-actions">
                <el-button size="small" @click="approveAfterSale(record)"
                          v-if="record.status === 'processing'" type="success">
                  同意
                </el-button>
                <el-button size="small" @click="rejectAfterSale(record)"
                          v-if="record.status === 'processing'" type="danger">
                  拒绝
                </el-button>
                <el-button size="small" @click="replyAfterSale(record)" type="primary">
                  回复
                </el-button>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 新建售后表单 -->
        <el-card v-if="showNewAfterSaleForm">
          <template #header>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span>➕ 新建售后</span>
              <el-button size="small" @click="showNewAfterSaleForm = false">关闭</el-button>
            </div>
          </template>

          <el-form ref="afterSaleFormRef" :model="afterSaleForm" :rules="afterSaleRules" label-width="100px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="处理方式" prop="action">
                  <el-select v-model="afterSaleForm.action" placeholder="选择处理方式">
                    <el-option label="全额退款" value="full_refund" />
                    <el-option label="部分退款" value="partial_refund" />
                    <el-option label="换货处理" value="exchange" />
                    <el-option label="维修处理" value="repair" />
                    <el-option label="拒绝申请" value="reject" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="afterSaleForm.action.includes('refund')">
                <el-form-item label="退款金额">
                  <el-input-number
                    v-model="afterSaleForm.refundAmount"
                    :min="0"
                    :max="currentAfterSaleOrder.totalAmount"
                    :step="0.01"
                    :precision="2"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="处理原因" prop="reason">
              <el-input v-model="afterSaleForm.reason" placeholder="请输入处理原因" />
            </el-form-item>

            <el-form-item label="备注说明">
              <el-input
                v-model="afterSaleForm.remark"
                type="textarea"
                :rows="3"
                placeholder="请输入备注说明（可选）"
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="processAfterSale" :loading="processing">
                提交处理
              </el-button>
              <el-button @click="resetAfterSaleForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <template #footer>
        <el-button @click="showAfterSaleDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Download, Operation, Refresh, Search, View, ArrowDown, Check, Truck, Box,
  Printer, Location, Close, Edit, CreditCard, Wallet, Money, Van,
  ChatDotRound, CircleCheck, Star, Service
} from '@element-plus/icons-vue'
import api from '@/utils/api'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const syncing = ref(false)
const exporting = ref(false)
const batchProcessing = ref(false)
const shipping = ref(false)
const orders = ref([])
const selectedOrders = ref([])
const activeTab = ref('all')
const selectedFrontendTab = ref('all')
const showPreview = ref(true)
const previewOrders = ref([])
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 模拟完整的订单数据（基于前台分析的真实数据结构）
const mockOrdersData = ref([
  {
    id: 'ORD001',
    orderNumber: '202312250001',
    status: 'pending_payment',
    userId: 'u001',
    user: {
      id: 'u001',
      nickname: '张小明',
      avatar: 'https://example.com/avatar1.jpg',
      phone: '138****5678'
    },
    items: [
      {
        id: 'item001',
        productId: 'p001',
        product: {
          id: 'p001',
          name: 'iPhone 15 Pro Max 256GB 深空黑',
          images: ['https://example.com/iphone.jpg'],
          brand: 'Apple'
        },
        skuId: 'sku001',
        quantity: 1,
        price: 9999,
        selectedColor: '深空黑',
        selectedStorage: '256GB'
      }
    ],
    paymentInfo: {
      paymentMethod: 'wechat',
      totalAmount: 9999,
      discountAmount: 100,
      shippingFee: 0,
      actualAmount: 9899
    },
    shippingAddress: {
      id: 'addr001',
      name: '张小明',
      phone: '13812345678',
      province: '广东省',
      city: '深圳市',
      district: '南山区',
      detail: '科技园南区腾讯大厦',
      fullAddress: '广东省深圳市南山区科技园南区腾讯大厦'
    },
    logistics: {
      company: '',
      trackingNumber: '',
      status: 'pending',
      updates: []
    },
    timeline: [
      {
        status: 'created',
        time: '2023-12-25 10:30:00',
        description: '订单创建成功'
      }
    ],
    createdAt: '2023-12-25 10:30:00',
    updatedAt: '2023-12-25 10:30:00',
    totalAmount: 9899,
    discountAmount: 100,
    remark: '请尽快发货',
    tags: ['新用户', '首单']
  },
  {
    id: 'ORD002',
    orderNumber: '202312250002',
    status: 'pending_shipment',
    userId: 'u002',
    user: {
      id: 'u002',
      nickname: '李小红',
      avatar: 'https://example.com/avatar2.jpg',
      phone: '139****6789'
    },
    items: [
      {
        id: 'item002',
        productId: 'p002',
        product: {
          id: 'p002',
          name: 'MacBook Pro 14英寸 M3 芯片',
          images: ['https://example.com/macbook.jpg'],
          brand: 'Apple'
        },
        skuId: 'sku002',
        quantity: 1,
        price: 14999,
        selectedColor: '深空灰',
        selectedMemory: '16GB',
        selectedStorage: '512GB'
      }
    ],
    paymentInfo: {
      paymentMethod: 'alipay',
      totalAmount: 14999,
      discountAmount: 0,
      shippingFee: 0,
      actualAmount: 14999
    },
    shippingAddress: {
      id: 'addr002',
      name: '李小红',
      phone: '13923456789',
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      detail: '建国门外大街1号',
      fullAddress: '北京市朝阳区建国门外大街1号'
    },
    logistics: {
      company: '',
      trackingNumber: '',
      status: 'pending',
      updates: []
    },
    timeline: [
      {
        status: 'created',
        time: '2023-12-25 11:30:00',
        description: '订单创建成功'
      },
      {
        status: 'paid',
        time: '2023-12-25 11:35:00',
        description: '支付成功'
      }
    ],
    createdAt: '2023-12-25 11:30:00',
    paidAt: '2023-12-25 11:35:00',
    updatedAt: '2023-12-25 11:35:00',
    totalAmount: 14999,
    discountAmount: 0,
    remark: '',
    tags: ['VIP用户']
  },
  {
    id: 'ORD003',
    orderNumber: '202312250003',
    status: 'shipped',
    userId: 'u003',
    user: {
      id: 'u003',
      nickname: '王大力',
      avatar: 'https://example.com/avatar3.jpg',
      phone: '137****7890'
    },
    items: [
      {
        id: 'item003',
        productId: 'p003',
        product: {
          id: 'p003',
          name: 'AirPods Pro 2代',
          images: ['https://example.com/airpods.jpg'],
          brand: 'Apple'
        },
        skuId: 'sku003',
        quantity: 2,
        price: 1899,
        selectedColor: '白色'
      }
    ],
    paymentInfo: {
      paymentMethod: 'wechat',
      totalAmount: 3798,
      discountAmount: 200,
      shippingFee: 0,
      actualAmount: 3598
    },
    shippingAddress: {
      id: 'addr003',
      name: '王大力',
      phone: '13734567890',
      province: '上海市',
      city: '上海市',
      district: '浦东新区',
      detail: '陆家嘴金融贸易区世纪大道100号',
      fullAddress: '上海市浦东新区陆家嘴金融贸易区世纪大道100号'
    },
    logistics: {
      company: 'shunfeng',
      companyName: '顺丰速运',
      trackingNumber: 'SF1234567890',
      status: 'in_transit',
      updates: [
        {
          time: '2023-12-25 15:00:00',
          status: 'picked_up',
          description: '快件已被顺丰速运收取'
        },
        {
          time: '2023-12-25 18:00:00',
          status: 'in_transit',
          description: '快件在顺丰深圳中转场，准备发往下一站'
        }
      ]
    },
    timeline: [
      {
        status: 'created',
        time: '2023-12-25 12:30:00',
        description: '订单创建成功'
      },
      {
        status: 'paid',
        time: '2023-12-25 12:35:00',
        description: '支付成功'
      },
      {
        status: 'shipped',
        time: '2023-12-25 15:00:00',
        description: '商品已发货'
      }
    ],
    createdAt: '2023-12-25 12:30:00',
    paidAt: '2023-12-25 12:35:00',
    shippedAt: '2023-12-25 15:00:00',
    updatedAt: '2023-12-25 18:00:00',
    totalAmount: 3598,
    discountAmount: 200,
    remark: '尽快发货，谢谢！',
    tags: ['快速发货']
  }
])

// 基于前台分析的订单状态配置（完全匹配微信小程序前台）
const frontendStatusTabs = ref([
  { key: 'all', name: '全部', count: 0 },
  { key: 'pending_payment', name: '待付款', count: 2 },
  { key: 'pending_shipment', name: '待发货', count: 1 },
  { key: 'shipped', name: '待收货', count: 3 },
  { key: 'pending_review', name: '待评价', count: 1 },
  { key: 'completed', name: '已完成', count: 5 }
])

// 后台管理状态配置
const orderStatusManagement = ref([
  { key: 'all', label: '全部订单', icon: '📊', count: 0, color: '#606266' },
  { key: 'pending_payment', label: '待付款', icon: '💰', count: 0, color: '#E6A23C' },
  { key: 'pending_shipment', label: '待发货', icon: '📦', count: 0, color: '#409EFF' },
  { key: 'shipped', label: '已发货', icon: '🚚', count: 0, color: '#67C23A' },
  { key: 'pending_review', label: '待评价', icon: '⭐', count: 0, color: '#F56C6C' },
  { key: 'completed', label: '已完成', icon: '✅', count: 0, color: '#67C23A' },
  { key: 'cancelled', label: '已取消', icon: '❌', count: 0, color: '#909399' },
  { key: 'refunded', label: '退款/售后', icon: '💸', count: 0, color: '#F56C6C' }
])

// 搜索参数
const searchParams = reactive({
  keyword: '',
  paymentMethod: '',
  sortBy: 'createdAt',
  dateRange: [],
  minAmount: null
})

// 统计数据
const stats = ref({
  totalOrders: 0,
  totalRevenue: 0,
  pendingOrders: 0,
  completedOrders: 0
})

// 批量操作相关
const showBatchDialog = ref(false)
const batchAction = ref('')

// 发货相关
const showShipDialog = ref(false)
const currentShippingOrder = ref(null)
const shipForm = reactive({
  logisticsCompany: '',
  trackingNumber: '',
  remark: ''
})

// 售后相关
const showAfterSaleDialog = ref(false)
const currentAfterSaleOrder = ref(null)
const afterSaleRecords = ref([])
const showNewAfterSaleForm = ref(false)
const processing = ref(false)
const afterSaleForm = reactive({
  action: '',
  refundAmount: 0,
  reason: '',
  remark: ''
})

const afterSaleRules = {
  action: [
    { required: true, message: '请选择处理方式', trigger: 'change' }
  ],
  reason: [
    { required: true, message: '请输入处理原因', trigger: 'blur' }
  ]
}

const shipRules = {
  logisticsCompany: [
    { required: true, message: '请选择物流公司', trigger: 'change' }
  ],
  trackingNumber: [
    { required: true, message: '请输入快递单号', trigger: 'blur' }
  ]
}

// 方法
// 计算属性 - 筛选后的订单列表
const filteredOrders = computed(() => {
  let filtered = orders.value

  // 按状态筛选
  if (activeTab.value !== 'all') {
    filtered = filtered.filter(order => order.status === activeTab.value)
  }

  // 按关键词搜索
  if (searchParams.keyword) {
    const keyword = searchParams.keyword.toLowerCase()
    filtered = filtered.filter(order =>
      order.orderNumber.toLowerCase().includes(keyword) ||
      order.user?.nickname?.toLowerCase().includes(keyword) ||
      order.items?.some(item =>
        item.product?.name?.toLowerCase().includes(keyword)
      )
    )
  }

  // 按支付方式筛选
  if (searchParams.paymentMethod) {
    filtered = filtered.filter(order =>
      order.paymentInfo?.paymentMethod === searchParams.paymentMethod
    )
  }

  // 按金额筛选
  if (searchParams.minAmount !== null && searchParams.minAmount > 0) {
    filtered = filtered.filter(order =>
      parseFloat(order.totalAmount) >= searchParams.minAmount
    )
  }

  // 按日期范围筛选
  if (searchParams.dateRange && searchParams.dateRange.length === 2) {
    const [startDate, endDate] = searchParams.dateRange
    filtered = filtered.filter(order => {
      const orderDate = order.createdAt.split(' ')[0] // 获取日期部分
      return orderDate >= startDate && orderDate <= endDate
    })
  }

  return filtered
})

const loadOrders = async () => {
  loading.value = true
  try {
    // 模拟加载数据，实际情况下从 API 获取
    await new Promise(resolve => setTimeout(resolve, 500)) // 模拟网络延迟

    orders.value = [...mockOrdersData.value]
    previewOrders.value = [...mockOrdersData.value]
    totalCount.value = orders.value.length

    updateStatusCounts()

    ElMessage.success(`加载了 ${orders.value.length} 个订单`)
  } catch (error) {
    console.error('加载订单失败:', error)
    ElMessage.error('加载订单失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async () => {
  try {
    const response = await api.get('/admin/orders/stats')
    if (response.success) {
      stats.value = response.data.stats
      // 更新状态计数
      orderStatuses.value.forEach(status => {
        if (status.key === 'all') {
          status.count = response.data.stats.totalOrders
        } else {
          status.count = response.data.statusCounts[status.key] || 0
        }
      })
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const handleTabChange = (tabName) => {
  activeTab.value = tabName
  currentPage.value = 1
  loadOrders()
}

const handleSearch = () => {
  currentPage.value = 1
  loadOrders()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    paymentMethod: '',
    sortBy: 'createdAt',
    dateRange: [],
    minAmount: null
  })
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedOrders.value = selection
}

// 查看订单详情
const viewOrderDetail = (order) => {
  router.push(`/dashboard/orders/${order.id}`)
}

// 新增的订单操作方法
// 修改价格
const handleModifyPrice = async (order) => {
  try {
    const { value: newPrice } = await ElMessageBox.prompt(
      `当前订单金额: ¥${order.totalAmount}`,
      `修改订单 ${order.orderNumber} 价格`,
      {
        confirmButtonText: '确认修改',
        cancelButtonText: '取消',
        inputType: 'number',
        inputValue: order.totalAmount,
        inputPlaceholder: '请输入新价格',
        inputValidator: (value) => {
          if (!value || parseFloat(value) <= 0) {
            return '请输入正确的价格'
          }
          return true
        }
      }
    )

    if (newPrice) {
      order.totalAmount = parseFloat(newPrice)
      order.paymentInfo.actualAmount = parseFloat(newPrice)
      ElMessage.success('价格修改成功')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('价格修改失败')
    }
  }
}

// 取消订单
const handleCancelOrder = async (order) => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请输入取消原因:',
      `取消订单 ${order.orderNumber}`,
      {
        confirmButtonText: '确认取消',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入取消原因...'
      }
    )

    order.status = 'cancelled'
    order.timeline.push({
      status: 'cancelled',
      time: new Date().toLocaleString(),
      description: `订单已取消: ${reason || '管理员取消'}`
    })

    updateStatusCounts()
    ElMessage.success('订单取消成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('取消订单失败')
    }
  }
}

// 订单发货
const handleShipOrder = (order) => {
  currentShippingOrder.value = order
  Object.assign(shipForm, {
    logisticsCompany: '',
    trackingNumber: '',
    remark: ''
  })
  showShipDialog.value = true
}

// 跟踪订单
const handleTrackOrder = (order) => {
  if (order.logistics?.trackingNumber) {
    ElMessageBox.alert(
      `
        物流公司: ${order.logistics.companyName}\n
        快递单号: ${order.logistics.trackingNumber}\n
        状态: ${getLogisticsStatusText(order.logistics.status)}\n
        最新更新: ${order.logistics.updates?.[order.logistics.updates.length - 1]?.description || '暂无更新'}
      `,
      `物流跟踪 - ${order.orderNumber}`,
      {
        confirmButtonText: '知道了'
      }
    )
  } else {
    ElMessage.warning('该订单尚未发货')
  }
}

// 确认送达
const handleConfirmDelivery = async (order) => {
  try {
    await ElMessageBox.confirm(
      `确认订单"${order.orderNumber}"已送达吗？`,
      '确认送达',
      {
        confirmButtonText: '确认送达',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    order.status = 'pending_review'
    order.deliveredAt = new Date().toLocaleString()
    order.timeline.push({
      status: 'delivered',
      time: order.deliveredAt,
      description: '订单已送达，等待用户评价'
    })

    updateStatusCounts()
    ElMessage.success('确认送达成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('确认送达失败')
    }
  }
}

// 提醒评价
const handleRemindReview = async (order) => {
  ElMessage.success('已发送评价提醒通知给用户')
}

// 完成订单
const handleCompleteOrder = async (order) => {
  try {
    await ElMessageBox.confirm(
      `确认完成订单"${order.orderNumber}"吗？`,
      '完成订单',
      {
        confirmButtonText: '确认完成',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    order.status = 'completed'
    order.completedAt = new Date().toLocaleString()
    order.timeline.push({
      status: 'completed',
      time: order.completedAt,
      description: '订单已完成'
    })

    updateStatusCounts()
    ElMessage.success('订单完成成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('完成订单失败')
    }
  }
}

// 查看评价
const handleViewReview = (order) => {
  try {
    // 模拟获取评价数据
    const reviewData = {
      orderId: order.id,
      orderNumber: order.orderNumber,
      reviews: [
        {
          id: 'review001',
          productId: order.items[0]?.productId,
          productName: order.items[0]?.product?.name,
          userId: order.userId,
          userName: order.user?.nickname,
          rating: 5,
          content: '商品质量很好，物流也很快，非常满意！',
          images: ['https://example.com/review1.jpg', 'https://example.com/review2.jpg'],
          createdAt: '2023-12-26 14:30:00',
          isAnonymous: false,
          merchantReply: {
            content: '感谢您的好评，我们会继续努力提供更好的服务！',
            createdAt: '2023-12-26 16:00:00'
          }
        }
      ],
      overallRating: 5,
      totalReviews: 1
    }

    // 构建评价详情显示内容
    const reviewDetails = reviewData.reviews.map(review => {
      let content = `
【商品】${review.productName}
【评分】${'⭐'.repeat(review.rating)}(${review.rating}/5)
【评价】${review.content}
【评价人】${review.isAnonymous ? '匿名用户' : review.userName}
【时间】${review.createdAt}`

      if (review.images && review.images.length > 0) {
        content += `\n【图片】共${review.images.length}张评价图片`
      }

      if (review.merchantReply) {
        content += `\n\n【商家回复】\n${review.merchantReply.content}\n【回复时间】${review.merchantReply.createdAt}`
      }

      return content
    }).join('\n\n' + '='.repeat(50) + '\n\n')

    ElMessageBox.alert(
      reviewDetails,
      `订单评价详情 - ${order.orderNumber}`,
      {
        confirmButtonText: '知道了',
        customClass: 'review-detail-dialog',
        dangerouslyUseHTMLString: false
      }
    )
  } catch (error) {
    console.error('查看评价失败:', error)
    ElMessage.error('查看评价失败')
  }
}

// 售后处理
const handleAfterSale = (order) => {
  try {
    // 打开售后管理对话框
    showAfterSaleDialog.value = true
    currentAfterSaleOrder.value = order

    // 模拟获取售后记录
    afterSaleRecords.value = [
      {
        id: 'as001',
        type: 'refund',
        reason: '商品质量问题',
        status: 'processing',
        amount: order.totalAmount * 0.5,
        description: '商品包装破损，申请部分退款',
        images: ['https://example.com/damage1.jpg'],
        createdAt: '2023-12-26 10:00:00',
        updatedAt: '2023-12-26 14:00:00',
        handlerName: '客服小王',
        customerMessage: '收到商品发现包装有破损，但商品本身没问题，申请部分退款',
        merchantReply: '我们已经收到您的申请，正在处理中，会在2个工作日内给您答复'
      }
    ]

    // 重置售后表单
    Object.assign(afterSaleForm, {
      action: '',
      refundAmount: 0,
      reason: '',
      remark: ''
    })
  } catch (error) {
    console.error('打开售后管理失败:', error)
    ElMessage.error('打开售后管理失败')
  }
}

// 处理次要操作
const handleSecondaryAction = (command, order) => {
  switch (command) {
    case 'modify_address':
      handleModifyAddress(order)
      break
    case 'cancel':
      handleCancelOrder(order)
      break
    default:
      ElMessage.warning('该功能暂时不支持')
  }
}

// 修改收货地址
const handleModifyAddress = async (order) => {
  try {
    // 检查订单状态
    if (!['pending_payment', 'pending_shipment'].includes(order.status)) {
      ElMessage.warning('当前订单状态不支持修改地址')
      return
    }

    const currentAddress = order.shippingAddress
    const addressForm = {
      name: currentAddress?.name || '',
      phone: currentAddress?.phone || '',
      province: currentAddress?.province || '',
      city: currentAddress?.city || '',
      district: currentAddress?.district || '',
      detail: currentAddress?.detail || ''
    }

    // 构建表单HTML
    const formHtml = `
      <div style="text-align: left; padding: 10px 0;">
        <p><strong>收货人：</strong></p>
        <input id="addr-name" type="text" value="${addressForm.name}" placeholder="请输入收货人姓名" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 4px;" />

        <p><strong>联系电话：</strong></p>
        <input id="addr-phone" type="text" value="${addressForm.phone}" placeholder="请输入联系电话" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 4px;" />

        <p><strong>省市区：</strong></p>
        <div style="display: flex; gap: 5px; margin-bottom: 10px;">
          <input id="addr-province" type="text" value="${addressForm.province}" placeholder="省" style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
          <input id="addr-city" type="text" value="${addressForm.city}" placeholder="市" style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
          <input id="addr-district" type="text" value="${addressForm.district}" placeholder="区" style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px;" />
        </div>

        <p><strong>详细地址：</strong></p>
        <textarea id="addr-detail" placeholder="请输入详细地址" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; resize: vertical; min-height: 60px;">${addressForm.detail}</textarea>
      </div>
    `

    await ElMessageBox({
      title: `修改收货地址 - ${order.orderNumber}`,
      message: formHtml,
      showCancelButton: true,
      confirmButtonText: '确认修改',
      cancelButtonText: '取消',
      beforeClose: (action, instance, done) => {
        if (action === 'confirm') {
          // 获取表单数据
          const newName = document.getElementById('addr-name')?.value || ''
          const newPhone = document.getElementById('addr-phone')?.value || ''
          const newProvince = document.getElementById('addr-province')?.value || ''
          const newCity = document.getElementById('addr-city')?.value || ''
          const newDistrict = document.getElementById('addr-district')?.value || ''
          const newDetail = document.getElementById('addr-detail')?.value || ''

          // 验证必填字段
          if (!newName.trim() || !newPhone.trim() || !newProvince.trim() || !newCity.trim() || !newDetail.trim()) {
            ElMessage.error('请填写完整的地址信息')
            return
          }

          // 电话号码格式验证
          if (!/^1[3-9]\d{9}$/.test(newPhone)) {
            ElMessage.error('请输入正确的手机号码')
            return
          }

          // 更新订单地址
          order.shippingAddress = {
            ...order.shippingAddress,
            name: newName.trim(),
            phone: newPhone.trim(),
            province: newProvince.trim(),
            city: newCity.trim(),
            district: newDistrict.trim(),
            detail: newDetail.trim(),
            fullAddress: `${newProvince.trim()}${newCity.trim()}${newDistrict.trim()}${newDetail.trim()}`
          }

          // 添加修改记录到时间线
          order.timeline.push({
            status: 'address_modified',
            time: new Date().toLocaleString(),
            description: `收货地址已修改为：${order.shippingAddress.fullAddress}`
          })

          ElMessage.success('地址修改成功')
          done()
        } else {
          done()
        }
      },
      dangerouslyUseHTMLString: true
    })
  } catch (error) {
    if (error !== 'cancel') {
      console.error('修改地址失败:', error)
      ElMessage.error('修改地址失败')
    }
  }
}

const handleAction = async (command) => {
  const [action, orderId] = command.split('_')
  const order = orders.value.find(o => o.id === orderId)

  if (!order) return

  switch (action) {
    case 'confirm':
      await confirmOrder(order)
      break
    case 'ship':
      await openShipDialog(order)
      break
    case 'deliver':
      await deliverOrder(order)
      break
    case 'print':
      await printOrder(order)
      break
    case 'logistics':
      router.push(`/orders/logistics?orderId=${order.id}`)
      break
    case 'cancel':
      await cancelOrder(order)
      break
  }
}

const confirmOrder = async (order) => {
  try {
    await ElMessageBox.confirm(
      `确定要确认订单"${order.orderNumber}"吗？`,
      '确认订单',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    const response = await api.put(`/admin/orders/${order.id}/confirm`)
    if (response.success) {
      ElMessage.success('订单确认成功')
      loadOrders()
      loadStats()
    } else {
      ElMessage.error(response.message || '确认失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认订单失败:', error)
      ElMessage.error('确认订单失败')
    }
  }
}

const openShipDialog = (order) => {
  currentShippingOrder.value = order
  shipForm.logisticsCompany = ''
  shipForm.trackingNumber = ''
  shipForm.remark = ''
  showShipDialog.value = true
}

const confirmShip = async () => {
  if (!shipForm.logisticsCompany || !shipForm.trackingNumber) {
    ElMessage.warning('请填写完整的发货信息')
    return
  }

  shipping.value = true
  try {
    const order = currentShippingOrder.value

    // 更新订单状态和物流信息
    order.status = 'shipped'
    order.shippedAt = new Date().toLocaleString()
    order.logistics = {
      company: shipForm.logisticsCompany,
      companyName: getLogisticsCompanyName(shipForm.logisticsCompany),
      trackingNumber: shipForm.trackingNumber,
      status: 'picked_up',
      updates: [
        {
          time: order.shippedAt,
          status: 'picked_up',
          description: `快件已被${getLogisticsCompanyName(shipForm.logisticsCompany)}收取`
        }
      ]
    }

    // 更新订单时间线
    order.timeline.push({
      status: 'shipped',
      time: order.shippedAt,
      description: `商品已发货 - ${getLogisticsCompanyName(shipForm.logisticsCompany)} ${shipForm.trackingNumber}`
    })

    updateStatusCounts()

    ElMessage.success('发货成功')
    showShipDialog.value = false
  } catch (error) {
    console.error('发货失败:', error)
    ElMessage.error('发货失败')
  } finally {
    shipping.value = false
  }
}

// 获取物流公司名称
const getLogisticsCompanyName = (code) => {
  const companies = {
    'shunfeng': '顺丰速运',
    'yuantong': '圆通速递',
    'zhongtong': '中通快递',
    'shentong': '申通快递',
    'yunda': '韵达速递',
    'ems': '邮政EMS',
    'jd': '京东物流',
    'other': '其他'
  }
  return companies[code] || code
}

const deliverOrder = async (order) => {
  try {
    await ElMessageBox.confirm(
      `确定订单"${order.orderNumber}"已送达吗？`,
      '确认送达',
      {
        confirmButtonText: '确认送达',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    const response = await api.put(`/admin/orders/${order.id}/deliver`)
    if (response.success) {
      ElMessage.success('订单送达确认成功')
      loadOrders()
      loadStats()
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认送达失败:', error)
      ElMessage.error('确认送达失败')
    }
  }
}

const cancelOrder = async (order) => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请输入取消原因:',
      `取消订单 ${order.orderNumber}`,
      {
        confirmButtonText: '确认取消',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入取消原因...'
      }
    )

    const response = await api.put(`/admin/orders/${order.id}/cancel`, {
      reason: reason || '管理员取消'
    })

    if (response.success) {
      ElMessage.success('订单取消成功')
      loadOrders()
      loadStats()
    } else {
      ElMessage.error(response.message || '取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消订单失败:', error)
      ElMessage.error('取消订单失败')
    }
  }
}

const printOrder = async (order) => {
  try {
    // 调用打印接口或打开打印页面
    const response = await api.get(`/admin/orders/${order.id}/print`)
    if (response.success) {
      // 创建新窗口显示打印内容
      const printWindow = window.open('', '_blank')
      printWindow.document.write(response.data.printContent)
      printWindow.document.close()
      printWindow.print()
      printWindow.close()
    }
  } catch (error) {
    console.error('打印订单失败:', error)
    ElMessage.error('打印订单失败')
  }
}

const batchOperation = () => {
  if (selectedOrders.value.length === 0) {
    ElMessage.warning('请先选择订单')
    return
  }
  showBatchDialog.value = true
}

const executeBatchOperation = async () => {
  if (!batchAction.value) {
    ElMessage.warning('请选择操作类型')
    return
  }

  batchProcessing.value = true
  try {
    const orderIds = selectedOrders.value.map(o => o.id)

    const response = await api.post('/admin/orders/batch', {
      orderIds,
      action: batchAction.value
    })

    if (response.success) {
      ElMessage.success('批量操作成功')
      showBatchDialog.value = false
      selectedOrders.value = []
      loadOrders()
      loadStats()
    } else {
      ElMessage.error(response.message || '批量操作失败')
    }
  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('批量操作失败')
  } finally {
    batchProcessing.value = false
  }
}

const exportOrders = async () => {
  exporting.value = true
  try {
    const params = {
      ...searchParams,
      status: activeTab.value === 'all' ? '' : activeTab.value
    }

    const response = await api.get('/admin/orders/export', {
      params,
      responseType: 'blob'
    })

    const blob = new Blob([response], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `订单列表_${new Date().toISOString().slice(0, 10)}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)

    ElMessage.success('订单导出成功')
  } catch (error) {
    console.error('导出订单失败:', error)
    ElMessage.error('导出订单失败')
  } finally {
    exporting.value = false
  }
}

const refreshOrders = async () => {
  refreshing.value = true
  try {
    await Promise.all([loadOrders(), loadStats()])
    ElMessage.success('数据刷新成功')
  } catch (error) {
    ElMessage.error('刷新失败')
  } finally {
    refreshing.value = false
  }
}

const calculateSelectedTotal = () => {
  return selectedOrders.value
    .reduce((total, order) => total + parseFloat(order.totalAmount), 0)
    .toFixed(2)
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadOrders()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadOrders()
}

// 工具函数
// 与前台完全一致的状态处理函数
const getStatusType = (status) => {
  const types = {
    'pending_payment': 'warning',
    'pending_shipment': 'info',
    'shipped': 'primary',
    'pending_review': 'success',
    'completed': 'success',
    'cancelled': 'danger',
    'refunded': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'pending_payment': '待付款',
    'pending_shipment': '待发货',
    'shipped': '待收货',
    'pending_review': '待评价',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunded': '已退款'
  }
  return texts[status] || status
}

// 获取订单可执行的操作（基于前台分析）
const getOrderActions = (order) => {
  const actions = []

  switch (order.status) {
    case 'pending_payment':
      actions.push(
        { key: 'cancel', label: '取消订单', type: 'danger', icon: 'Close' },
        { key: 'modify_price', label: '改价', type: 'warning', icon: 'Edit' }
      )
      break

    case 'pending_shipment':
      actions.push(
        { key: 'ship', label: '立即发货', type: 'primary', icon: 'Truck' },
        { key: 'modify_address', label: '修改地址', type: 'info', icon: 'Location' },
        { key: 'cancel', label: '取消订单', type: 'danger', icon: 'Close' }
      )
      break

    case 'shipped':
      actions.push(
        { key: 'track', label: '物流跟踪', type: 'info', icon: 'View' },
        { key: 'confirm_delivery', label: '确认送达', type: 'success', icon: 'Check' }
      )
      break

    case 'pending_review':
      actions.push(
        { key: 'remind_review', label: '提醒评价', type: 'warning', icon: 'ChatDotRound' },
        { key: 'complete', label: '完成订单', type: 'success', icon: 'CircleCheck' }
      )
      break

    case 'completed':
      actions.push(
        { key: 'view_review', label: '查看评价', type: 'info', icon: 'Star' },
        { key: 'after_sale', label: '售后处理', type: 'warning', icon: 'Service' }
      )
      break
  }

  // 通用操作
  actions.push(
    { key: 'view_detail', label: '查看详情', type: 'info', icon: 'View' },
    { key: 'print', label: '打印订单', type: 'default', icon: 'Printer' }
  )

  return actions
}

// 同步前台数据功能
const syncWithFrontend = async () => {
  syncing.value = true
  try {
    // 模拟从前台同步数据
    orders.value = mockOrdersData.value
    previewOrders.value = [...mockOrdersData.value]

    // 更新状态统计
    updateStatusCounts()

    ElMessage.success('前台数据同步成功')
  } catch (error) {
    console.error('同步失败:', error)
    ElMessage.error('同步前台数据失败')
  } finally {
    syncing.value = false
  }
}

// 更新状态计数
const updateStatusCounts = () => {
  const statusCounts = {}
  orders.value.forEach(order => {
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1
  })

  orderStatusManagement.value.forEach(status => {
    if (status.key === 'all') {
      status.count = orders.value.length
    } else {
      status.count = statusCounts[status.key] || 0
    }
  })

  frontendStatusTabs.value.forEach(tab => {
    if (tab.key === 'all') {
      tab.count = orders.value.length
    } else {
      tab.count = statusCounts[tab.key] || 0
    }
  })
}

const getPaymentMethodText = (method) => {
  const texts = {
    'wechat': '微信支付',
    'alipay': '支付宝',
    'balance': '余额支付'
  }
  return texts[method] || method
}

// 获取状态颜色
const getStatusColor = (status) => {
  const colors = {
    'pending_payment': '#E6A23C',
    'pending_shipment': '#409EFF',
    'shipped': '#67C23A',
    'pending_review': '#F56C6C',
    'completed': '#67C23A',
    'cancelled': '#909399',
    'refunded': '#F56C6C'
  }
  return colors[status] || '#909399'
}

// 物流状态处理
const getLogisticsStatusType = (status) => {
  const types = {
    'pending': 'info',
    'picked_up': 'warning',
    'in_transit': 'primary',
    'delivered': 'success'
  }
  return types[status] || 'info'
}

const getLogisticsStatusText = (status) => {
  const texts = {
    'pending': '待取件',
    'picked_up': '已取件',
    'in_transit': '运输中',
    'delivered': '已送达'
  }
  return texts[status] || '未知状态'
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

const formatAmount = (amount) => {
  return parseFloat(amount).toLocaleString()
}

// 售后状态处理方法
const getAfterSaleStatusType = (status) => {
  const types = {
    'pending': 'info',
    'processing': 'warning',
    'approved': 'success',
    'rejected': 'danger',
    'completed': 'success'
  }
  return types[status] || 'info'
}

const getAfterSaleStatusText = (status) => {
  const texts = {
    'pending': '待处理',
    'processing': '处理中',
    'approved': '已同意',
    'rejected': '已拒绝',
    'completed': '已完成'
  }
  return texts[status] || '未知状态'
}

// 售后操作方法
const approveAfterSale = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确认同意该售后申请吗？`,
      '同意售后',
      {
        confirmButtonText: '确认同意',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    record.status = 'approved'
    record.updatedAt = new Date().toLocaleString()
    record.handlerName = '管理员'
    record.merchantReply = '您的申请已获得同意，我们将在2个工作日内处理完成'

    ElMessage.success('已同意售后申请')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('同意售后失败:', error)
      ElMessage.error('同意售后失败')
    }
  }
}

const rejectAfterSale = async (record) => {
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请输入拒绝原因：',
      '拒绝售后申请',
      {
        confirmButtonText: '确认拒绝',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入拒绝原因...'
      }
    )

    record.status = 'rejected'
    record.updatedAt = new Date().toLocaleString()
    record.handlerName = '管理员'
    record.merchantReply = reason || '您的申请被拒绝'

    ElMessage.success('已拒绝售后申请')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('拒绝售后失败:', error)
      ElMessage.error('拒绝售后失败')
    }
  }
}

const replyAfterSale = async (record) => {
  try {
    const { value: reply } = await ElMessageBox.prompt(
      '请输入回复内容：',
      '回复用户',
      {
        confirmButtonText: '发送回复',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入回复内容...'
      }
    )

    if (reply) {
      record.merchantReply = reply
      record.updatedAt = new Date().toLocaleString()
      record.handlerName = '管理员'

      ElMessage.success('回复发送成功')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('回复失败:', error)
      ElMessage.error('回复失败')
    }
  }
}

const processAfterSale = async () => {
  if (!afterSaleForm.action || !afterSaleForm.reason) {
    ElMessage.warning('请填写必要信息')
    return
  }

  processing.value = true
  try {
    // 模拟处理售后
    const newRecord = {
      id: `as${Date.now()}`,
      type: afterSaleForm.action.includes('refund') ? 'refund' : 'service',
      reason: afterSaleForm.reason,
      status: 'approved',
      amount: afterSaleForm.refundAmount || 0,
      description: afterSaleForm.remark || '管理员直接处理',
      createdAt: new Date().toLocaleString(),
      updatedAt: new Date().toLocaleString(),
      handlerName: '管理员',
      merchantReply: `已按照您的申请进行处理：${afterSaleForm.action}`
    }

    afterSaleRecords.value.unshift(newRecord)

    // 更新订单状态和时间线
    if (afterSaleForm.action === 'full_refund' || afterSaleForm.action === 'partial_refund') {
      currentAfterSaleOrder.value.status = 'refunded'
      currentAfterSaleOrder.value.timeline.push({
        status: 'refunded',
        time: new Date().toLocaleString(),
        description: `已处理退款：¥${afterSaleForm.refundAmount || currentAfterSaleOrder.value.totalAmount}`
      })
    }

    updateStatusCounts()
    resetAfterSaleForm()
    showNewAfterSaleForm.value = false

    ElMessage.success('售后处理成功')
  } catch (error) {
    console.error('处理售后失败:', error)
    ElMessage.error('处理售后失败')
  } finally {
    processing.value = false
  }
}

const resetAfterSaleForm = () => {
  Object.assign(afterSaleForm, {
    action: '',
    refundAmount: 0,
    reason: '',
    remark: ''
  })
}

// 生命周期
onMounted(async () => {
  // 初始化时先同步前台数据
  await syncWithFrontend()
  await loadOrders()
})

// 监听器
watch(() => searchParams.sortBy, () => {
  handleSearch()
})

// 监听预览标签变化
watch(() => selectedFrontendTab, () => {
  // 更新预览内容
  updatePreviewOrders()
})

// 更新预览订单
const updatePreviewOrders = () => {
  if (selectedFrontendTab.value === 'all') {
    previewOrders.value = [...orders.value]
  } else {
    previewOrders.value = orders.value.filter(order => order.status === selectedFrontendTab.value)
  }
}
</script>

<style scoped>
.order-management {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

/* 前台预览区域样式 */
.frontend-preview-section {
  margin-bottom: 20px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.frontend-preview {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.mini-program-simulator {
  max-width: 375px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  overflow: hidden;
}

.status-tabs-preview {
  display: flex;
  background: #f8f9fa;
  border-bottom: 1px solid #e4e7ed;
}

.tab-preview {
  flex: 1;
  padding: 12px 8px;
  text-align: center;
  font-size: 12px;
  color: #606266;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.3s;
}

.tab-preview.active {
  color: #007aff;
  border-bottom-color: #007aff;
  background: white;
}

.tab-text {
  display: block;
  margin-bottom: 2px;
}

.tab-count {
  display: inline-block;
  background: #ff4d4f;
  color: white;
  font-size: 10px;
  padding: 1px 4px;
  border-radius: 8px;
  min-width: 16px;
  height: 16px;
  line-height: 14px;
}

.orders-preview {
  padding: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.order-card-preview {
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 8px;
  font-size: 12px;
}

.order-header-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.order-status {
  font-size: 12px;
  color: #ff4d4f;
  font-weight: 500;
}

.order-number {
  font-size: 11px;
  color: #909399;
}

.order-products-preview {
  margin-bottom: 8px;
}

.product-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.product-image-mini {
  width: 30px;
  height: 30px;
  border-radius: 4px;
  object-fit: cover;
}

.product-info-mini {
  flex: 1;
}

.product-name-mini {
  font-size: 11px;
  color: #303133;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price-mini {
  font-size: 10px;
  color: #909399;
}

.order-footer-preview {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-amount {
  font-weight: 500;
  color: #303133;
}

.action-buttons-preview {
  display: flex;
  gap: 4px;
}

.btn-preview {
  padding: 2px 6px;
  font-size: 10px;
  color: #007aff;
  border: 1px solid #007aff;
  border-radius: 4px;
  background: white;
}

/* 状态管理标签样式 */
.status-management-tabs {
  margin-bottom: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
}

.status-tab-label {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-icon {
  font-size: 16px;
}

.status-text {
  font-size: 14px;
}

.status-badge {
  margin-left: 4px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-left h1 {
  margin: 0 0 5px 0;
  color: #303133;
  font-size: 24px;
}

.header-left p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.status-tabs {
  margin-bottom: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 0 20px;
}

.search-section {
  margin-bottom: 20px;
}

.search-form {
  padding: 20px;
}

.search-actions {
  margin-top: 20px;
  text-align: right;
}

.stats-section {
  margin-bottom: 20px;
}

.stats-card {
  text-align: center;
}

.stats-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.stats-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stats-icon.total { background: rgba(64, 158, 255, 0.1); }
.stats-icon.revenue { background: rgba(103, 194, 58, 0.1); }
.stats-icon.pending { background: rgba(230, 162, 60, 0.1); }
.stats-icon.completed { background: rgba(245, 108, 108, 0.1); }

.stats-info {
  text-align: left;
}

.stats-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  line-height: 1;
}

.stats-label {
  font-size: 14px;
  color: #606266;
  margin-top: 4px;
}

.list-section {
  background: white;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-info-cell {
  padding: 8px 0;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.order-number {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.order-details {
  font-size: 12px;
  color: #606266;
  line-height: 1.4;
}

.order-time {
  margin-bottom: 2px;
}

.user-info-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background: #F5F7FA;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.default-avatar {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #909399;
  background: #F5F7FA;
}

.user-details {
  flex: 1;
}

.user-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 2px;
}

.user-phone {
  font-size: 12px;
  color: #909399;
}

.products-info-cell {
  padding: 4px 0;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.product-item:last-child {
  margin-bottom: 0;
}

.product-image {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  overflow: hidden;
  background: #F5F7FA;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 12px;
  color: #303133;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-spec {
  font-size: 11px;
  color: #909399;
}

.more-products {
  font-size: 12px;
  color: #909399;
  text-align: center;
  padding: 4px 0;
}

.amount-cell {
  text-align: center;
}

.total-amount {
  font-size: 16px;
  font-weight: bold;
  color: #e74c3c;
  margin-bottom: 2px;
}

.discount-amount {
  font-size: 12px;
  color: #67C23A;
}

.payment-method {
  font-size: 12px;
  color: #303133;
  text-align: center;
}

.shipping-info {
  font-size: 12px;
  color: #303133;
  line-height: 1.4;
}

.recipient {
  font-weight: 500;
  margin-bottom: 2px;
}

.phone {
  color: #606266;
  margin-bottom: 2px;
}

.address {
  color: #909399;
}

.no-address {
  font-size: 12px;
  color: #C0C4CC;
  font-style: italic;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

.batch-operations {
  padding: 20px 0;
}

.selected-orders-info {
  background: #f0f9ff;
  padding: 12px;
  border-radius: 4px;
  border-left: 3px solid #409EFF;
  margin-top: 16px;
}

.danger {
  color: #F56C6C;
}

/* 售后管理样式 */
.after-sale-content {
  max-height: 70vh;
  overflow-y: auto;
}

.order-basic-info .info-item {
  margin-bottom: 8px;
}

.info-item .label {
  color: #606266;
  font-weight: 500;
}

.info-item .value {
  color: #303133;
  margin-left: 8px;
}

.no-after-sale {
  text-align: center;
  padding: 40px 0;
}

.after-sale-list {
  space: 16px 0;
}

.after-sale-item {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  background: #fafafa;
}

.after-sale-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.after-sale-type {
  display: flex;
  align-items: center;
  gap: 12px;
}

.after-sale-time {
  font-size: 12px;
  color: #909399;
}

.after-sale-details {
  margin-bottom: 12px;
}

.detail-row {
  display: flex;
  margin-bottom: 4px;
}

.detail-label {
  width: 80px;
  color: #606266;
  font-size: 14px;
}

.detail-value {
  flex: 1;
  color: #303133;
  font-size: 14px;
}

.customer-message,
.merchant-reply {
  margin: 12px 0;
  padding: 12px;
  border-radius: 6px;
}

.customer-message {
  background: #e3f2fd;
  border-left: 4px solid #2196f3;
}

.merchant-reply {
  background: #fff3e0;
  border-left: 4px solid #ff9800;
}

.message-header {
  font-weight: 500;
  margin-bottom: 8px;
  font-size: 14px;
}

.message-content {
  font-size: 14px;
  line-height: 1.5;
  color: #606266;
}

.after-sale-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .header-actions {
    justify-content: center;
  }

  .order-info-cell,
  .user-info-cell,
  .products-info-cell {
    font-size: 12px;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .search-form .el-row {
    flex-direction: column;
  }

  .search-form .el-col {
    width: 100%;
    margin-bottom: 12px;
  }
}
</style>