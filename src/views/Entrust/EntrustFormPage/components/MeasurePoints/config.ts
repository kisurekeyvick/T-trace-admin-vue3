import * as EntrustListApis from '@/api/entrust/entrustList/index';
import * as CustomApis from '@/api/custom/customList/index';
import * as ContractApis from '@/api/contract/contractList/index';
import * as QuotedPriceApis from '@/api/quotedPrice/record/index';
export interface IListItem {
  [key: string]: any
}

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc 加载委托信息详情
 * @returns 
 */
export const loadEntrustDetail = (entrustId: string): any => {
  return new Promise((resolve) => {
    let entrustDetail = {};
    let customerDetail = {};
    let contractDetail = {};
    let quotePriceDetail = {};

    EntrustListApis.getEntrustDetail({
      id: entrustId
    }).then(res => {
      if (res) {
        entrustDetail = res;

        /**
         * TODO: 需要后端给到 entrustId（委托客户id）、projectId（合同id）
         */
        const customerId = '100004' || res['entrustId'];
        const projectId = 25 || res['projectId'];

        Promise.all([
          /** 加载客户信息 */
          CustomApis.getCustomerDetail({ id: customerId }),
          /** 加载合同信息 */
          ContractApis.getContractDetail({ id: projectId })
        ]).then(async (resList) => {
          const [curstomRes, contractRes] = resList;

          /** 如果有客户信息 */
          curstomRes && (customerDetail = curstomRes);

          if (contractRes) {
            /** 如果有合同信息 */
            const { businessId } = contractRes;
            contractDetail = contractRes;
            const quotePriceRes = await QuotedPriceApis.getQuotePriceDetail({ id: businessId });
            /** 如果有报价单信息 */
            quotePriceRes && (quotePriceDetail = quotePriceRes);
          }

          resolve({
            entrustDetail,
            customerDetail,
            contractDetail,
            quotePriceDetail
          });
        }).catch(() => {
          resolve({
            entrustDetail,
            customerDetail,
            contractDetail,
            quotePriceDetail
          });
        })
  
        /** 加载合同信息 */
        // const projectId = 25 || res['projectId'];
        // ContractApis.getContractDetail({ id: projectId }).then(contractRes => {
        //   if (contractRes) {
        //     const { businessId } = contractRes;
        //     contractDetail = contractRes;
        //     QuotedPriceApis.getQuotePriceDetail({ id: businessId }).then(quotePriceRes => {
        //       if (quotePriceRes) {
        //         quotePriceDetail = quotePriceRes;
        //       }
        //     });
        //   }
        // });

        /** TODO */
        
        // CustomApis.getCustomerDetail({
        //   id: customerId
        // }).then(curstomRes => {
        //   if (curstomRes) {
        //     customerDetail = curstomRes;
        //   }
        // }).finally(() => {
        //   resolve({
        //     entrustDetail,
        //     customerDetail
        //   });
        // });
      }
    });
  });
}

/**
 * @function
 * @desc 获取采样点位
 * @param customerDetail 
 * @returns 
 */
export const getPointLocation = (customerDetail: any) => {
  if (!customerDetail) {
    return [];
  }

  try {
    const list = JSON.parse(customerDetail['pointLocation']);
    return list.map(item => ({
      label: item.label,
      value: item.uuid
    }));
  } catch (error) {
    return [];
  }
}

/**
 * @function
 * @desc 获取报价单中的因子
 * @param quotePriceDetail 
 */
export const getDetectionFactor = (quotePriceDetail: any): any[] => {
  const { products } = quotePriceDetail;

  if (Array.isArray(products) && products.length > 0) {
    const idList: number[] = [];
    return products.map(item => {
      const { productName, productId } = item;
      if (idList.includes(productId)) {
        return null;
      } else {
        idList.push(productId);
      }

      return {
        label: productName,
        value: productId
      };
    }).filter(i => i);
  } else {
    return [];
  }
}

/**
 * @function
 * @desc 通过方法因子，返回检测因子
 * @param list 
 * @returns 
 */
export const getDetectionFactorByfactorMethod = (list: any[]): Array<{
  label: any
  value: any
}> => {
  const idList: any[] = [];
  const formatList = list.map(item => {
    const { productResp, detectionFactorName } = item;
    if (!productResp) {
      return null;
    }
    
    const { id } = productResp;
    if (idList.includes(id)) {
      return null;
    } else {
      idList.push(id);
    }

    return {
      label: detectionFactorName,
      value: id,
    }
  }).filter(i => i) as any[];

  return formatList;
}
