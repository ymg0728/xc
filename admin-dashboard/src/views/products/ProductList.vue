<template>
  <div class="product-list">
    <!-- 页面标题和操作 -->
    <div class="page-header">
      <div class="header-left">
        <h1>🛍️ 商品管理</h1>
        <p>管理所有商品信息，控制前台商品展示内容</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="$router.push('/products/add')">
          <el-icon><Plus /></el-icon>
          添加商品
        </el-button>
        <el-button @click="exportProducts" :loading="exporting">
          <el-icon><Download /></el-icon>
          导出商品
        </el-button>
        <el-button @click="batchOperation" :disabled="selectedProducts.length === 0">
          <el-icon><Operation /></el-icon>
          批量操作
        </el-button>
      </div>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-card>
        <div class="search-form">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-input
                v-model="searchParams.keyword"
                placeholder="搜索商品名称、SKU、描述..."
                clearable
                @input="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.categoryId" placeholder="选择分类" clearable>
                <el-option label="全部分类" value="" />
                <el-option
                  v-for="category in categories"
                  :key="category.id"
                  :label="category.name"
                  :value="category.id"
                />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.status" placeholder="商品状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="上架中" value="active" />
                <el-option label="已下架" value="inactive" />
                <el-option label="草稿" value="draft" />
                <el-option label="售罄" value="soldout" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchParams.sortBy" placeholder="排序方式">
                <el-option label="创建时间" value="createdAt" />
                <el-option label="更新时间" value="updatedAt" />
                <el-option label="价格升序" value="price_asc" />
                <el-option label="价格降序" value="price_desc" />
                <el-option label="销量" value="salesCount" />
                <el-option label="库存" value="stock" />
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
              <div class="stats-icon total">📦</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.totalProducts }}</div>
                <div class="stats-label">总商品数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon active">✅</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.activeProducts }}</div>
                <div class="stats-label">上架商品</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon soldout">🔥</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.soldoutProducts }}</div>
                <div class="stats-label">售罄商品</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon lowstock">⚠️</div>
              <div class="stats-info">
                <div class="stats-number">{{ stats.lowStockProducts }}</div>
                <div class="stats-label">库存预警</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 商品列表 -->
    <div class="list-section">
      <el-card>
        <template #header>
          <div class="list-header">
            <span>商品列表 ({{ totalCount }})</span>
            <div class="list-actions">
              <el-button-group>
                <el-button
                  :type="viewMode === 'table' ? 'primary' : 'default'"
                  @click="viewMode = 'table'"
                >
                  <el-icon><List /></el-icon>
                  表格视图
                </el-button>
                <el-button
                  :type="viewMode === 'grid' ? 'primary' : 'default'"
                  @click="viewMode = 'grid'"
                >
                  <el-icon><Grid /></el-icon>
                  卡片视图
                </el-button>
              </el-button-group>
            </div>
          </div>
        </template>

        <!-- 表格视图 -->
        <div v-if="viewMode === 'table'">
          <el-table
            v-loading="loading"
            :data="products"
            @selection-change="handleSelectionChange"
            stripe
            style="width: 100%"
          >
            <el-table-column type="selection" width="55" />

            <el-table-column label="商品信息" min-width="300">
              <template #default="{ row }">
                <div class="product-info-cell">
                  <div class="product-image">
                    <img :src="row.images?.[0] || '/placeholder-product.jpg'" :alt="row.name" />
                    <div v-if="row.isRecommended" class="recommend-badge">推荐</div>
                  </div>
                  <div class="product-details">
                    <div class="product-name">{{ row.name }}</div>
                    <div class="product-sku">SKU: {{ row.sku }}</div>
                    <div v-if="row.tags?.length" class="product-tags">
                      <el-tag
                        v-for="tag in row.tags.slice(0, 3)"
                        :key="tag"
                        size="small"
                        type="info"
                      >
                        {{ tag }}
                      </el-tag>
                    </div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="分类" width="120">
              <template #default="{ row }">
                <el-tag v-if="row.category" size="small">{{ row.category.name }}</el-tag>
                <span v-else class="text-placeholder">未分类</span>
              </template>
            </el-table-column>

            <el-table-column label="价格" width="120" sortable="custom">
              <template #default="{ row }">
                <div class="price-cell">
                  <div class="current-price">¥{{ row.price }}</div>
                  <div v-if="row.originalPrice && row.originalPrice !== row.price" class="original-price">
                    ¥{{ row.originalPrice }}
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column label="库存" width="100" sortable="custom">
              <template #default="{ row }">
                <div class="stock-cell" :class="getStockStatus(row.stock)">
                  {{ row.stock }}
                </div>
              </template>
            </el-table-column>

            <el-table-column label="销量" width="100" sortable="custom">
              <template #default="{ row }">
                <span class="sales-count">{{ row.salesCount || 0 }}</span>
              </template>
            </el-table-column>

            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column label="更新时间" width="160" sortable="custom">
              <template #default="{ row }">
                {{ formatDate(row.updatedAt) }}
              </template>
            </el-table-column>

            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <div class="action-buttons">
                  <el-button size="small" @click="previewProduct(row)">
                    <el-icon><View /></el-icon>
                    预览
                  </el-button>
                  <el-button size="small" type="primary" @click="editProduct(row)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-dropdown @command="handleAction">
                    <el-button size="small">
                      更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                    </el-button>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item :command="`clone_${row.id}`">
                          <el-icon><CopyDocument /></el-icon>复制商品
                        </el-dropdown-item>
                        <el-dropdown-item :command="`toggle_${row.id}`">
                          <el-icon><Switch /></el-icon>
                          {{ row.status === 'active' ? '下架' : '上架' }}
                        </el-dropdown-item>
                        <el-dropdown-item :command="`recommend_${row.id}`">
                          <el-icon><Star /></el-icon>
                          {{ row.isRecommended ? '取消推荐' : '设为推荐' }}
                        </el-dropdown-item>
                        <el-dropdown-item :command="`delete_${row.id}`" class="danger">
                          <el-icon><Delete /></el-icon>删除商品
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 卡片视图 -->
        <div v-else class="grid-view">
          <div v-loading="loading" class="product-grid">
            <div
              v-for="product in products"
              :key="product.id"
              class="product-card"
              @click="selectProduct(product)"
            >
              <div class="card-checkbox">
                <el-checkbox
                  :model-value="selectedProducts.includes(product)"
                  @change="toggleSelection(product)"
                />
              </div>

              <div class="card-image">
                <img :src="product.images?.[0] || '/placeholder-product.jpg'" :alt="product.name" />
                <div v-if="product.isRecommended" class="recommend-badge">推荐</div>
                <div class="image-overlay">
                  <el-button size="small" @click.stop="previewProduct(product)">
                    <el-icon><View /></el-icon>
                  </el-button>
                  <el-button size="small" type="primary" @click.stop="editProduct(product)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>

              <div class="card-content">
                <div class="product-name">{{ product.name }}</div>
                <div class="product-sku">SKU: {{ product.sku }}</div>

                <div class="price-info">
                  <span class="current-price">¥{{ product.price }}</span>
                  <span v-if="product.originalPrice && product.originalPrice !== product.price" class="original-price">
                    ¥{{ product.originalPrice }}
                  </span>
                </div>

                <div class="product-stats">
                  <span class="stock" :class="getStockStatus(product.stock)">
                    库存: {{ product.stock }}
                  </span>
                  <span class="sales">销量: {{ product.salesCount || 0 }}</span>
                </div>

                <div class="card-footer">
                  <el-tag :type="getStatusType(product.status)" size="small">
                    {{ getStatusText(product.status) }}
                  </el-tag>
                  <span class="update-time">{{ formatDate(product.updatedAt) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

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

    <!-- 商品预览对话框 -->
    <el-dialog
      v-model="showPreviewDialog"
      title="商品预览"
      width="800px"
      @close="previewProduct = null"
    >
      <div v-if="previewProductData" class="product-preview">
        <!-- 小程序样式预览 -->
        <div class="miniprogram-preview">
          <div class="preview-device">
            <div class="preview-screen">
              <div class="preview-header">
                <el-icon><ArrowLeft /></el-icon>
                <span>商品详情</span>
                <el-icon><Share /></el-icon>
              </div>

              <div class="product-images">
                <swiper :slides-per-view="1" :pagination="true">
                  <swiper-slide v-for="(image, index) in previewProductData.images" :key="index">
                    <img :src="image" :alt="`商品图片${index + 1}`" />
                  </swiper-slide>
                </swiper>
              </div>

              <div class="product-info">
                <div class="product-title">{{ previewProductData.name }}</div>
                <div class="product-subtitle">{{ previewProductData.subtitle }}</div>

                <div class="price-section">
                  <span class="current-price">¥{{ previewProductData.price }}</span>
                  <span v-if="previewProductData.originalPrice" class="original-price">
                    ¥{{ previewProductData.originalPrice }}
                  </span>
                  <div class="sales-info">
                    <span>已售 {{ previewProductData.salesCount || 0 }} 件</span>
                    <span>库存 {{ previewProductData.stock }} 件</span>
                  </div>
                </div>

                <div v-if="previewProductData.tags?.length" class="tags-section">
                  <el-tag
                    v-for="tag in previewProductData.tags"
                    :key="tag"
                    size="small"
                    class="product-tag"
                  >
                    {{ tag }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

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
              <el-option label="批量上架" value="active" />
              <el-option label="批量下架" value="inactive" />
              <el-option label="批量删除" value="delete" />
              <el-option label="批量分类" value="category" />
              <el-option label="批量推荐" value="recommend" />
            </el-select>
          </el-form-item>

          <el-form-item v-if="batchAction === 'category'" label="目标分类">
            <el-select v-model="batchCategoryId" placeholder="选择分类">
              <el-option
                v-for="category in categories"
                :key="category.id"
                :label="category.name"
                :value="category.id"
              />
            </el-select>
          </el-form-item>

          <div class="selected-products-info">
            <p>已选择 {{ selectedProducts.length }} 个商品</p>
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

    <!-- 商品编辑对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="编辑商品信息"
      width="800px"
      @close="cancelEdit"
    >
      <div v-if="editingProduct" class="product-edit-form">
        <el-form :model="editingProduct" label-width="120px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="商品名称">
                <el-input v-model="editingProduct.name" placeholder="请输入商品名称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="SKU编码">
                <el-input v-model="editingProduct.sku" placeholder="请输入SKU编码" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="商品副标题">
            <el-input v-model="editingProduct.subtitle" type="textarea" :rows="2" placeholder="请输入商品副标题" />
          </el-form-item>

          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="售价">
                <el-input-number v-model="editingProduct.price" :min="0" :precision="2" placeholder="售价" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="原价">
                <el-input-number v-model="editingProduct.originalPrice" :min="0" :precision="2" placeholder="原价" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="库存">
                <el-input-number v-model="editingProduct.stock" :min="0" placeholder="库存" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="商品分类">
                <el-select v-model="editingProduct.category.id" placeholder="选择分类" style="width: 100%">
                  <el-option
                    v-for="category in categories"
                    :key="category.id"
                    :label="category.name"
                    :value="category.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="商品状态">
                <el-select v-model="editingProduct.status" placeholder="选择状态" style="width: 100%">
                  <el-option label="上架中" value="active" />
                  <el-option label="已下架" value="inactive" />
                  <el-option label="草稿" value="draft" />
                  <el-option label="售罄" value="soldout" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="是否推荐">
                <el-switch v-model="editingProduct.isRecommended" active-text="推荐" inactive-text="不推荐" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="是否热销">
                <el-switch v-model="editingProduct.isHot" active-text="热销" inactive-text="普通" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="商品描述">
            <el-input v-model="editingProduct.description" type="textarea" :rows="3" placeholder="请输入商品描述" />
          </el-form-item>

          <el-form-item label="商品标签">
            <el-input v-model="editingProductTags" placeholder="请输入标签，多个标签用逗号分隔" />
          </el-form-item>

          <div class="frontend-sync-info">
            <el-alert
              title="前台同步提示"
              description="修改后将实时同步至微信小程序前台，用户可立即看到更新内容"
              type="info"
              :closable="false"
              show-icon
            />
          </div>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="cancelEdit">取消</el-button>
        <el-button type="primary" @click="saveEditProduct">
          保存并同步到前台
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, Download, Operation, Search, Refresh, List, Grid, View, Edit,
  ArrowDown, CopyDocument, Switch, Star, Delete, ArrowLeft, Share
} from '@element-plus/icons-vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import 'swiper/css'
import 'swiper/css/pagination'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const exporting = ref(false)
const batchProcessing = ref(false)
const products = ref([])
const categories = ref([])
const selectedProducts = ref([])
const viewMode = ref('table')
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 模拟完整的商品数据（基于前台分析的真实数据结构）
const mockProducts = ref([
  {
    id: '1',
    name: 'iPhone 15 Pro 256GB 钛金属',
    sku: 'APL-IP15P-256-TI',
    subtitle: '航空级钛金属设计，A17 Pro芯片，专业摄影系统',
    price: 9999,
    originalPrice: 10999,
    stock: 88,
    salesCount: 2456,
    status: 'active',
    isRecommended: true,
    isHot: true,
    isNew: true,
    discount: 9.1,
    category: { id: 'digital_phones', name: '智能手机' },
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&h=600&fit=crop'
    ],
    videos: [
      {
        url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
        poster: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600&h=600&fit=crop',
        duration: '2:30',
        title: 'iPhone 15 Pro 产品亮点介绍'
      }
    ],
    tags: ['热销', '新品', '5G', '专业摄影'],
    colors: [
      { name: '钛金属', code: '#C0C0C0', stock: 30 },
      { name: '深空黑', code: '#1C1C1E', stock: 25 },
      { name: '白色钛金属', code: '#F9F9F9', stock: 33 }
    ],
    sizes: [
      { name: '128GB', stock: 20, priceAdd: 0 },
      { name: '256GB', stock: 35, priceAdd: 800 },
      { name: '512GB', stock: 15, priceAdd: 2000 }
    ],
    variants: [
      { name: '单机版', quantity: 1, price: 9999, originalPrice: 10999 },
      { name: '套装版', quantity: 1, price: 11299, originalPrice: 12599, description: '含保护壳+钢化膜' }
    ],
    specifications: {
      brand: 'Apple',
      model: 'iPhone 15 Pro',
      processor: 'A17 Pro芯片',
      screenSize: '6.1英寸',
      camera: '48MP主摄+三摄系统',
      battery: '3274mAh',
      weight: '187g',
      material: '钛金属'
    },
    description: '采用航空级钛金属设计，搭载A17 Pro芯片，配备专业摄影系统',
    detailDescription: '革命性的A17 Pro芯片带来极致性能，专业级摄影系统让每个瞬间都成为大片',
    features: [
      '🏆 A17 Pro芯片，3纳米制程工艺',
      '📸 48MP主摄+三摄系统，专业摄影',
      '💎 航空级钛金属设计，轻盈坚固',
      '🔋 全天候续航，视频播放23小时'
    ],
    rating: 4.9,
    reviewCount: 1856,
    createdAt: '2024-03-20 10:30:00',
    updatedAt: '2024-03-25 15:45:00'
  },
  {
    id: '2',
    name: '华为Mate60 Pro 512GB 雅川青',
    sku: 'HW-M60P-512-YCQ',
    subtitle: '卫星通话技术，麒麟9000s芯片，超感知摄影',
    price: 6999,
    originalPrice: 7999,
    stock: 45,
    salesCount: 1876,
    status: 'active',
    isRecommended: true,
    isHot: false,
    isNew: false,
    discount: 8.7,
    category: { id: 'digital_phones', name: '智能手机' },
    images: [
      'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1566479179817-61928db35f1d?w=600&h=600&fit=crop'
    ],
    tags: ['卫星通话', '5G', '专业摄影', '国产芯片'],
    colors: [
      { name: '雅川青', code: '#4A6741', stock: 20 },
      { name: '雅丹黑', code: '#2C2C2C', stock: 15 },
      { name: '白沙银', code: '#E8E8E8', stock: 10 }
    ],
    specifications: {
      brand: '华为',
      model: 'Mate60 Pro',
      processor: '麒麟9000s',
      screenSize: '6.82英寸',
      camera: '50MP超感知摄像头',
      battery: '5000mAh'
    },
    rating: 4.8,
    reviewCount: 1245,
    createdAt: '2024-03-18 14:20:00',
    updatedAt: '2024-03-24 09:15:00'
  },
  {
    id: '3',
    name: '一次性防护服 SMS无纺布 医用级别',
    sku: 'MED-FHS-SMS-01',
    subtitle: '医用级别防护，SMS无纺布材质，反穿式设计',
    price: 12.8,
    originalPrice: 18.6,
    stock: 9856,
    salesCount: 15678,
    status: 'active',
    isRecommended: false,
    isHot: true,
    isNew: false,
    discount: 6.9,
    category: { id: 'medical_protection', name: '医疗防护' },
    images: [
      '/images/protective-clothing/main01.jpg',
      '/images/protective-clothing/detail01.jpg',
      '/images/protective-clothing/detail02.jpg'
    ],
    tags: ['医用级别', 'SMS材质', '一次性', '防护'],
    sizes: [
      { name: '均码(120*140cm)', stock: 9856, priceAdd: 0 }
    ],
    variants: [
      { name: '单件装', quantity: 1, price: 12.8, originalPrice: 18.6 },
      { name: '10件装', quantity: 10, price: 98, originalPrice: 156, description: '批发优惠价' },
      { name: '100件装', quantity: 100, price: 880, originalPrice: 1560, description: '超值批发价' }
    ],
    specifications: {
      material: 'SMS无纺布',
      weight: '45g/m²',
      size: '120*140cm',
      type: '反穿式',
      standard: '医用级别',
      usage: '一次性使用'
    },
    description: '医用级别防护服，采用SMS无纺布材质，符合医疗防护标准',
    rating: 4.7,
    reviewCount: 3456,
    createdAt: '2024-03-15 08:40:00',
    updatedAt: '2024-03-23 11:20:00'
  },
  {
    id: '4',
    name: 'UNIQLO 轻型羽绒服 90%白鸭绒',
    sku: 'UNI-YRS-90WYR-001',
    subtitle: '90%白鸭绒填充，650蓬松度，可压缩便携设计',
    price: 299,
    originalPrice: 399,
    stock: 156,
    salesCount: 876,
    status: 'active',
    isRecommended: false,
    isHot: false,
    isNew: true,
    discount: 7.5,
    category: { id: 'fashion_outerwear', name: '外套' },
    images: [
      'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&h=600&fit=crop'
    ],
    tags: ['羽绒服', '便携', '保暖', '时尚'],
    colors: [
      { name: '黑色', code: '#000000', stock: 45 },
      { name: '深蓝', code: '#1E3A8A', stock: 38 },
      { name: '卡其色', code: '#C3B091', stock: 42 },
      { name: '白色', code: '#FFFFFF', stock: 31 }
    ],
    sizes: [
      { name: 'S', stock: 25, priceAdd: 0 },
      { name: 'M', stock: 45, priceAdd: 0 },
      { name: 'L', stock: 38, priceAdd: 0 },
      { name: 'XL', stock: 28, priceAdd: 0 },
      { name: 'XXL', stock: 20, priceAdd: 20 }
    ],
    specifications: {
      filling: '90%白鸭绒',
      material: '防水涂层面料',
      weight: '约350g',
      waterproof: '抗泼水处理',
      season: '秋冬季',
      style: '休闲商务'
    },
    rating: 4.6,
    reviewCount: 567,
    createdAt: '2024-03-12 16:15:00',
    updatedAt: '2024-03-22 14:30:00'
  },
  {
    id: '5',
    name: 'SK-II 神仙水护肤精华 230ml',
    sku: 'SKII-SXS-230ML-01',
    subtitle: '90% Pitera™精华，改善肌肤质感，焕发自然光泽',
    price: 1690,
    originalPrice: 1980,
    stock: 89,
    salesCount: 445,
    status: 'active',
    isRecommended: true,
    isHot: false,
    isNew: false,
    discount: 8.5,
    category: { id: 'beauty_skincare', name: '护肤品' },
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=600&fit=crop',
      'https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=600&h=600&fit=crop'
    ],
    tags: ['神仙水', 'Pitera', '精华', '日本制造'],
    specifications: {
      type: '护肤精华',
      skinType: '所有肌肤类型',
      mainIngredient: '90% Pitera™',
      function: '改善肌肤质感',
      origin: '日本',
      size: '230ml'
    },
    rating: 4.8,
    reviewCount: 1234,
    createdAt: '2024-03-10 12:00:00',
    updatedAt: '2024-03-21 16:45:00'
  }
])

