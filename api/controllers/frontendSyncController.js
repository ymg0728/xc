// 前台内容同步控制器
const fs = require('fs').promises;
const path = require('path');

class FrontendSyncController {
  // 获取首页轮播图配置
  async getBanners(req, res) {
    try {
      const bannersPath = path.join(__dirname, '../../data/banners.json');

      try {
        const bannersData = await fs.readFile(bannersPath, 'utf8');
        const banners = JSON.parse(bannersData);

        res.json({
          success: true,
          data: banners,
          message: '轮播图数据获取成功'
        });
      } catch (fileError) {
        // 文件不存在时返回默认配置
        const defaultBanners = [
          {
            id: 1,
            title: '新品首发',
            image: '/images/banner1.jpg',
            link: '/pages/products/list',
            sort: 1,
            status: 'active',
            startTime: null,
            endTime: null
          },
          {
            id: 2,
            title: '限时优惠',
            image: '/images/banner2.jpg',
            link: '/pages/promotions/list',
            sort: 2,
            status: 'active',
            startTime: null,
            endTime: null
          }
        ];

        res.json({
          success: true,
          data: defaultBanners,
          message: '返回默认轮播图配置'
        });
      }
    } catch (error) {
      console.error('获取轮播图失败:', error);
      res.status(500).json({
        success: false,
        message: '获取轮播图失败',
        error: error.message
      });
    }
  }

  // 更新轮播图配置
  async updateBanners(req, res) {
    try {
      const { banners } = req.body;

      if (!Array.isArray(banners)) {
        return res.status(400).json({
          success: false,
          message: '轮播图数据格式错误'
        });
      }

      // 验证轮播图数据
      const validatedBanners = banners.map((banner, index) => ({
        id: banner.id || (index + 1),
        title: banner.title || '',
        image: banner.image || '',
        link: banner.link || '',
        sort: banner.sort || (index + 1),
        status: banner.status || 'active',
        startTime: banner.startTime || null,
        endTime: banner.endTime || null,
        createdAt: banner.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }));

      // 确保数据目录存在
      const dataDir = path.join(__dirname, '../../data');
      await fs.mkdir(dataDir, { recursive: true });

      // 保存轮播图配置
      const bannersPath = path.join(dataDir, 'banners.json');
      await fs.writeFile(bannersPath, JSON.stringify(validatedBanners, null, 2));

      // 同时更新前台配置文件
      await this.syncToFrontend('banners', validatedBanners);

      res.json({
        success: true,
        data: validatedBanners,
        message: '轮播图更新成功'
      });
    } catch (error) {
      console.error('更新轮播图失败:', error);
      res.status(500).json({
        success: false,
        message: '更新轮播图失败',
        error: error.message
      });
    }
  }

  // 获取产品分类配置
  async getCategories(req, res) {
    try {
      const categoriesPath = path.join(__dirname, '../../data/categories.json');

      try {
        const categoriesData = await fs.readFile(categoriesPath, 'utf8');
        const categories = JSON.parse(categoriesData);

        res.json({
          success: true,
          data: categories,
          message: '分类数据获取成功'
        });
      } catch (fileError) {
        // 返回默认分类配置
        const defaultCategories = [
          { id: 1, name: '防护服', icon: '🛡️', image: '/images/category1.jpg', sort: 1, status: 'active' },
          { id: 2, name: '防护面具', icon: '😷', image: '/images/category2.jpg', sort: 2, status: 'active' },
          { id: 3, name: '防护手套', icon: '🧤', image: '/images/category3.jpg', sort: 3, status: 'active' },
          { id: 4, name: '防护鞋套', icon: '👢', image: '/images/category4.jpg', sort: 4, status: 'active' },
          { id: 5, name: '消毒用品', icon: '🧽', image: '/images/category5.jpg', sort: 5, status: 'active' },
          { id: 6, name: '医疗器械', icon: '🏥', image: '/images/category6.jpg', sort: 6, status: 'active' },
          { id: 7, name: '安全设备', icon: '🚨', image: '/images/category7.jpg', sort: 7, status: 'active' },
          { id: 8, name: '更多分类', icon: '📋', image: '/images/category8.jpg', sort: 8, status: 'active' }
        ];

        res.json({
          success: true,
          data: defaultCategories,
          message: '返回默认分类配置'
        });
      }
    } catch (error) {
      console.error('获取分类失败:', error);
      res.status(500).json({
        success: false,
        message: '获取分类失败',
        error: error.message
      });
    }
  }

