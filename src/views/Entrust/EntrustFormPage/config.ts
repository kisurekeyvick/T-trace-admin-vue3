import * as EntrustListApis from '@/api/entrust/entrustList/index';
import * as CustomApis from '@/api/custom/customList/index';
import * as QuotedPriceMallApis from '@/api/quotedPrice/mallList/index';
import { formatFactorMethodList } from '@/views/DataManage/FactorMethodListManage/config';
// import * as ContractApis from '@/api/contract/contractList/index';
// import * as QuotedPriceApis from '@/api/quotedPrice/record/index';

export type IActiveTab = 'entrustInfo' | 'factorMethod' | 'measurePoints'

export type IOptions = Array<{ label: string; value: any }>

/**
 * @function
 * @desc 加载委托信息详情
 * @returns 
 */
export const loadEntrustDetailV2 = (entrustId: string): Promise<any> => {
  return new Promise((resolve) => {
    let entrustDetail = {};
    let customerDetail = {};
    let contractDetail = {};
    let quotePriceDetail = {};
    let factorMethod: any[] = [];

    EntrustListApis.getEntrustDetailV2({
      id: entrustId
    }).then( async (res) => {
      if (res) {
        const { entrustContract, saleContract, business } = res;
        entrustDetail = entrustContract;
        quotePriceDetail = business;
        contractDetail = saleContract;

        const [customerDetailRes, factorMethodRes] = await Promise.all([
          CustomApis.getCustomerDetail({ id: entrustContract.testedOrganizationCustomerId }),
          QuotedPriceMallApis.getFactorMethodByBussinessId({ businessId: business.id })
        ]);
        
        customerDetail = customerDetailRes;
        factorMethod = formatFactorMethodList(factorMethodRes || []);

        resolve({
          entrustDetail,
          customerDetail,
          contractDetail,
          quotePriceDetail,
          factorMethod
        });
      }
    });
  });
}

/**
 * @function
 * @desc 加载委托信息详情
 * @returns 
 */
// export const loadEntrustDetail = (entrustId: string): Promise<any> => {
//   return new Promise((resolve) => {
//     let entrustDetail = {};
//     let customerDetail = {};
//     let contractDetail = {};
//     let quotePriceDetail = {};

//     EntrustListApis.getEntrustDetail({
//       id: entrustId
//     }).then(res => {
//       if (res) {
//         entrustDetail = res;

//         const customerId = res['testedOrganizationCustomerId'];
//         const projectId = res['projectId'];

//         Promise.all([
//           /** 加载客户信息 */
//           CustomApis.getCustomerDetail({ id: customerId }),
//           /** 加载合同信息 */
//           ContractApis.getContractDetail({ id: projectId })
//         ]).then(async (resList) => {
//           const [curstomRes, contractRes] = resList;

//           /** 如果有客户信息 */
//           curstomRes && (customerDetail = curstomRes);

//           if (contractRes) {
//             /** 如果有合同信息 */
//             const { businessId } = contractRes;
//             contractDetail = contractRes;
//             const quotePriceRes = await QuotedPriceApis.getQuotePriceDetail({ id: businessId });
//             /** 如果有报价单信息 */
//             quotePriceRes && (quotePriceDetail = quotePriceRes);
//           }

//           resolve({
//             entrustDetail,
//             customerDetail,
//             contractDetail,
//             quotePriceDetail
//           });
//         }).catch(() => {
//           resolve({
//             entrustDetail,
//             customerDetail,
//             contractDetail,
//             quotePriceDetail
//           });
//         })
//       }
//     });
//   });
// }