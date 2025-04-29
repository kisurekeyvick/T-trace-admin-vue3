const message = useMessage();

class BrowserPrintService {
  BrowserPrint: Window['BrowserPrint']
  deviceList: any[]

  constructor() {
    this.BrowserPrint = window.BrowserPrint;
    this.deviceList = [];
    this.refoundDevice();
  }

  /**
   * @function
   * @desc 查询打印设备
   */
  refoundDevice(): Promise<any[]> {
    return new Promise((resolve) => {
      this.BrowserPrint.getLocalDevices((devices) => {
        this.deviceList = devices.printer.filter(device => device.deviceType === 'printer');
        console.log('【this.deviceList】打印设备信息', this.deviceList);
        if (!this.deviceList || !this.deviceList.length) {
          message.error('没有可用的打印机，请检查驱动或USB连接！');
        } else {
          resolve(this.deviceList);
        }
      }, error => {
        message.error('无法找到打印机，请检查驱动或USB连接！');
      });
    });
  }

  /**
   * @function
   * @desc 向打印机发送内容
   * @param param0 
   */
  sendPrintTxt({
    selectedDevice,
    content
  }: {
    selectedDevice: any
    content: string
  }) {
    return new Promise((resolve, reject) => {
      selectedDevice.send(content, () => {
        resolve('success');
      }, err => {
        message.error('打印失败,请确认打印机状态！');
        reject(err);
      });
    });
  }
}

export default BrowserPrintService