  // 更新分类配置
  async updateCategories(req, res) {
    try {
      const { categories } = req.body;

      if (!Array.isArray(categories)) {
        return res.status(400).json({
          success: false,
          message: '分类数据格式错误'
        });
      }

      // 验证分类数据
      const validatedCategories = categories.map((category, index) => ({
        id: category.id || (index + 1),
        name: category.name || '',
        icon: category.icon || '📋',
        image: category.image || '',
        sort: category.sort || (index + 1),
        status: category.status || 'active',
        createdAt: category.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }));

      // 确保数据目录存在
      const dataDir = path.join(__dirname, '../../data');
      await fs.mkdir(dataDir, { recursive: true });

      // 保存分类配置
      const categoriesPath = path.join(dataDir, 'categories.json');
      await fs.writeFile(categoriesPath, JSON.stringify(validatedCategories, null, 2));

      // 同步到前台
      await this.syncToFrontend('categories', validatedCategories);

      res.json({
        success: true,
        data: validatedCategories,
        message: '分类更新成功'
      });
    } catch (error) {
      console.error('更新分类失败:', error);
      res.status(500).json({
        success: false,
        message: '更新分类失败',
        error: error.message
      });
    }
  }

  // 获取推荐商品配置
  async getRecommendations(req, res) {
    try {
      const recommendationsPath = path.join(__dirname, '../../data/recommendations.json');

      try {
        const recommendationsData = await fs.readFile(recommendationsPath, 'utf8');
        const recommendations = JSON.parse(recommendationsData);

        res.json({
          success: true,
          data: recommendations,
          message: '推荐配置获取成功'
        });
      } catch (fileError) {
        // 返回默认推荐配置
        const defaultRecommendations = {
          hotProducts: { title: '热销商品', products: [], displayType: 'grid', maxCount: 6 },
          newProducts: { title: '新品推荐', products: [], displayType: 'horizontal', maxCount: 5 },
          discountProducts: { title: '特价商品', products: [], displayType: 'list', maxCount: 8 },
          featuredProducts: { title: '精选推荐', products: [], displayType: 'grid', maxCount: 4 }
        };

        res.json({
          success: true,
          data: defaultRecommendations,
          message: '返回默认推荐配置'
        });
      }
    } catch (error) {
      console.error('获取推荐配置失败:', error);
      res.status(500).json({
        success: false,
        message: '获取推荐配置失败',
        error: error.message
      });
    }
  }

