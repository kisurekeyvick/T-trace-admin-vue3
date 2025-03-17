import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const usePriceStore = defineStore('price', () => {
  const customerInRightPanel = ref<any>(null)
  function updateCustomerToRightPanel(pushData: any) {
    customerInRightPanel.value = pushData;
  }

  /**
   * @function
   * @desc 更新store内存上的客户采样点位
   * @param pointLocation 
   */
  function updateCustomerRightPanelByPosition(pointLocation: string) {
    if (customerInRightPanel.value) {
      customerInRightPanel.value.pointLocation = pointLocation;
    }
  }

  return {
    customerInRightPanel,
    updateCustomerToRightPanel,
    updateCustomerRightPanelByPosition
  }
})