// 搜索参数
const searchParams = reactive({
  keyword: '',
  categoryId: '',
  status: '',
  sortBy: 'updatedAt',
  dateRange: []
})

// 统计数据
const stats = ref({
  totalProducts: 0,
  activeProducts: 0,
  soldoutProducts: 0,
  lowStockProducts: 0
})

// 预览相关
const showPreviewDialog = ref(false)
const previewProductData = ref(null)

// 批量操作相关
const showBatchDialog = ref(false)
const batchAction = ref('')
const batchCategoryId = ref('')

// 编辑对话框相关
const showEditDialog = ref(false)
const editingProduct = ref(null)
const editingProductTags = ref('')

// 监听编辑商品变化
watch(() => editingProduct.value, (newVal) => {
  if (newVal && newVal.tags) {
    editingProductTags.value = newVal.tags.join(', ')
  }
}, { immediate: true, deep: true })

watch(() => editingProductTags.value, (newVal) => {
  if (editingProduct.value && newVal) {
    editingProduct.value.tags = newVal.split(',').map(tag => tag.trim()).filter(tag => tag)
  }
})

// 前台同步功能
const syncToFrontend = async (action, data) => {
  try {
    console.log(`🔄 同步到前台: ${action}`, data)

    // 模拟WebSocket推送或API通知
    await new Promise(resolve => setTimeout(resolve, 300))

    const notifications = {
      'product_created': `新商品「${data.name}」已上架，用户可在小程序中查看`,
      'product_status_changed': `商品「${data.name}」状态已更新为${data.status === 'active' ? '上架' : '下架'}`,
      'product_recommendation_changed': `商品「${data.name}」${data.isRecommended ? '已加入' : '已移出'}推荐列表`,
      'product_deleted': `商品「${data.name}」已从小程序中移除`,
      'product_updated': `商品「${data.name}」信息已更新`,
      'products_batch_updated': `批量操作完成，共${data.count}个商品受影响`
    }

    ElMessage({
      message: notifications[action] || '同步完成',
      type: 'info',
      duration: 2000,
      showClose: true
    })

  } catch (error) {
    console.error('同步到前台失败:', error)
  }
}

