import * as EntrustListApis from '@/api/entrust/entrustList/index';
import * as CustomApis from '@/api/custom/customList/index';
import * as ContractApis from '@/api/contract/contractList/index';
import * as QuotedPriceApis from '@/api/quotedPrice/record/index';

export type IActiveTab = 'entrustInfo' | 'factorMethod' | 'measurePoints'

export type IOptions = Array<{ label: string; value: any }>

export const getTestMainBody = () => ([
  { label: '污染源', value: '1' },
  { label: '大环境', value: '2' },
  { label: '污染源+大环境', value: '3' },
])

/**
 * @function
 * @desc 加载委托信息详情
 * @returns 
 */
export const loadEntrustDetail = (entrustId: string): Promise<any> => {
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
        const projectId = 34 || res['projectId'];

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
      }
    });
  });
}