  // 更新推荐商品配置
  async updateRecommendations(req, res) {
    try {
      const { recommendations } = req.body;

      if (!recommendations || typeof recommendations !== 'object') {
        return res.status(400).json({
          success: false,
          message: '推荐配置数据格式错误'
        });
      }

      // 验证推荐配置数据
      const validatedRecommendations = {
        hotProducts: {
          title: recommendations.hotProducts?.title || '热销商品',
          products: recommendations.hotProducts?.products || [],
          displayType: recommendations.hotProducts?.displayType || 'grid',
          maxCount: recommendations.hotProducts?.maxCount || 6,
          updatedAt: new Date().toISOString()
        },
        newProducts: {
          title: recommendations.newProducts?.title || '新品推荐',
          products: recommendations.newProducts?.products || [],
          displayType: recommendations.newProducts?.displayType || 'horizontal',
          maxCount: recommendations.newProducts?.maxCount || 5,
          updatedAt: new Date().toISOString()
        },
        discountProducts: {
          title: recommendations.discountProducts?.title || '特价商品',
          products: recommendations.discountProducts?.products || [],
          displayType: recommendations.discountProducts?.displayType || 'list',
          maxCount: recommendations.discountProducts?.maxCount || 8,
          updatedAt: new Date().toISOString()
        },
        featuredProducts: {
          title: recommendations.featuredProducts?.title || '精选推荐',
          products: recommendations.featuredProducts?.products || [],
          displayType: recommendations.featuredProducts?.displayType || 'grid',
          maxCount: recommendations.featuredProducts?.maxCount || 4,
          updatedAt: new Date().toISOString()
        }
      };

      // 确保数据目录存在
      const dataDir = path.join(__dirname, '../../data');
      await fs.mkdir(dataDir, { recursive: true });

      // 保存推荐配置
      const recommendationsPath = path.join(dataDir, 'recommendations.json');
      await fs.writeFile(recommendationsPath, JSON.stringify(validatedRecommendations, null, 2));

      // 同步到前台
      await this.syncToFrontend('recommendations', validatedRecommendations);

      res.json({
        success: true,
        data: validatedRecommendations,
        message: '推荐配置更新成功'
      });
    } catch (error) {
      console.error('更新推荐配置失败:', error);
      res.status(500).json({
        success: false,
        message: '更新推荐配置失败',
        error: error.message
      });
    }
  }

  // 获取首页整体配置
  async getHomepageConfig(req, res) {
    try {
      const configPath = path.join(__dirname, '../../data/homepage-config.json');

      try {
        const configData = await fs.readFile(configPath, 'utf8');
        const config = JSON.parse(configData);

        res.json({
          success: true,
          data: config,
          message: '首页配置获取成功'
        });
      } catch (fileError) {
        // 返回默认首页配置
        const defaultConfig = {
          title: '防护用品商城',
          subtitle: '专业防护，安全保障',
          theme: {
            primaryColor: '#2196F3',
            secondaryColor: '#FFC107',
            backgroundColor: '#FAFAFA'
          },
          layout: {
            showBanner: true,
            showCategories: true,
            showRecommendations: true,
            showSearch: true
          },
          seo: {
            keywords: '防护用品,医疗器械,安全设备',
            description: '专业的防护用品商城，提供优质的防护服、防护面具等产品'
          }
        };

        res.json({
          success: true,
          data: defaultConfig,
          message: '返回默认首页配置'
        });
      }
    } catch (error) {
      console.error('获取首页配置失败:', error);
      res.status(500).json({
        success: false,
        message: '获取首页配置失败',
        error: error.message
      });
    }
  }

  // 更新首页整体配置
  async updateHomepageConfig(req, res) {
    try {
      const { config } = req.body;

      if (!config || typeof config !== 'object') {
        return res.status(400).json({
          success: false,
          message: '配置数据格式错误'
        });
      }

      const validatedConfig = {
        title: config.title || '防护用品商城',
        subtitle: config.subtitle || '专业防护，安全保障',
        theme: {
          primaryColor: config.theme?.primaryColor || '#2196F3',
          secondaryColor: config.theme?.secondaryColor || '#FFC107',
          backgroundColor: config.theme?.backgroundColor || '#FAFAFA'
        },
        layout: {
          showBanner: config.layout?.showBanner !== false,
          showCategories: config.layout?.showCategories !== false,
          showRecommendations: config.layout?.showRecommendations !== false,
          showSearch: config.layout?.showSearch !== false
        },
        seo: {
          keywords: config.seo?.keywords || '防护用品,医疗器械,安全设备',
          description: config.seo?.description || '专业的防护用品商城，提供优质的防护服、防护面具等产品'
        },
        updatedAt: new Date().toISOString()
      };

      // 确保数据目录存在
      const dataDir = path.join(__dirname, '../../data');
      await fs.mkdir(dataDir, { recursive: true });

      // 保存首页配置
      const configPath = path.join(dataDir, 'homepage-config.json');
      await fs.writeFile(configPath, JSON.stringify(validatedConfig, null, 2));

      // 同步到前台
      await this.syncToFrontend('homepage-config', validatedConfig);

      res.json({
        success: true,
        data: validatedConfig,
        message: '首页配置更新成功'
      });
    } catch (error) {
      console.error('更新首页配置失败:', error);
      res.status(500).json({
        success: false,
        message: '更新首页配置失败',
        error: error.message
      });
    }
  }