// 方法
const loadProducts = async () => {
  loading.value = true
  try {
    // 模拟API调用，使用本地模拟数据
    await new Promise(resolve => setTimeout(resolve, 500)) // 模拟网络延迟

    let filteredProducts = [...mockProducts.value]

    // 应用搜索过滤
    if (searchParams.keyword) {
      const keyword = searchParams.keyword.toLowerCase()
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(keyword) ||
        product.sku.toLowerCase().includes(keyword) ||
        product.tags.some(tag => tag.toLowerCase().includes(keyword))
      )
    }

    if (searchParams.categoryId) {
      filteredProducts = filteredProducts.filter(product =>
        product.category.id === searchParams.categoryId
      )
    }

    if (searchParams.status) {
      filteredProducts = filteredProducts.filter(product =>
        product.status === searchParams.status
      )
    }

    // 应用排序
    if (searchParams.sortBy) {
      filteredProducts.sort((a, b) => {
        switch (searchParams.sortBy) {
          case 'price_asc':
            return a.price - b.price
          case 'price_desc':
            return b.price - a.price
          case 'salesCount':
            return b.salesCount - a.salesCount
          case 'stock':
            return b.stock - a.stock
          case 'createdAt':
            return new Date(b.createdAt) - new Date(a.createdAt)
          case 'updatedAt':
          default:
            return new Date(b.updatedAt) - new Date(a.updatedAt)
        }
      })
    }

    // 应用分页
    const startIndex = (currentPage.value - 1) * pageSize.value
    const endIndex = startIndex + pageSize.value

    products.value = filteredProducts.slice(startIndex, endIndex)
    totalCount.value = filteredProducts.length

    console.log('📦 商品数据加载完成:', {
      总数: filteredProducts.length,
      当前页: products.value.length,
      页码: currentPage.value
    })

  } catch (error) {
    console.error('加载商品失败:', error)
    ElMessage.error('加载商品失败')
  } finally {
    loading.value = false
  }
}

