<template>
  <div class="points-management">
    <!-- 统计面板 -->
    <div class="stats-panel">
      <div class="stat-card">
        <div class="stat-icon">💎</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.totalPoints }}</div>
          <div class="stat-label">总积分发放</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.activeUsers }}</div>
          <div class="stat-label">活跃用户数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">🎁</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.exchangeCount }}</div>
          <div class="stat-label">今日兑换次数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <div class="stat-number">{{ stats.exchangeValue }}</div>
          <div class="stat-label">兑换价值 (¥)</div>
        </div>
      </div>
    </div>

    <!-- 功能标签页 -->
    <div class="main-content">
      <div class="tab-navigation">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          @click="activeTab = tab.key"
          class="tab-btn"
          :class="{ active: activeTab === tab.key }"
        >
          {{ tab.icon }} {{ tab.label }}
        </button>
      </div>

      <div class="tab-content">
        <!-- 积分规则设置 -->
        <div v-if="activeTab === 'rules'" class="tab-panel">
          <div class="panel-header">
            <h3>积分规则设置</h3>
            <button @click="addPointRule" class="add-btn">
              ➕ 添加积分规则
            </button>
          </div>

          <div class="rules-categories">
            <div class="category-section">
              <h4>🛍️ 购物获得积分</h4>
              <div class="rules-list">
                <div
                  v-for="rule in pointRules.shopping"
                  :key="rule.id"
                  class="rule-item"
                >
                  <div class="rule-info">
                    <div class="rule-title">{{ rule.name }}</div>
                    <div class="rule-description">{{ rule.description }}</div>
                  </div>
                  <div class="rule-details">
                    <div class="rule-value">{{ rule.value }}</div>
                    <div class="rule-unit">{{ rule.unit }}</div>
                  </div>
                  <div class="rule-status">
                    <span class="status-badge" :class="rule.status">
                      {{ rule.status === 'active' ? '启用' : '禁用' }}
                    </span>
                  </div>
                  <div class="rule-actions">
                    <button @click="editRule(rule)" class="action-btn edit-btn">编辑</button>
                    <button @click="toggleRuleStatus(rule)" class="action-btn toggle-btn">
                      {{ rule.status === 'active' ? '禁用' : '启用' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="category-section">
              <h4>📱 行为获得积分</h4>
              <div class="rules-list">
                <div
                  v-for="rule in pointRules.behavior"
                  :key="rule.id"
                  class="rule-item"
                >
                  <div class="rule-info">
                    <div class="rule-title">{{ rule.name }}</div>
                    <div class="rule-description">{{ rule.description }}</div>
                  </div>
                  <div class="rule-details">
                    <div class="rule-value">{{ rule.value }}</div>
                    <div class="rule-unit">{{ rule.unit }}</div>
                  </div>
                  <div class="rule-status">
                    <span class="status-badge" :class="rule.status">
                      {{ rule.status === 'active' ? '启用' : '禁用' }}
                    </span>
                  </div>
                  <div class="rule-actions">
                    <button @click="editRule(rule)" class="action-btn edit-btn">编辑</button>
                    <button @click="toggleRuleStatus(rule)" class="action-btn toggle-btn">
                      {{ rule.status === 'active' ? '禁用' : '启用' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="category-section">
              <h4>🎁 积分兑换设置</h4>
              <div class="rules-list">
                <div
                  v-for="rule in pointRules.exchange"
                  :key="rule.id"
                  class="rule-item"
                >
                  <div class="rule-info">
                    <div class="rule-title">{{ rule.name }}</div>
                    <div class="rule-description">{{ rule.description }}</div>
                  </div>
                  <div class="rule-details">
                    <div class="rule-value">{{ rule.value }}</div>
                    <div class="rule-unit">{{ rule.unit }}</div>
                  </div>
                  <div class="rule-status">
                    <span class="status-badge" :class="rule.status">
                      {{ rule.status === 'active' ? '启用' : '禁用' }}
                    </span>
                  </div>
                  <div class="rule-actions">
                    <button @click="editRule(rule)" class="action-btn edit-btn">编辑</button>
                    <button @click="toggleRuleStatus(rule)" class="action-btn toggle-btn">
                      {{ rule.status === 'active' ? '禁用' : '启用' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 积分记录 -->
        <div v-if="activeTab === 'records'" class="tab-panel">
          <div class="panel-header">
            <h3>积分变动记录</h3>
            <div class="records-filters">
              <select v-model="recordsFilter.type" @change="filterRecords" class="filter-select">
                <option value="">全部类型</option>
                <option value="earn">获得积分</option>
                <option value="spend">消费积分</option>
                <option value="expire">积分过期</option>
                <option value="adjust">手动调整</option>
              </select>
              <input
                type="date"
                v-model="recordsFilter.startDate"
                @change="filterRecords"
                class="filter-input"
              />
              <span>至</span>
              <input
                type="date"
                v-model="recordsFilter.endDate"
                @change="filterRecords"
                class="filter-input"
              />
              <input
                type="text"
                v-model="searchKeyword"
                @input="searchRecords"
                placeholder="搜索用户昵称或订单号"
                class="search-input"
              />
            </div>
          </div>

          <div class="records-list">
            <div class="list-header">
              <div class="header-cell">用户信息</div>
              <div class="header-cell">变动类型</div>
              <div class="header-cell">积分变动</div>
              <div class="header-cell">当前余额</div>
              <div class="header-cell">关联订单</div>
              <div class="header-cell">变动说明</div>
              <div class="header-cell">变动时间</div>
            </div>
            <div
              v-for="record in filteredRecords"
              :key="record.id"
              class="record-item"
            >
              <div class="record-cell">
                <div class="user-info">
                  <img :src="record.user.avatar" :alt="record.user.nickname" class="user-avatar" />
                  <div>
                    <div class="user-name">{{ record.user.nickname }}</div>
                    <div class="user-phone">{{ record.user.phone }}</div>
                  </div>
                </div>
              </div>
              <div class="record-cell">
                <span class="type-badge" :class="record.type">
                  {{ getRecordTypeText(record.type) }}
                </span>
              </div>
              <div class="record-cell">
                <div class="points-change" :class="record.type">
                  {{ record.type === 'earn' ? '+' : '-' }}{{ Math.abs(record.points) }}
                </div>
              </div>
              <div class="record-cell">
                <div class="current-balance">{{ record.currentBalance }}</div>
              </div>
              <div class="record-cell">
                <div class="related-order">
                  {{ record.relatedOrder || '无' }}
                </div>
              </div>
              <div class="record-cell">
                <div class="change-reason">{{ record.reason }}</div>
              </div>
              <div class="record-cell">
                <div class="change-time">{{ formatDate(record.createTime) }}</div>
              </div>
            </div>
          </div>

          <!-- 分页 -->
          <div class="pagination">
            <button
              @click="changePage(currentPage - 1)"
              :disabled="currentPage === 1"
              class="page-btn"
            >
              上一页
            </button>
            <span class="page-info">
              第 {{ currentPage }} 页，共 {{ totalPages }} 页
            </span>
            <button
              @click="changePage(currentPage + 1)"
              :disabled="currentPage === totalPages"
              class="page-btn"
            >
              下一页
            </button>
          </div>
        </div>

        <!-- 用户积分查询 -->
        <div v-if="activeTab === 'users'" class="tab-panel">
          <div class="panel-header">
            <h3>用户积分查询</h3>
            <div class="user-search">
              <input
                type="text"
                v-model="userSearchKeyword"
                @input="searchUsers"
                placeholder="搜索用户昵称、手机号或ID"
                class="search-input"
              />
              <button @click="adjustUserPoints" class="adjust-btn">
                ⚙️ 手动调整积分
              </button>
            </div>
          </div>

          <div class="users-list">
            <div class="list-header">
              <div class="header-cell">用户信息</div>
              <div class="header-cell">当前积分</div>
              <div class="header-cell">累计获得</div>
              <div class="header-cell">累计消费</div>
              <div class="header-cell">即将过期</div>
              <div class="header-cell">注册时间</div>
              <div class="header-cell">操作</div>
            </div>
            <div
              v-for="user in filteredUsers"
              :key="user.id"
              class="user-item"
            >
              <div class="user-cell">
                <div class="user-info">
                  <img :src="user.avatar" :alt="user.nickname" class="user-avatar" />
                  <div>
                    <div class="user-name">{{ user.nickname }}</div>
                    <div class="user-phone">{{ user.phone }}</div>
                    <div class="user-level">{{ user.memberLevel }}</div>
                  </div>
                </div>
              </div>
              <div class="user-cell">
                <div class="current-points">{{ user.currentPoints }}</div>
              </div>
              <div class="user-cell">
                <div class="total-earned">{{ user.totalEarned }}</div>
              </div>
              <div class="user-cell">
                <div class="total-spent">{{ user.totalSpent }}</div>
              </div>
              <div class="user-cell">
                <div class="expiring-points" :class="{ warning: user.expiringPoints > 0 }">
                  {{ user.expiringPoints }}
                </div>
              </div>
              <div class="user-cell">
                <div class="register-time">{{ formatDate(user.registerTime) }}</div>
              </div>
              <div class="user-cell">
                <div class="action-buttons">
                  <button @click="viewUserDetail(user)" class="action-btn view-btn">详情</button>
                  <button @click="adjustPoints(user)" class="action-btn adjust-btn">调整</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 兑换商品管理 -->
        <div v-if="activeTab === 'exchange'" class="tab-panel">
          <div class="panel-header">
            <h3>兑换商品管理</h3>
            <button @click="addExchangeItem" class="add-btn">
              ➕ 添加兑换商品
            </button>
          </div>

          <div class="exchange-items">
            <div
              v-for="item in exchangeItems"
              :key="item.id"
              class="exchange-item"
            >
              <div class="item-image">
                <img :src="item.image" :alt="item.name" />
              </div>
              <div class="item-info">
                <div class="item-name">{{ item.name }}</div>
                <div class="item-description">{{ item.description }}</div>
                <div class="item-points">
                  <span class="points-required">{{ item.pointsRequired }}</span>
                  <span class="points-label">积分</span>
                </div>
              </div>
              <div class="item-stats">
                <div class="stat-item">
                  <div class="stat-value">{{ item.stock }}</div>
                  <div class="stat-label">库存</div>
                </div>
                <div class="stat-item">
                  <div class="stat-value">{{ item.exchangeCount }}</div>
                  <div class="stat-label">已兑换</div>
                </div>
              </div>
              <div class="item-status">
                <span class="status-badge" :class="item.status">
                  {{ item.status === 'active' ? '上架' : '下架' }}
                </span>
              </div>
              <div class="item-actions">
                <button @click="editExchangeItem(item)" class="action-btn edit-btn">编辑</button>
                <button @click="toggleItemStatus(item)" class="action-btn toggle-btn">
                  {{ item.status === 'active' ? '下架' : '上架' }}
                </button>
                <button @click="deleteExchangeItem(item)" class="action-btn delete-btn">删除</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 统计报表 -->
        <div v-if="activeTab === 'statistics'" class="tab-panel">
          <div class="panel-header">
            <h3>积分统计报表</h3>
            <div class="stats-filters">
              <select v-model="statsTimeRange" @change="loadStatistics" class="filter-select">
                <option value="today">今日</option>
                <option value="week">本周</option>
                <option value="month">本月</option>
                <option value="quarter">本季度</option>
                <option value="year">今年</option>
              </select>
              <button @click="exportStatistics" class="export-btn">📊 导出报表</button>
            </div>
          </div>

          <div class="statistics-content">
            <div class="stats-cards">
              <div class="stats-card">
                <div class="stats-title">积分发放统计</div>
                <div class="stats-chart">
                  <div class="chart-placeholder">
                    📈 积分发放趋势图
                    <div class="chart-data">
                      <div class="data-item">
                        <span class="data-label">总发放量</span>
                        <span class="data-value">{{ pointsStatistics.totalIssued }}</span>
                      </div>
                      <div class="data-item">
                        <span class="data-label">日均发放</span>
                        <span class="data-value">{{ pointsStatistics.dailyAverage }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="stats-card">
                <div class="stats-title">积分消费统计</div>
                <div class="stats-chart">
                  <div class="chart-placeholder">
                    💰 积分使用分析图
                    <div class="chart-data">
                      <div class="data-item">
                        <span class="data-label">总消费量</span>
                        <span class="data-value">{{ pointsStatistics.totalSpent }}</span>
                      </div>
                      <div class="data-item">
                        <span class="data-label">消费率</span>
                        <span class="data-value">{{ pointsStatistics.spendingRate }}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="stats-card">
                <div class="stats-title">热门兑换商品</div>
                <div class="stats-chart">
                  <div class="chart-placeholder">
                    🎁 商品兑换排行
                    <div class="chart-data">
                      <div
                        v-for="item in pointsStatistics.topExchangeItems"
                        :key="item.id"
                        class="data-item"
                      >
                        <span class="data-label">{{ item.name }}</span>
                        <span class="data-value">{{ item.exchangeCount }}次</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="detailed-stats">
              <h4>详细统计数据</h4>
              <div class="stats-table">
                <div class="table-header">
                  <div class="header-cell">积分来源</div>
                  <div class="header-cell">发放次数</div>
                  <div class="header-cell">发放总量</div>
                  <div class="header-cell">占比</div>
                  <div class="header-cell">平均值</div>
                </div>
                <div
                  v-for="source in pointsStatistics.sourceStats"
                  :key="source.source"
                  class="table-row"
                >
                  <div class="table-cell">{{ source.sourceName }}</div>
                  <div class="table-cell">{{ source.count }}</div>
                  <div class="table-cell">{{ source.totalPoints }}</div>
                  <div class="table-cell">{{ source.percentage }}%</div>
                  <div class="table-cell">{{ source.average }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑积分规则模态框 -->
    <div v-if="showRuleModal" class="modal-overlay" @click="closeRuleModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ editingRule ? '编辑积分规则' : '添加积分规则' }}</h3>
          <button @click="closeRuleModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>规则类型 *</label>
            <select v-model="ruleForm.category" class="form-select">
              <option value="shopping">购物获得积分</option>
              <option value="behavior">行为获得积分</option>
              <option value="exchange">积分兑换设置</option>
            </select>
          </div>
          <div class="form-group">
            <label>规则名称 *</label>
            <input v-model="ruleForm.name" type="text" placeholder="请输入规则名称" class="form-input" />
          </div>
          <div class="form-group">
            <label>规则描述</label>
            <textarea v-model="ruleForm.description" placeholder="请输入规则描述" class="form-textarea"></textarea>
          </div>
          <div class="form-group">
            <label>积分值 *</label>
            <input v-model="ruleForm.value" type="number" placeholder="请输入积分值" class="form-input" />
          </div>
          <div class="form-group">
            <label>计算单位</label>
            <input v-model="ruleForm.unit" type="text" placeholder="如：每1元、每次、每天" class="form-input" />
          </div>
          <div class="form-group">
            <label>限制条件</label>
            <textarea v-model="ruleForm.conditions" placeholder="设置使用条件或限制" class="form-textarea"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeRuleModal" class="cancel-btn">取消</button>
          <button @click="saveRule" class="confirm-btn">{{ editingRule ? '更新' : '添加' }}</button>
        </div>
      </div>
    </div>

    <!-- 用户积分详情模态框 -->
    <div v-if="showUserDetailModal" class="modal-overlay" @click="closeUserDetailModal">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h3>用户积分详情</h3>
          <button @click="closeUserDetailModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="user-detail">
            <div class="user-profile">
              <img :src="currentUser?.avatar" :alt="currentUser?.nickname" class="profile-avatar" />
              <div class="profile-info">
                <div class="profile-name">{{ currentUser?.nickname }}</div>
                <div class="profile-phone">{{ currentUser?.phone }}</div>
                <div class="profile-level">{{ currentUser?.memberLevel }}</div>
              </div>
            </div>

            <div class="points-summary">
              <div class="summary-item">
                <div class="summary-value">{{ currentUser?.currentPoints }}</div>
                <div class="summary-label">当前积分</div>
              </div>
              <div class="summary-item">
                <div class="summary-value">{{ currentUser?.totalEarned }}</div>
                <div class="summary-label">累计获得</div>
              </div>
              <div class="summary-item">
                <div class="summary-value">{{ currentUser?.totalSpent }}</div>
                <div class="summary-label">累计消费</div>
              </div>
              <div class="summary-item">
                <div class="summary-value">{{ currentUser?.expiringPoints }}</div>
                <div class="summary-label">即将过期</div>
              </div>
            </div>

            <div class="points-history">
              <h4>积分变动历史</h4>
              <div class="history-list">
                <div
                  v-for="record in currentUser?.pointsHistory"
                  :key="record.id"
                  class="history-item"
                >
                  <div class="history-time">{{ formatDate(record.createTime) }}</div>
                  <div class="history-type">{{ getRecordTypeText(record.type) }}</div>
                  <div class="history-points" :class="record.type">
                    {{ record.type === 'earn' ? '+' : '-' }}{{ Math.abs(record.points) }}
                  </div>
                  <div class="history-reason">{{ record.reason }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 手动调整积分模态框 -->
    <div v-if="showAdjustModal" class="modal-overlay" @click="closeAdjustModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>手动调整积分</h3>
          <button @click="closeAdjustModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>调整类型 *</label>
            <select v-model="adjustForm.type" class="form-select">
              <option value="add">增加积分</option>
              <option value="subtract">减少积分</option>
            </select>
          </div>
          <div class="form-group">
            <label>积分数量 *</label>
            <input v-model="adjustForm.points" type="number" placeholder="请输入积分数量" class="form-input" />
          </div>
          <div class="form-group">
            <label>调整原因 *</label>
            <textarea v-model="adjustForm.reason" placeholder="请输入调整原因" class="form-textarea"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeAdjustModal" class="cancel-btn">取消</button>
          <button @click="confirmAdjust" class="confirm-btn">确认调整</button>
        </div>
      </div>
    </div>

    <!-- 兑换商品管理模态框 -->
    <div v-if="showExchangeModal" class="modal-overlay" @click="closeExchangeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ editingExchangeItem ? '编辑兑换商品' : '添加兑换商品' }}</h3>
          <button @click="closeExchangeModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>商品名称 *</label>
            <input v-model="exchangeForm.name" type="text" placeholder="请输入商品名称" class="form-input" />
          </div>
          <div class="form-group">
            <label>商品描述</label>
            <textarea v-model="exchangeForm.description" placeholder="请输入商品描述" class="form-textarea"></textarea>
          </div>
          <div class="form-group">
            <label>商品图片URL</label>
            <input v-model="exchangeForm.image" type="url" placeholder="请输入图片链接" class="form-input" />
          </div>
          <div class="form-group">
            <label>所需积分 *</label>
            <input v-model="exchangeForm.pointsRequired" type="number" placeholder="请输入积分数量" class="form-input" />
          </div>
          <div class="form-group">
            <label>库存数量 *</label>
            <input v-model="exchangeForm.stock" type="number" placeholder="请输入库存数量" class="form-input" />
          </div>
          <div class="form-group">
            <label>商品类别</label>
            <select v-model="exchangeForm.category" class="form-select">
              <option value="voucher">优惠券</option>
              <option value="gift">实物礼品</option>
              <option value="service">服务类</option>
              <option value="other">其他</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeExchangeModal" class="cancel-btn">取消</button>
          <button @click="saveExchangeItem" class="confirm-btn">{{ editingExchangeItem ? '更新' : '添加' }}</button>
        </div>
      </div>
    </div>

    <!-- 批量调整积分模态框 -->
    <div v-if="showBatchAdjustModal" class="modal-overlay" @click="closeBatchAdjustModal">
      <div class="modal-content large" @click.stop>
        <div class="modal-header">
          <h3>批量调整用户积分</h3>
          <button @click="closeBatchAdjustModal" class="close-btn">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>调整范围 *</label>
            <select v-model="batchAdjustForm.userType" class="form-select">
              <option value="all">所有用户</option>
              <option value="conditional">按条件筛选</option>
            </select>
          </div>

          <div v-if="batchAdjustForm.userType === 'conditional'" class="conditions-section">
            <h4>筛选条件</h4>
            <div class="form-row">
              <div class="form-group">
                <label>会员等级</label>
                <select v-model="batchAdjustForm.conditions.memberLevel" class="form-select">
                  <option value="">不限</option>
                  <option value="普通会员">普通会员</option>
                  <option value="银牌会员">银牌会员</option>
                  <option value="金牌会员">金牌会员</option>
                  <option value="钻石会员">钻石会员</option>
                </select>
              </div>
              <div class="form-group">
                <label>积分范围</label>
                <div class="range-inputs">
                  <input v-model="batchAdjustForm.conditions.minPoints" type="number" placeholder="最小积分" class="form-input small" />
                  <span>至</span>
                  <input v-model="batchAdjustForm.conditions.maxPoints" type="number" placeholder="最大积分" class="form-input small" />
                </div>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>注册时间范围</label>
                <div class="date-range">
                  <input v-model="batchAdjustForm.conditions.registerDateStart" type="date" class="form-input" />
                  <span>至</span>
                  <input v-model="batchAdjustForm.conditions.registerDateEnd" type="date" class="form-input" />
                </div>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label>调整类型 *</label>
            <select v-model="batchAdjustForm.adjustType" class="form-select">
              <option value="add">增加积分</option>
              <option value="subtract">减少积分</option>
            </select>
          </div>
          <div class="form-group">
            <label>积分数量 *</label>
            <input v-model="batchAdjustForm.points" type="number" placeholder="请输入积分数量" class="form-input" />
          </div>
          <div class="form-group">
            <label>调整原因 *</label>
            <textarea v-model="batchAdjustForm.reason" placeholder="请输入调整原因" class="form-textarea"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="closeBatchAdjustModal" class="cancel-btn">取消</button>
          <button @click="confirmBatchAdjust" class="confirm-btn">确认调整</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// 响应式数据
const activeTab = ref('rules')
const searchKeyword = ref('')
const userSearchKeyword = ref('')
const statsTimeRange = ref('month')
const currentPage = ref(1)
const pageSize = ref(20)

// 模态框控制
const showRuleModal = ref(false)
const showUserDetailModal = ref(false)
const showAdjustModal = ref(false)
const showExchangeModal = ref(false)
const showBatchAdjustModal = ref(false)
const editingRule = ref(null)
const editingExchangeItem = ref(null)
const currentUser = ref(null)

// 统计数据
const stats = ref({
  totalPoints: 89542,
  activeUsers: 1286,
  exchangeCount: 45,
  exchangeValue: 2350
})

// 筛选条件
const recordsFilter = ref({
  type: '',
  startDate: '',
  endDate: ''
})

// 表单数据
const ruleForm = ref({
  category: 'shopping',
  name: '',
  description: '',
  value: '',
  unit: '',
  conditions: ''
})

const adjustForm = ref({
  type: 'add',
  points: '',
  reason: ''
})

const exchangeForm = ref({
  name: '',
  description: '',
  image: '',
  pointsRequired: '',
  stock: '',
  category: 'voucher'
})

const batchAdjustForm = ref({
  userType: 'all',
  adjustType: 'add',
  points: '',
  reason: '',
  conditions: {
    memberLevel: '',
    minPoints: '',
    maxPoints: '',
    registerDateStart: '',
    registerDateEnd: ''
  }
})

// 标签页配置
const tabs = [
  { key: 'rules', label: '积分规则', icon: '📋' },
  { key: 'records', label: '积分记录', icon: '📊' },
  { key: 'users', label: '用户积分', icon: '👥' },
  { key: 'exchange', label: '兑换管理', icon: '🎁' },
  { key: 'statistics', label: '统计报表', icon: '📈' }
]

// 数据
const pointRules = ref({})
const pointsRecords = ref([])
const usersList = ref([])
const exchangeItems = ref([])
const pointsStatistics = ref({})

// 计算属性
const filteredRecords = computed(() => {
  let filtered = pointsRecords.value

  if (recordsFilter.value.type) {
    filtered = filtered.filter(record => record.type === recordsFilter.value.type)
  }

  if (recordsFilter.value.startDate) {
    filtered = filtered.filter(record => record.createTime >= recordsFilter.value.startDate)
  }

  if (recordsFilter.value.endDate) {
    filtered = filtered.filter(record => record.createTime <= recordsFilter.value.endDate + ' 23:59:59')
  }

  if (searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(record =>
      record.user.nickname.toLowerCase().includes(keyword) ||
      (record.relatedOrder && record.relatedOrder.toLowerCase().includes(keyword))
    )
  }

  return filtered
})

const filteredUsers = computed(() => {
  if (!userSearchKeyword.value.trim()) {
    return usersList.value
  }

  const keyword = userSearchKeyword.value.toLowerCase()
  return usersList.value.filter(user =>
    user.nickname.toLowerCase().includes(keyword) ||
    user.phone.includes(keyword) ||
    user.id.toString().includes(keyword)
  )
})

const totalPages = computed(() => {
  return Math.ceil(filteredRecords.value.length / pageSize.value)
})

// 初始化数据
onMounted(() => {
  loadPointRules()
  loadPointsRecords()
  loadUsersList()
  loadExchangeItems()
  loadStatistics()
})

// 加载积分规则
const loadPointRules = () => {
  pointRules.value = {
    shopping: [
      {
        id: 1,
        name: '购物获得积分',
        description: '每消费1元获得1积分',
        value: '1',
        unit: '积分/元',
        status: 'active'
      },
      {
        id: 2,
        name: '首单奖励',
        description: '新用户首次下单额外奖励',
        value: '100',
        unit: '积分/次',
        status: 'active'
      }
    ],
    behavior: [
      {
        id: 3,
        name: '每日签到',
        description: '每天签到获得积分奖励',
        value: '10',
        unit: '积分/天',
        status: 'active'
      },
      {
        id: 4,
        name: '分享商品',
        description: '分享商品到朋友圈获得积分',
        value: '5',
        unit: '积分/次',
        status: 'active'
      },
      {
        id: 5,
        name: '邀请好友',
        description: '成功邀请好友注册获得积分',
        value: '50',
        unit: '积分/人',
        status: 'active'
      }
    ],
    exchange: [
      {
        id: 6,
        name: '积分抵现',
        description: '购物时使用积分抵扣现金',
        value: '100',
        unit: '积分 = ¥1',
        status: 'active'
      },
      {
        id: 7,
        name: '免运费',
        description: '使用积分免除运费',
        value: '800',
        unit: '积分/次',
        status: 'active'
      }
    ]
  }
}

// 加载积分记录
const loadPointsRecords = () => {
  pointsRecords.value = [
    {
      id: 1,
      user: {
        nickname: '张小明',
        phone: '138****8888',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face'
      },
      type: 'earn',
      points: 299,
      currentBalance: 1850,
      relatedOrder: 'ORD202412010001',
      reason: '购物消费获得积分',
      createTime: '2024-12-01T10:30:00Z'
    },
    {
      id: 2,
      user: {
        nickname: '李小红',
        phone: '139****9999',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face'
      },
      type: 'spend',
      points: 500,
      currentBalance: 1200,
      relatedOrder: 'ORD202412010002',
      reason: '积分抵扣现金',
      createTime: '2024-12-01T09:15:00Z'
    },
    {
      id: 3,
      user: {
        nickname: '王大华',
        phone: '137****7777',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face'
      },
      type: 'earn',
      points: 10,
      currentBalance: 580,
      relatedOrder: null,
      reason: '每日签到',
      createTime: '2024-12-01T08:00:00Z'
    }
  ]
}

// 加载用户列表
const loadUsersList = () => {
  usersList.value = [
    {
      id: 1,
      nickname: '张小明',
      phone: '138****8888',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
      memberLevel: '金牌会员',
      currentPoints: 1850,
      totalEarned: 3250,
      totalSpent: 1400,
      expiringPoints: 150,
      registerTime: '2023-06-15T10:00:00Z',
      pointsHistory: [
        {
          id: 1,
          type: 'earn',
          points: 299,
          reason: '购物消费获得积分',
          createTime: '2024-12-01T10:30:00Z'
        },
        {
          id: 2,
          type: 'spend',
          points: 200,
          reason: '积分兑换优惠券',
          createTime: '2024-11-28T14:20:00Z'
        }
      ]
    },
    {
      id: 2,
      nickname: '李小红',
      phone: '139****9999',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face',
      memberLevel: '银牌会员',
      currentPoints: 1200,
      totalEarned: 2800,
      totalSpent: 1600,
      expiringPoints: 0,
      registerTime: '2023-08-20T14:30:00Z',
      pointsHistory: [
        {
          id: 3,
          type: 'spend',
          points: 500,
          reason: '积分抵扣现金',
          createTime: '2024-12-01T09:15:00Z'
        }
      ]
    }
  ]
}

// 加载兑换商品
const loadExchangeItems = () => {
  exchangeItems.value = [
    {
      id: 1,
      name: '10元优惠券',
      description: '满100元可用',
      image: 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=100&h=100&fit=crop',
      pointsRequired: 1000,
      stock: 500,
      exchangeCount: 89,
      status: 'active'
    },
    {
      id: 2,
      name: '免运费券',
      description: '单笔订单免运费',
      image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=100&h=100&fit=crop',
      pointsRequired: 800,
      stock: 200,
      exchangeCount: 45,
      status: 'active'
    },
    {
      id: 3,
      name: '精美手机壳',
      description: '多款式可选',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100&h=100&fit=crop',
      pointsRequired: 2000,
      stock: 50,
      exchangeCount: 12,
      status: 'active'
    }
  ]
}

// 加载统计数据
const loadStatistics = () => {
  pointsStatistics.value = {
    totalIssued: 125680,
    dailyAverage: 1850,
    totalSpent: 89542,
    spendingRate: 71.2,
    topExchangeItems: [
      { id: 1, name: '10元优惠券', exchangeCount: 89 },
      { id: 2, name: '免运费券', exchangeCount: 45 },
      { id: 3, name: '精美手机壳', exchangeCount: 12 }
    ],
    sourceStats: [
      {
        source: 'shopping',
        sourceName: '购物消费',
        count: 1286,
        totalPoints: 89542,
        percentage: 68.5,
        average: 69.6
      },
      {
        source: 'signin',
        sourceName: '每日签到',
        count: 2145,
        totalPoints: 21450,
        percentage: 16.4,
        average: 10.0
      },
      {
        source: 'share',
        sourceName: '分享商品',
        count: 856,
        totalPoints: 4280,
        percentage: 3.3,
        average: 5.0
      },
      {
        source: 'invite',
        sourceName: '邀请好友',
        count: 234,
        totalPoints: 11700,
        percentage: 8.9,
        average: 50.0
      }
    ]
  }
}

// 添加积分规则
const addPointRule = () => {
  editingRule.value = null
  ruleForm.value = {
    category: 'shopping',
    name: '',
    description: '',
    value: '',
    unit: '',
    conditions: ''
  }
  showRuleModal.value = true
}

// 编辑积分规则
const editRule = (rule) => {
  editingRule.value = rule
  ruleForm.value = { ...rule }
  showRuleModal.value = true
}

// 保存积分规则
const saveRule = () => {
  if (!ruleForm.value.name || !ruleForm.value.value) {
    alert('请填写必填字段')
    return
  }

  if (editingRule.value) {
    // 更新现有规则
    Object.assign(editingRule.value, ruleForm.value)
  } else {
    // 添加新规则
    const newRule = {
      id: Date.now(),
      ...ruleForm.value,
      status: 'active'
    }
    pointRules.value[ruleForm.value.category].push(newRule)
  }

  closeRuleModal()
  alert('保存成功')
}

// 切换规则状态
const toggleRuleStatus = (rule) => {
  rule.status = rule.status === 'active' ? 'inactive' : 'active'
  alert(`规则已${rule.status === 'active' ? '启用' : '禁用'}`)
}

// 查看用户详情
const viewUserDetail = (user) => {
  currentUser.value = user
  showUserDetailModal.value = true
}

// 调整用户积分
const adjustPoints = (user) => {
  currentUser.value = user
  adjustForm.value = {
    type: 'add',
    points: '',
    reason: ''
  }
  showAdjustModal.value = true
}

// 确认调整积分
const confirmAdjust = () => {
  if (!adjustForm.value.points || !adjustForm.value.reason) {
    alert('请填写所有字段')
    return
  }

  const points = parseInt(adjustForm.value.points)
  const adjustment = adjustForm.value.type === 'add' ? points : -points

  // 更新用户积分
  currentUser.value.currentPoints += adjustment
  if (adjustForm.value.type === 'add') {
    currentUser.value.totalEarned += points
  } else {
    currentUser.value.totalSpent += points
  }

  // 添加积分记录
  const newRecord = {
    id: Date.now(),
    user: currentUser.value,
    type: adjustForm.value.type === 'add' ? 'earn' : 'spend',
    points: points,
    currentBalance: currentUser.value.currentPoints,
    relatedOrder: null,
    reason: adjustForm.value.reason,
    createTime: new Date().toISOString()
  }
  pointsRecords.value.unshift(newRecord)

  closeAdjustModal()
  alert('积分调整成功')
}

// 兑换商品管理
const addExchangeItem = () => {
  editingExchangeItem.value = null
  exchangeForm.value = {
    name: '',
    description: '',
    image: '',
    pointsRequired: '',
    stock: '',
    category: 'voucher'
  }
  showExchangeModal.value = true
}

const editExchangeItem = (item) => {
  editingExchangeItem.value = item
  exchangeForm.value = { ...item }
  showExchangeModal.value = true
}

const deleteExchangeItem = (item) => {
  if (confirm(`确定要删除兑换商品"${item.name}"吗？此操作不可恢复。`)) {
    const index = exchangeItems.value.findIndex(i => i.id === item.id)
    if (index > -1) {
      exchangeItems.value.splice(index, 1)
      alert('删除成功')

      // 记录操作日志
      console.log('删除兑换商品', {
        itemId: item.id,
        itemName: item.name,
        operator: '管理员',
        deleteTime: new Date().toISOString()
      })
    }
  }
}
const toggleItemStatus = (item) => {
  item.status = item.status === 'active' ? 'inactive' : 'active'
  alert(`商品已${item.status === 'active' ? '上架' : '下架'}`)
}

// 其他功能
const adjustUserPoints = () => {
  batchAdjustForm.value = {
    userType: 'all',
    adjustType: 'add',
    points: '',
    reason: '',
    conditions: {
      memberLevel: '',
      minPoints: '',
      maxPoints: '',
      registerDateStart: '',
      registerDateEnd: ''
    }
  }
  showBatchAdjustModal.value = true
}

const exportStatistics = () => {
  try {
    // 准备导出数据
    const exportData = []

    // 导出积分来源统计
    pointsStatistics.value.sourceStats.forEach(source => {
      exportData.push({
        type: '积分来源统计',
        item: source.sourceName,
        count: source.count,
        totalPoints: source.totalPoints,
        percentage: source.percentage,
        average: source.average,
        exportTime: new Date().toISOString()
      })
    })

    // 导出兑换商品统计
    pointsStatistics.value.topExchangeItems.forEach(item => {
      exportData.push({
        type: '热门兑换商品',
        item: item.name,
        count: item.exchangeCount,
        totalPoints: '-',
        percentage: '-',
        average: '-',
        exportTime: new Date().toISOString()
      })
    })

    // 导出用户积分统计
    usersList.value.forEach(user => {
      exportData.push({
        type: '用户积分统计',
        item: `${user.nickname}(${user.phone})`,
        count: '-',
        totalPoints: user.currentPoints,
        percentage: '-',
        average: '-',
        memberLevel: user.memberLevel,
        totalEarned: user.totalEarned,
        totalSpent: user.totalSpent,
        expiringPoints: user.expiringPoints,
        exportTime: new Date().toISOString()
      })
    })

    // 构建CSV头部
    const csvHeaders = [
      '统计类型',
      '项目名称',
      '数量/次数',
      '总积分',
      '占比(%)',
      '平均值',
      '会员等级',
      '累计获得',
      '累计消费',
      '即将过期',
      '导出时间'
    ]

    // 构建CSV内容
    const csvRows = exportData.map(row => [
      row.type,
      `"${row.item}"`,
      row.count || '-',
      row.totalPoints || '-',
      row.percentage || '-',
      row.average || '-',
      row.memberLevel || '-',
      row.totalEarned || '-',
      row.totalSpent || '-',
      row.expiringPoints || '-',
      new Date(row.exportTime).toLocaleString('zh-CN')
    ])

    // 合并头部和数据
    const csvContent = [csvHeaders, ...csvRows]
      .map(row => row.join(','))
      .join('\n')

    // 添加BOM以支持中文
    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], {
      type: 'text/csv;charset=utf-8;'
    })

    // 创建下载链接
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)

    // 生成文件名
    const now = new Date()
    const dateStr = now.toISOString().slice(0, 19).replace(/[:-]/g, '').replace('T', '_')
    link.setAttribute('download', `积分统计报表_${statsTimeRange.value}_${dateStr}.csv`)

    // 触发下载
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    // 清理资源
    URL.revokeObjectURL(url)

    // 显示成功消息
    alert(`成功导出 ${exportData.length} 条统计数据！`)

    // 记录操作日志
    console.log('积分统计报表导出成功', {
      exportTime: new Date().toISOString(),
      recordCount: exportData.length,
      timeRange: statsTimeRange.value,
      operator: '管理员'
    })

  } catch (error) {
    console.error('导出统计报表失败:', error)
    alert('导出失败：' + error.message)
  }
}
const filterRecords = () => {}
const searchRecords = () => {}
const searchUsers = () => {}
const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

// 关闭模态框
const closeRuleModal = () => {
  showRuleModal.value = false
  editingRule.value = null
}

const closeUserDetailModal = () => {
  showUserDetailModal.value = false
  currentUser.value = null
}

const closeAdjustModal = () => {
  showAdjustModal.value = false
  currentUser.value = null
}

const closeExchangeModal = () => {
  showExchangeModal.value = false
  editingExchangeItem.value = null
}

const closeBatchAdjustModal = () => {
  showBatchAdjustModal.value = false
}

// 保存兑换商品
const saveExchangeItem = () => {
  if (!exchangeForm.value.name || !exchangeForm.value.pointsRequired || !exchangeForm.value.stock) {
    alert('请填写必填字段')
    return
  }

  if (editingExchangeItem.value) {
    // 更新现有商品
    Object.assign(editingExchangeItem.value, exchangeForm.value)
    alert('商品更新成功')
  } else {
    // 添加新商品
    const newItem = {
      id: Date.now(),
      ...exchangeForm.value,
      pointsRequired: parseInt(exchangeForm.value.pointsRequired),
      stock: parseInt(exchangeForm.value.stock),
      exchangeCount: 0,
      status: 'active',
      image: exchangeForm.value.image || 'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=100&h=100&fit=crop'
    }
    exchangeItems.value.push(newItem)
    alert('商品添加成功')
  }

  closeExchangeModal()
}

// 确认批量调整积分
const confirmBatchAdjust = () => {
  if (!batchAdjustForm.value.points || !batchAdjustForm.value.reason) {
    alert('请填写所有必填字段')
    return
  }

  // 筛选用户
  let targetUsers = usersList.value
  const conditions = batchAdjustForm.value.conditions

  if (batchAdjustForm.value.userType !== 'all') {
    if (conditions.memberLevel) {
      targetUsers = targetUsers.filter(user => user.memberLevel === conditions.memberLevel)
    }
    if (conditions.minPoints) {
      targetUsers = targetUsers.filter(user => user.currentPoints >= parseInt(conditions.minPoints))
    }
    if (conditions.maxPoints) {
      targetUsers = targetUsers.filter(user => user.currentPoints <= parseInt(conditions.maxPoints))
    }
    if (conditions.registerDateStart) {
      targetUsers = targetUsers.filter(user => user.registerTime >= conditions.registerDateStart)
    }
    if (conditions.registerDateEnd) {
      targetUsers = targetUsers.filter(user => user.registerTime <= conditions.registerDateEnd + ' 23:59:59')
    }
  }

  if (targetUsers.length === 0) {
    alert('没有符合条件的用户')
    return
  }

  if (!confirm(`确定要为 ${targetUsers.length} 个用户${batchAdjustForm.value.adjustType === 'add' ? '增加' : '减少'} ${batchAdjustForm.value.points} 积分吗？`)) {
    return
  }

  const points = parseInt(batchAdjustForm.value.points)
  const adjustment = batchAdjustForm.value.adjustType === 'add' ? points : -points

  // 批量调整用户积分
  targetUsers.forEach(user => {
    user.currentPoints += adjustment
    if (batchAdjustForm.value.adjustType === 'add') {
      user.totalEarned += points
    } else {
      user.totalSpent += points
    }

    // 添加积分记录
    const newRecord = {
      id: Date.now() + Math.random(),
      user: user,
      type: batchAdjustForm.value.adjustType === 'add' ? 'earn' : 'spend',
      points: points,
      currentBalance: user.currentPoints,
      relatedOrder: null,
      reason: `批量调整：${batchAdjustForm.value.reason}`,
      createTime: new Date().toISOString()
    }
    pointsRecords.value.unshift(newRecord)
  })

  closeBatchAdjustModal()
  alert(`成功为 ${targetUsers.length} 个用户调整积分`)

  // 记录操作日志
  console.log('批量积分调整成功', {
    adjustTime: new Date().toISOString(),
    affectedUsers: targetUsers.length,
    adjustType: batchAdjustForm.value.adjustType,
    points: points,
    reason: batchAdjustForm.value.reason,
    operator: '管理员'
  })
}

// 辅助函数
const getRecordTypeText = (type) => {
  const typeMap = {
    earn: '获得积分',
    spend: '消费积分',
    expire: '积分过期',
    adjust: '手动调整'
  }
  return typeMap[type] || type
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<style scoped>
/* 基础样式复用积分管理样式，这里只展示关键差异部分 */
.points-management {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

/* 统计面板 */
.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  font-size: 36px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  border-radius: 50%;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

/* 主要内容 */
.main-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

/* 标签导航 */
.tab-navigation {
  display: flex;
  border-bottom: 1px solid #e0e0e0;
  background: #f8f9fa;
}

.tab-btn {
  padding: 15px 20px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.tab-btn:hover {
  background: #e9ecef;
  color: #333;
}

.tab-btn.active {
  color: #007bff;
  border-bottom-color: #007bff;
  background: white;
}

/* 标签页内容 */
.tab-content {
  padding: 0;
}

.tab-panel {
  padding: 20px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-header h3 {
  margin: 0;
  color: #333;
  font-size: 18px;
}

/* 积分规则 */
.rules-categories {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.category-section h4 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 16px;
  padding-bottom: 10px;
  border-bottom: 2px solid #007bff;
}

.rules-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.rule-item {
  display: grid;
  grid-template-columns: 2fr 1fr 100px 120px;
  gap: 20px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #007bff;
  align-items: center;
}

.rule-info {
  display: flex;
  flex-direction: column;
}

.rule-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 5px;
}

.rule-description {
  font-size: 13px;
  color: #666;
}

.rule-details {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.rule-value {
  font-size: 20px;
  font-weight: bold;
  color: #007bff;
}

.rule-unit {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-align: center;
}

.status-badge.active {
  background: #d4edda;
  color: #155724;
}

.status-badge.inactive {
  background: #f8d7da;
  color: #721c24;
}

.rule-actions {
  display: flex;
  gap: 5px;
}

.action-btn {
  padding: 6px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.edit-btn {
  background: #17a2b8;
  color: white;
}

.toggle-btn {
  background: #ffc107;
  color: #333;
}

.delete-btn {
  background: #dc3545;
  color: white;
}

/* 积分记录 */
.records-filters {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-select, .filter-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  width: 250px;
}

.records-list {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.list-header {
  display: grid;
  grid-template-columns: 1.5fr 120px 120px 120px 150px 200px 150px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.header-cell {
  padding: 12px 15px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
  text-align: center;
}

.record-item {
  display: grid;
  grid-template-columns: 1.5fr 120px 120px 120px 150px 200px 150px;
  border-bottom: 1px solid #f0f0f0;
}

.record-cell {
  padding: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  text-align: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
}

.user-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.user-phone {
  font-size: 12px;
  color: #666;
}

.type-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.type-badge.earn {
  background: #d4edda;
  color: #155724;
}

.type-badge.spend {
  background: #fff3cd;
  color: #856404;
}

.type-badge.expire {
  background: #f8d7da;
  color: #721c24;
}

.type-badge.adjust {
  background: #e2e3e5;
  color: #383d41;
}

.points-change {
  font-weight: 600;
  font-size: 16px;
}

.points-change.earn {
  color: #28a745;
}

.points-change.spend {
  color: #dc3545;
}

.current-balance {
  font-weight: 500;
  color: #333;
}

.related-order {
  color: #007bff;
  font-size: 12px;
}

.change-reason {
  font-size: 13px;
  color: #666;
}

.change-time {
  font-size: 12px;
  color: #999;
}

/* 用户积分查询 */
.user-search {
  display: flex;
  gap: 10px;
  align-items: center;
}

.adjust-btn {
  padding: 8px 12px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.users-list .list-header {
  grid-template-columns: 1.5fr 120px 120px 120px 120px 150px 120px;
}

.user-item {
  display: grid;
  grid-template-columns: 1.5fr 120px 120px 120px 120px 150px 120px;
  border-bottom: 1px solid #f0f0f0;
}

.user-cell {
  padding: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  text-align: center;
}

.user-level {
  font-size: 11px;
  background: #ffd700;
  color: #333;
  padding: 2px 6px;
  border-radius: 10px;
  margin-top: 2px;
}

.current-points {
  font-weight: 600;
  color: #007bff;
  font-size: 16px;
}

.total-earned {
  color: #28a745;
  font-weight: 500;
}

.total-spent {
  color: #dc3545;
  font-weight: 500;
}

.expiring-points {
  color: #666;
}

.expiring-points.warning {
  color: #dc3545;
  font-weight: 600;
}

.register-time {
  font-size: 12px;
  color: #999;
}

.view-btn {
  background: #17a2b8;
  color: white;
}

.adjust-btn {
  background: #28a745;
  color: white;
}

/* 兑换商品管理 */
.exchange-items {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.exchange-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: box-shadow 0.2s;
}

.exchange-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.item-image {
  flex-shrink: 0;
}

.item-image img {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.item-info {
  flex: 1;
}

.item-name {
  font-weight: 500;
  color: #333;
  font-size: 16px;
  margin-bottom: 5px;
}

.item-description {
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
}

.item-points {
  display: flex;
  align-items: baseline;
  gap: 5px;
}

.points-required {
  font-size: 20px;
  font-weight: bold;
  color: #dc3545;
}

.points-label {
  font-size: 12px;
  color: #666;
}

.item-stats {
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-weight: 600;
  color: #333;
  font-size: 16px;
}

.stat-label {
  font-size: 11px;
  color: #666;
}

.item-status {
  flex-shrink: 0;
}

.item-actions {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

/* 统计报表 */
.stats-filters {
  display: flex;
  gap: 10px;
  align-items: center;
}

.export-btn {
  padding: 8px 12px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.statistics-content {
  margin-top: 20px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stats-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

.stats-title {
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
  font-weight: 500;
  color: #333;
}

.stats-chart {
  padding: 20px;
}

.chart-placeholder {
  text-align: center;
  color: #6c757d;
  font-size: 16px;
  padding: 20px 0;
}

.chart-data {
  margin-top: 15px;
}

.data-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.data-item:last-child {
  border-bottom: none;
}

.data-label {
  color: #666;
  font-size: 14px;
}

.data-value {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.detailed-stats h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.stats-table {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.table-row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  border-bottom: 1px solid #f0f0f0;
}

.table-cell {
  padding: 12px 15px;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

/* 用户详情模态框 */
.user-detail {
  max-height: 500px;
  overflow-y: auto;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.profile-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-name {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 5px;
}

.profile-phone {
  color: #666;
  margin-bottom: 5px;
}

.profile-level {
  background: #ffd700;
  color: #333;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.points-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.summary-item {
  text-align: center;
}

.summary-value {
  font-size: 20px;
  font-weight: bold;
  color: #007bff;
  margin-bottom: 5px;
}

.summary-label {
  font-size: 12px;
  color: #666;
}

.points-history h4 {
  margin: 0 0 15px 0;
  color: #333;
}

.history-list {
  max-height: 200px;
  overflow-y: auto;
}

.history-item {
  display: grid;
  grid-template-columns: 120px 100px 80px 1fr;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
}

.history-time {
  font-size: 12px;
  color: #999;
}

.history-type {
  font-size: 12px;
  color: #666;
}

.history-points {
  font-weight: 600;
}

.history-points.earn {
  color: #28a745;
}

.history-points.spend {
  color: #dc3545;
}

.history-reason {
  font-size: 13px;
  color: #666;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 20px;
  padding: 20px;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  color: #333;
  border-radius: 4px;
  cursor: pointer;
}

.page-btn:hover:not(:disabled) {
  background: #f8f9fa;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.large {
  max-width: 800px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px;
  border-top: 1px solid #e0e0e0;
}

.cancel-btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background: white;
  color: #333;
  border-radius: 4px;
  cursor: pointer;
}

.cancel-btn:hover {
  background: #f8f9fa;
}

.confirm-btn {
  padding: 8px 16px;
  border: none;
  background: #007bff;
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.confirm-btn:hover {
  background: #0056b3;
}

/* 表单样式 */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.form-input, .form-select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  rows: 3;
  resize: vertical;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }

  .exchange-items {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .points-management {
    padding: 10px;
  }

  .stats-panel {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .tab-navigation {
    flex-wrap: wrap;
  }

  .tab-btn {
    flex: 1;
    min-width: 100px;
  }

  .rule-item {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(4, auto);
    gap: 10px;
    text-align: left;
  }

  .list-header, .record-item, .user-item {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(7, auto);
  }

  .header-cell, .record-cell, .user-cell {
    padding: 8px 15px;
    border-bottom: 1px solid #f0f0f0;
    text-align: left;
  }

  .exchange-item {
    flex-direction: column;
    text-align: center;
  }

  .item-stats {
    flex-direction: row;
    justify-content: center;
  }

  .item-actions {
    flex-direction: row;
    justify-content: center;
  }

  .points-summary {
    grid-template-columns: repeat(2, 1fr);
  }

  .history-item {
    grid-template-columns: 1fr;
    grid-template-rows: repeat(4, auto);
    gap: 5px;
  }

  .modal-content {
    width: 95%;
    margin: 10px;
  }
}

/* 新增模态框样式 */
.conditions-section {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 15px;
  margin: 15px 0;
  background: #f8f9fa;
}

.conditions-section h4 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 14px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-bottom: 15px;
}

.range-inputs {
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-input.small {
  flex: 1;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.date-range .form-input {
  flex: 1;
}

.range-inputs span,
.date-range span {
  color: #666;
  font-size: 14px;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .range-inputs,
  .date-range {
    flex-direction: column;
    align-items: stretch;
    gap: 5px;
  }

  .range-inputs span,
  .date-range span {
    text-align: center;
  }
}
</style>