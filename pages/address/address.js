// pages/address/address.js
Page({
  data: {
    addresses: [],
    showEditModal: false,
    editMode: 'add',
    currentEditId: null,
    formData: {
      name: '',
      phone: '',
      province: '请选择',
      city: '',
      district: '',
      detail: '',
      isDefault: false
    },
    regions: [
      ['北京市', '上海市', '广东省', '浙江省', '江苏省'],
      ['北京市', '上海市', '广州市', '杭州市', '南京市'],
      ['朝阳区', '黄浦区', '天河区', '西湖区', '鼓楼区']
    ]
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: '收货地址' });
    this.loadAddresses();
  },

  loadAddresses() {
    const addresses = wx.getStorageSync('addresses') || [];
    this.setData({ addresses });
  },

  addAddress() {
    this.setData({
      showEditModal: true,
      editMode: 'add',
      currentEditId: null,
      formData: {
        name: '',
        phone: '',
        province: '请选择',
        city: '',
        district: '',
        detail: '',
        isDefault: false
      }
    });
  },

  editAddress(e) {
    const address = e.currentTarget.dataset.address;
    this.setData({
      showEditModal: true,
      editMode: 'edit',
      currentEditId: address.id,
      formData: { ...address }
    });
  },

  deleteAddress(e) {
    const id = e.currentTarget.dataset.id;

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个地址吗？',
      success: (res) => {
        if (res.confirm) {
          const addresses = this.data.addresses.filter(addr => addr.id !== id);
          wx.setStorageSync('addresses', addresses);
          this.setData({ addresses });

          wx.showToast({
            title: '地址已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  setDefault(e) {
    const id = e.currentTarget.dataset.id;
    const addresses = this.data.addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === id
    }));

    wx.setStorageSync('addresses', addresses);
    this.setData({ addresses });

    wx.showToast({
      title: '已设为默认地址',
      icon: 'success'
    });
  },

  hideEditModal() {
    this.setData({ showEditModal: false });
  },

  onRegionChange(e) {
    const values = e.detail.value;
    const regions = this.data.regions;

    this.setData({
      'formData.province': regions[0][values[0]],
      'formData.city': regions[1][values[1]],
      'formData.district': regions[2][values[2]]
    });
  },

  saveAddress(e) {
    const formData = e.detail.value;

    if (!formData.name || !formData.phone || !formData.detail) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    const addresses = [...this.data.addresses];
    const addressData = {
      ...this.data.formData,
      ...formData,
      id: this.data.currentEditId || Date.now(),
      isDefault: !!formData.isDefault
    };

    // 如果设为默认，其他地址取消默认
    if (addressData.isDefault) {
      addresses.forEach(addr => addr.isDefault = false);
    }

    if (this.data.editMode === 'add') {
      addresses.push(addressData);
    } else {
      const index = addresses.findIndex(addr => addr.id === this.data.currentEditId);
      if (index > -1) {
        addresses[index] = addressData;
      }
    }

    wx.setStorageSync('addresses', addresses);
    this.setData({
      addresses,
      showEditModal: false
    });

    wx.showToast({
      title: this.data.editMode === 'add' ? '地址添加成功' : '地址修改成功',
      icon: 'success'
    });
  }
});