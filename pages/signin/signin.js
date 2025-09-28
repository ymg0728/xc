// pages/signin/signin.js
const app = getApp();

Page({
  data: {
    // 签到状态
    todaySignedIn: false,
    consecutiveDays: 0,
    totalSignDays: 0,

    // 当月签到日历
    currentMonth: '',
    calendarDays: [],
    signedDates: [],

    // 签到奖励配置
    signInRewards: [
      { day: 1, points: 5, bonus: false },
      { day: 2, points: 5, bonus: false },
      { day: 3, points: 10, bonus: true, desc: '第3天奖励' },
      { day: 4, points: 5, bonus: false },
      { day: 5, points: 5, bonus: false },
      { day: 6, points: 5, bonus: false },
      { day: 7, points: 20, bonus: true, desc: '第7天大奖励' }
    ],

    // 本周签到状态
    weekSignStatus: [],

    // 签到动画
    showSignAnimation: false,
    todayReward: 0
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: '每日签到' });
    this.initSignInData();
    this.generateCalendar();
  },

  onShow() {
    // 每次显示时检查签到状态
    this.checkTodaySignStatus();
  },

  // 初始化签到数据
  initSignInData() {
    try {
      const signInData = wx.getStorageSync('signInData') || {
        lastSignDate: '',
        consecutiveDays: 0,
        totalSignDays: 0,
        signedDates: []
      };

      const today = new Date().toDateString();
      const todaySignedIn = signInData.lastSignDate === today;

      this.setData({
        todaySignedIn,
        consecutiveDays: signInData.consecutiveDays,
        totalSignDays: signInData.totalSignDays,
        signedDates: signInData.signedDates || []
      });

      this.updateWeekSignStatus();
    } catch (error) {
      console.error('初始化签到数据失败:', error);
    }
  },

  // 检查今日签到状态
  checkTodaySignStatus() {
    const signInData = wx.getStorageSync('signInData') || {};
    const today = new Date().toDateString();
    const todaySignedIn = signInData.lastSignDate === today;

    this.setData({ todaySignedIn });
  },

  // 生成签到日历
  generateCalendar() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    // 当月第一天和最后一天
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // 计算日历需要显示的天数
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const calendarDays = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      const dateStr = date.toDateString();
      const isCurrentMonth = date.getMonth() === month;
      const isToday = dateStr === now.toDateString();
      const isSigned = this.data.signedDates.includes(dateStr);

      calendarDays.push({
        date: date.getDate(),
        dateStr: dateStr,
        isCurrentMonth: isCurrentMonth,
        isToday: isToday,
        isSigned: isSigned
      });
    }

    this.setData({
      currentMonth: `${year}年${month + 1}月`,
      calendarDays: calendarDays
    });
  },

  // 更新本周签到状态
  updateWeekSignStatus() {
    const weekSignStatus = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - today.getDay() + i);
      const dateStr = date.toDateString();

      weekSignStatus.push({
        day: i + 1,
        dayName: ['日', '一', '二', '三', '四', '五', '六'][i],
        date: date.getDate(),
        isSigned: this.data.signedDates.includes(dateStr),
        isToday: dateStr === today.toDateString(),
        reward: this.data.signInRewards[i]
      });
    }

    this.setData({ weekSignStatus });
  },

  // 执行签到
  performSignIn() {
    if (this.data.todaySignedIn) {
      wx.showToast({
        title: '今日已签到',
        icon: 'none'
      });
      return;
    }

    const today = new Date();
    const todayStr = today.toDateString();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayStr = yesterday.toDateString();

    // 获取签到数据
    const signInData = wx.getStorageSync('signInData') || {
      lastSignDate: '',
      consecutiveDays: 0,
      totalSignDays: 0,
      signedDates: []
    };

    // 计算连续签到天数
    let consecutiveDays = 0;
    if (signInData.lastSignDate === yesterdayStr) {
      consecutiveDays = signInData.consecutiveDays + 1;
    } else {
      consecutiveDays = 1;
    }

    // 计算今日奖励积分
    const dayInWeek = (consecutiveDays - 1) % 7;
    const todayReward = this.data.signInRewards[dayInWeek].points;

    // 更新签到数据
    const newSignInData = {
      lastSignDate: todayStr,
      consecutiveDays: consecutiveDays,
      totalSignDays: signInData.totalSignDays + 1,
      signedDates: [...signInData.signedDates, todayStr]
    };

    // 保存签到数据
    wx.setStorageSync('signInData', newSignInData);

    // 更新用户积分
    this.addUserPoints(todayReward);

    // 更新页面状态
    this.setData({
      todaySignedIn: true,
      consecutiveDays: consecutiveDays,
      totalSignDays: newSignInData.totalSignDays,
      signedDates: newSignInData.signedDates,
      todayReward: todayReward,
      showSignAnimation: true
    });

    // 重新生成日历和周签到状态
    this.generateCalendar();
    this.updateWeekSignStatus();

    // 显示签到成功动画
    this.showSignInSuccess(todayReward, consecutiveDays);

    // 3秒后隐藏动画
    setTimeout(() => {
      this.setData({ showSignAnimation: false });
    }, 3000);
  },

  // 添加用户积分
  addUserPoints(points) {
    try {
      const userInfo = app.globalData.userInfo || {};
      const currentPoints = userInfo.points || 0;

      userInfo.points = currentPoints + points;
      app.globalData.userInfo = userInfo;

      // 保存到本地存储
      wx.setStorageSync('userInfo', userInfo);

      // 记录积分变动
      this.recordPointsChange(points, 'signin', '每日签到');
    } catch (error) {
      console.error('添加积分失败:', error);
    }
  },

  // 记录积分变动
  recordPointsChange(points, type, description) {
    try {
      const pointsHistory = wx.getStorageSync('pointsHistory') || [];

      const record = {
        id: Date.now(),
        points: points,
        type: type,
        description: description,
        time: new Date().toISOString(),
        balance: (app.globalData.userInfo?.points || 0)
      };

      pointsHistory.unshift(record);

      // 只保留最近100条记录
      if (pointsHistory.length > 100) {
        pointsHistory.splice(100);
      }

      wx.setStorageSync('pointsHistory', pointsHistory);
    } catch (error) {
      console.error('记录积分变动失败:', error);
    }
  },

  // 显示签到成功提示
  showSignInSuccess(points, consecutiveDays) {
    let message = `签到成功！获得${points}积分`;

    if (consecutiveDays >= 7) {
      message += `\n🎉 连续签到${consecutiveDays}天！`;
    }

    if (consecutiveDays % 7 === 0) {
      message += '\n🎁 获得额外奖励！';
    }

    wx.showModal({
      title: '🎉 签到成功',
      content: message,
      showCancel: false,
      confirmText: '太棒了'
    });
  },

  // 查看签到规则
  showSignInRules() {
    const rules = [
      '• 每日签到可获得5-20积分奖励',
      '• 连续签到3天、7天有额外奖励',
      '• 中断签到会重新计算连续天数',
      '• 积分可用于兑换商品或优惠券',
      '• 签到时间为每日0:00-23:59'
    ].join('\n');

    wx.showModal({
      title: '📋 签到规则',
      content: rules,
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  // 查看积分明细
  viewPointsHistory() {
    wx.navigateTo({
      url: '/pages/points-history/points-history'
    });
  },

  // 分享签到
  onShareAppMessage() {
    return {
      title: `我已连续签到${this.data.consecutiveDays}天！快来一起签到赚积分吧`,
      path: '/pages/signin/signin'
    };
  }
});