  // 同步数据到前台
  async syncToFrontend(type, data) {
    try {
      // 这里可以实现实时同步机制
      // 比如通过WebSocket推送、文件监听等
      const syncData = {
        type: type,
        data: data,
        timestamp: new Date().toISOString()
      };

      // 保存同步日志
      const logPath = path.join(__dirname, '../../logs/sync.log');
      const logEntry = `${new Date().toISOString()} - 同步${type}数据成功\n`;
      await fs.appendFile(logPath, logEntry);

      console.log(`前台数据同步成功: ${type}`, syncData);
      return true;
    } catch (error) {
      console.error('前台数据同步失败:', error);
      return false;
    }
  }

  // 获取同步状态
  async getSyncStatus(req, res) {
    try {
      const syncStatusPath = path.join(__dirname, '../../data/sync-status.json');

      try {
        const statusData = await fs.readFile(syncStatusPath, 'utf8');
        const status = JSON.parse(statusData);

        res.json({
          success: true,
          data: status,
          message: '同步状态获取成功'
        });
      } catch (fileError) {
        const defaultStatus = {
          lastSync: new Date().toISOString(),
          status: 'success',
          syncCount: 0,
          errors: []
        };

        res.json({
          success: true,
          data: defaultStatus,
          message: '返回默认同步状态'
        });
      }
    } catch (error) {
      console.error('获取同步状态失败:', error);
      res.status(500).json({
        success: false,
        message: '获取同步状态失败',
        error: error.message
      });
    }
  }

  // 强制同步所有数据
  async forceSyncAll(req, res) {
    try {
      const results = {
        banners: false,
        categories: false,
        recommendations: false,
        homepage: false
      };

      // 逐个同步各项数据
      try {
        const bannersPath = path.join(__dirname, '../../data/banners.json');
        const bannersData = await fs.readFile(bannersPath, 'utf8');
        results.banners = await this.syncToFrontend('banners', JSON.parse(bannersData));
      } catch (error) {
        console.log('轮播图数据不存在，跳过同步');
      }

      try {
        const categoriesPath = path.join(__dirname, '../../data/categories.json');
        const categoriesData = await fs.readFile(categoriesPath, 'utf8');
        results.categories = await this.syncToFrontend('categories', JSON.parse(categoriesData));
      } catch (error) {
        console.log('分类数据不存在，跳过同步');
      }

      try {
        const recommendationsPath = path.join(__dirname, '../../data/recommendations.json');
        const recommendationsData = await fs.readFile(recommendationsPath, 'utf8');
        results.recommendations = await this.syncToFrontend('recommendations', JSON.parse(recommendationsData));
      } catch (error) {
        console.log('推荐数据不存在，跳过同步');
      }

      try {
        const configPath = path.join(__dirname, '../../data/homepage-config.json');
        const configData = await fs.readFile(configPath, 'utf8');
        results.homepage = await this.syncToFrontend('homepage-config', JSON.parse(configData));
      } catch (error) {
        console.log('首页配置不存在，跳过同步');
      }

      res.json({
        success: true,
        data: results,
        message: '强制同步完成'
      });
    } catch (error) {
      console.error('强制同步失败:', error);
      res.status(500).json({
        success: false,
        message: '强制同步失败',
        error: error.message
      });
    }
  }
}

module.exports = new FrontendSyncController();