const loadCategories = async () => {
  try {
    // 模拟分类数据（基于前台分析的真实分类结构）
    categories.value = [
      { id: 'digital_phones', name: '智能手机' },
      { id: 'digital_computers', name: '电脑办公' },
      { id: 'digital_accessories', name: '数码配件' },
      { id: 'fashion_clothing', name: '服装' },
      { id: 'fashion_outerwear', name: '外套' },
      { id: 'fashion_shoes', name: '鞋靴' },
      { id: 'home_furniture', name: '家具' },
      { id: 'home_decoration', name: '家居饰品' },
      { id: 'home_storage', name: '收纳整理' },
      { id: 'beauty_skincare', name: '护肤品' },
      { id: 'beauty_makeup', name: '彩妆' },
      { id: 'beauty_perfume', name: '香水' },
      { id: 'medical_protection', name: '医疗防护' }
    ]
    console.log('📂 分类数据加载完成:', categories.value.length, '个分类')
  } catch (error) {
    console.error('加载分类失败:', error)
  }
}

const loadStats = async () => {
  try {
    // 基于模拟数据计算统计信息
    const allProducts = mockProducts.value

    stats.value = {
      totalProducts: allProducts.length,
      activeProducts: allProducts.filter(p => p.status === 'active').length,
      soldoutProducts: allProducts.filter(p => p.stock <= 0).length,
      lowStockProducts: allProducts.filter(p => p.stock > 0 && p.stock <= 10).length
    }

    console.log('📊 统计数据计算完成:', stats.value)
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadProducts()
}

const resetSearch = () => {
  Object.assign(searchParams, {
    keyword: '',
    categoryId: '',
    status: '',
    sortBy: 'updatedAt',
    dateRange: []
  })
  handleSearch()
}

const handleSelectionChange = (selection) => {
  selectedProducts.value = selection
}

const toggleSelection = (product) => {
  const index = selectedProducts.value.indexOf(product)
  if (index > -1) {
    selectedProducts.value.splice(index, 1)
  } else {
    selectedProducts.value.push(product)
  }
}

const selectProduct = (product) => {
  toggleSelection(product)
}

const previewProduct = (product) => {
  previewProductData.value = product
  showPreviewDialog.value = true
}

const editProduct = (product) => {
  // 简化版本：直接在当前页面显示编辑对话框
  showEditDialog.value = true
  editingProduct.value = { ...product }
}

const handleAction = async (command) => {
  const [action, productId] = command.split('_')
  const product = products.value.find(p => p.id === productId)

  if (!product) return

  switch (action) {
    case 'clone':
      await cloneProduct(product)
      break
    case 'toggle':
      await toggleProductStatus(product)
      break
    case 'recommend':
      await toggleRecommendation(product)
      break
    case 'delete':
      await deleteProduct(product)
      break
  }
}

const cloneProduct = async (product) => {
  try {
    // 模拟复制商品
    const clonedProduct = {
      ...product,
      id: `${product.id}_copy_${Date.now()}`,
      name: `${product.name} (复制)`,
      sku: `${product.sku}_COPY`,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      salesCount: 0 // 复制商品销量从0开始
    }

    mockProducts.value.unshift(clonedProduct)
    ElMessage.success(`商品复制成功：${clonedProduct.name}`)

    // 同步到前台 - 模拟推送新商品到小程序
    await syncToFrontend('product_created', clonedProduct)
    loadProducts()
    loadStats()
  } catch (error) {
    console.error('复制商品失败:', error)
    ElMessage.error('复制商品失败')
  }
}

const toggleProductStatus = async (product) => {
  try {
    const newStatus = product.status === 'active' ? 'inactive' : 'active'

    // 更新本地数据
    const productIndex = mockProducts.value.findIndex(p => p.id === product.id)
    if (productIndex > -1) {
      mockProducts.value[productIndex].status = newStatus
      mockProducts.value[productIndex].updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
    }

    product.status = newStatus
    ElMessage.success(`商品已${newStatus === 'active' ? '上架' : '下架'}`)

    // 同步到前台 - 模拟实时更新小程序商品状态
    await syncToFrontend('product_status_changed', {
      productId: product.id,
      status: newStatus,
      name: product.name
    })

    loadStats()
  } catch (error) {
    console.error('切换状态失败:', error)
    ElMessage.error('操作失败')
  }
}

const toggleRecommendation = async (product) => {
  try {
    const isRecommended = !product.isRecommended

    // 更新本地数据
    const productIndex = mockProducts.value.findIndex(p => p.id === product.id)
    if (productIndex > -1) {
      mockProducts.value[productIndex].isRecommended = isRecommended
      mockProducts.value[productIndex].updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
    }

    product.isRecommended = isRecommended
    ElMessage.success(`${isRecommended ? '已设为推荐' : '已取消推荐'}`)

    // 同步到前台 - 模拟实时更新小程序推荐列表
    await syncToFrontend('product_recommendation_changed', {
      productId: product.id,
      isRecommended: isRecommended,
      name: product.name
    })

  } catch (error) {
    console.error('设置推荐失败:', error)
    ElMessage.error('操作失败')
  }
}

const deleteProduct = async (product) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除商品"${product.name}"吗？此操作不可撤销。`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    // 从本地数据中删除
    const productIndex = mockProducts.value.findIndex(p => p.id === product.id)
    if (productIndex > -1) {
      mockProducts.value.splice(productIndex, 1)
    }

    ElMessage.success('商品删除成功')

    // 同步到前台 - 模拟从小程序中移除商品
    await syncToFrontend('product_deleted', {
      productId: product.id,
      name: product.name
    })

    loadProducts()
    loadStats()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除商品失败:', error)
      ElMessage.error('删除商品失败')
    }
  }
}

const batchOperation = () => {
  if (selectedProducts.value.length === 0) {
    ElMessage.warning('请先选择商品')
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
    const productIds = selectedProducts.value.map(p => p.id)
    let updatedCount = 0

    // 执行批量操作
    for (const productId of productIds) {
      const productIndex = mockProducts.value.findIndex(p => p.id === productId)
      if (productIndex === -1) continue

      const product = mockProducts.value[productIndex]
      let updated = false

      switch (batchAction.value) {
        case 'active':
          if (product.status !== 'active') {
            mockProducts.value[productIndex].status = 'active'
            updated = true
          }
          break

        case 'inactive':
          if (product.status !== 'inactive') {
            mockProducts.value[productIndex].status = 'inactive'
            updated = true
          }
          break

        case 'delete':
          mockProducts.value.splice(productIndex, 1)
          updated = true
          break

        case 'category':
          if (batchCategoryId.value && product.category.id !== batchCategoryId.value) {
            const targetCategory = categories.value.find(c => c.id === batchCategoryId.value)
            if (targetCategory) {
              mockProducts.value[productIndex].category = targetCategory
              updated = true
            }
          }
          break

        case 'recommend':
          if (!product.isRecommended) {
            mockProducts.value[productIndex].isRecommended = true
            updated = true
          }
          break
      }

      if (updated) {
        if (batchAction.value !== 'delete') {
          mockProducts.value[productIndex].updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19)
        }
        updatedCount++
      }
    }

    // 批量同步到前台
    await syncToFrontend('products_batch_updated', {
      action: batchAction.value,
      productIds: productIds,
      count: updatedCount,
      categoryId: batchCategoryId.value
    })

    ElMessage.success(`批量操作成功，共处理 ${updatedCount} 个商品`)
    showBatchDialog.value = false
    selectedProducts.value = []
    batchAction.value = ''
    batchCategoryId.value = ''
    loadProducts()
    loadStats()
  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('批量操作失败')
  } finally {
    batchProcessing.value = false
  }
}

const exportProducts = async () => {
  exporting.value = true
  try {
    // 模拟导出功能 - 生成CSV数据
    let filteredProducts = [...mockProducts.value]

    // 应用当前的搜索筛选条件
    if (searchParams.keyword) {
      const keyword = searchParams.keyword.toLowerCase()
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(keyword) ||
        product.sku.toLowerCase().includes(keyword)
      )
    }

    if (searchParams.categoryId) {
      filteredProducts = filteredProducts.filter(product =>
        product.category.id === searchParams.categoryId
      )
    }

    if (searchParams.status) {
      filteredProducts = filteredProducts.filter(product =>
        product.status === searchParams.status
      )
    }

    // 生成CSV内容
    const csvHeaders = '商品ID,商品名称,SKU,价格,原价,库存,销量,状态,分类,是否推荐,创建时间,更新时间\n'
    const csvData = filteredProducts.map(product => {
      return [
        product.id,
        `"${product.name}"`,
        product.sku,
        product.price,
        product.originalPrice || '',
        product.stock,
        product.salesCount || 0,
        getStatusText(product.status),
        product.category.name,
        product.isRecommended ? '是' : '否',
        product.createdAt,
        product.updatedAt
      ].join(',')
    }).join('\n')

    const csvContent = csvHeaders + csvData

    // 下载文件
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `商品列表_${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    window.URL.revokeObjectURL(url)

    ElMessage.success(`商品导出成功，共导出 ${filteredProducts.length} 个商品`)
  } catch (error) {
    console.error('导出商品失败:', error)
    ElMessage.error('导出商品失败')
  } finally {
    exporting.value = false
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadProducts()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadProducts()
}

// 工具函数
const getStatusType = (status) => {
  const types = {
    'active': 'success',
    'inactive': 'info',
    'draft': 'warning',
    'soldout': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    'active': '上架中',
    'inactive': '已下架',
    'draft': '草稿',
    'soldout': '售罄'
  }
  return texts[status] || status
}

const getStockStatus = (stock) => {
  if (stock <= 0) return 'soldout'
  if (stock <= 10) return 'low'
  return 'normal'
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
}

// 编辑商品功能
const saveEditProduct = async () => {
  if (!editingProduct.value) return

  try {
    // 更新分类信息
    if (editingProduct.value.category.id) {
      const selectedCategory = categories.value.find(c => c.id === editingProduct.value.category.id)
      if (selectedCategory) {
        editingProduct.value.category = selectedCategory
      }
    }

    // 更新本地数据
    const productIndex = mockProducts.value.findIndex(p => p.id === editingProduct.value.id)
    if (productIndex > -1) {
      mockProducts.value[productIndex] = {
        ...editingProduct.value,
        updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
      }

      // 更新当前列表中的对应项
      const currentProductIndex = products.value.findIndex(p => p.id === editingProduct.value.id)
      if (currentProductIndex > -1) {
        products.value[currentProductIndex] = mockProducts.value[productIndex]
      }
    }

    // 同步到前台
    await syncToFrontend('product_updated', editingProduct.value)

    ElMessage.success('商品信息更新成功，已同步至小程序')
    showEditDialog.value = false
    editingProduct.value = null
    editingProductTags.value = ''
    loadStats() // 更新统计数据
  } catch (error) {
    console.error('更新商品失败:', error)
    ElMessage.error('更新商品失败')
  }
}

const cancelEdit = () => {
  showEditDialog.value = false
  editingProduct.value = null
}

// 生命周期
onMounted(() => {
  console.log('🚀 商品管理系统初始化...')
  loadProducts()
  loadCategories()
  loadStats()

  // 模拟显示初始化成功消息
  setTimeout(() => {
    ElMessage({
      message: '🎉 商品管理系统加载完成，可实时同步至前台小程序',
      type: 'success',
      duration: 3000
    })
  }, 1000)
})

// 监听器
watch(() => searchParams.sortBy, () => {
  handleSearch()
})
</script>

<style scoped>
.product-list {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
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
.stats-icon.active { background: rgba(103, 194, 58, 0.1); }
.stats-icon.soldout { background: rgba(245, 108, 108, 0.1); }
.stats-icon.lowstock { background: rgba(230, 162, 60, 0.1); }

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

.product-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  background: #F5F7FA;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.recommend-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  background: #e74c3c;
  color: white;
  font-size: 10px;
  padding: 2px 4px;
  border-radius: 3px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-sku {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.product-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.price-cell {
  text-align: center;
}

.current-price {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #e74c3c;
}

.original-price {
  display: block;
  font-size: 12px;
  color: #909399;
  text-decoration: line-through;
  margin-top: 2px;
}

.stock-cell {
  text-align: center;
  font-weight: bold;
}

.stock-cell.normal { color: #67C23A; }
.stock-cell.low { color: #E6A23C; }
.stock-cell.soldout { color: #F56C6C; }

.sales-count {
  color: #303133;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 4px;
  align-items: center;
}

.grid-view {
  padding: 20px 0;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.product-card {
  border: 1px solid #EBEEF5;
  border-radius: 8px;
  overflow: hidden;
  background: white;
  transition: all 0.3s;
  cursor: pointer;
  position: relative;
}

.product-card:hover {
  border-color: #C0C4CC;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.card-checkbox {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
}

.card-image {
  width: 100%;
  height: 200px;
  position: relative;
  overflow: hidden;
  background: #F5F7FA;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s;
}

.product-card:hover .image-overlay {
  opacity: 1;
}

.card-content {
  padding: 16px;
}

.card-content .product-name {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-content .product-sku {
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
}

.price-info {
  margin-bottom: 12px;
}

.price-info .current-price {
  font-size: 18px;
  font-weight: bold;
  color: #e74c3c;
  margin-right: 8px;
}

.price-info .original-price {
  font-size: 14px;
  color: #909399;
  text-decoration: line-through;
}

.product-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 12px;
}

.stock.normal { color: #67C23A; }
.stock.low { color: #E6A23C; }
.stock.soldout { color: #F56C6C; }

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.update-time {
  font-size: 11px;
  color: #C0C4CC;
}

.pagination-wrapper {
  margin-top: 20px;
  text-align: center;
}

.product-preview {
  display: flex;
  justify-content: center;
}

.miniprogram-preview {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
}

.preview-device {
  width: 300px;
  height: 600px;
  background: #000;
  border-radius: 20px;
  padding: 10px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.3);
}

.preview-screen {
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 15px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  background: #4CAF50;
  color: white;
  font-size: 16px;
  font-weight: 500;
}

.product-images {
  height: 280px;
  background: #f5f5f5;
}

.product-images img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  flex: 1;
  padding: 20px 15px;
}

.product-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
  line-height: 1.4;
}

.product-subtitle {
  font-size: 14px;
  color: #606266;
  margin-bottom: 16px;
  line-height: 1.4;
}

.price-section {
  margin-bottom: 16px;
}

.price-section .current-price {
  font-size: 24px;
  font-weight: bold;
  color: #e74c3c;
  margin-right: 8px;
}

.price-section .original-price {
  font-size: 16px;
  color: #909399;
  text-decoration: line-through;
}

.sales-info {
  display: flex;
  gap: 16px;
  margin-top: 8px;
  font-size: 12px;
  color: #606266;
}

.tags-section {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.product-tag {
  font-size: 10px;
}

.batch-operations {
  padding: 20px 0;
}

.selected-products-info {
  background: #f0f9ff;
  padding: 12px;
  border-radius: 4px;
  border-left: 3px solid #409EFF;
  margin-top: 16px;
}

.text-placeholder {
  color: #C0C4CC;
  font-style: italic;
}

.danger {
  color: #F56C6C;
}

.product-edit-form {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 10px;
}

.product-edit-form .el-form-item {
  margin-bottom: 18px;
}

.frontend-sync-info {
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 4px solid #409EFF;
}

.frontend-sync-info .el-alert {
  background: transparent;
  border: none;
}

/* 商品卡片增强样式 */
.product-card {
  transition: all 0.3s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.product-image {
  position: relative;
  overflow: hidden;
}

.product-image::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%);
  transform: translateX(-100%);
  transition: transform 0.6s;
}

.product-card:hover .product-image::before {
  transform: translateX(100%);
}

/* 状态标签增强 */
.el-tag {
  font-weight: 500;
  border-radius: 12px;
  padding: 0 8px;
}

/* 搜索区域美化 */
.search-section .el-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.search-form {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 8px;
  margin: -20px;
  padding: 25px;
}

/* 统计卡片动画 */
.stats-card {
  transition: transform 0.3s ease;
  border-radius: 12px;
  overflow: hidden;
}

.stats-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
}

.stats-content {
  position: relative;
}

.stats-content::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #409EFF, #67C23A, #E6A23C, #F56C6C);
  border-radius: 0 0 12px 12px;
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

  .product-grid {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 16px;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }

  .product-info-cell {
    flex-direction: column;
    text-align: center;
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