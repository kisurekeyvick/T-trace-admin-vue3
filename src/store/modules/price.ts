import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const usePriceStore = defineStore('price', () => {
  const customerInRightPanel = ref<any>(null)
  function updateCustomerToRightPanel(pushData: any) {
    customerInRightPanel.value = pushData;
  }

  return {
    customerInRightPanel,
    updateCustomerToRightPanel,
  }
})