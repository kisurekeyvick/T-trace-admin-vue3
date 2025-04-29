const message = useMessage();

class BrowserPrintService {
  private BrowserPrint: Window['BrowserPrint'];
  private devices: any[] = [];
  private selectedDevice: any = null;

  constructor() {
    this.BrowserPrint = window.BrowserPrint;
  }

  /**
   * 初始化设备列表，设置默认打印机
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.BrowserPrint.getLocalDevices(
        (deviceList) => {
          this.devices = [];
  
          deviceList.forEach((dev) => {
            if (dev && dev.uid) {
              this.devices.push(dev);
            }
          });
  
          if (this.devices.length === 0) {
            message.error('未检测到打印机，请检查USB连接或驱动');
            return reject();
          }
  
          // 默认选中第一个
          this.selectedDevice = this.devices[0];
  
          console.log('打印设备列表：', this.devices);
          resolve();
        },
        () => {
          message.error('获取打印机列表失败');
          reject();
        },
        'printer'
      );
    });
  }
  
  

  /**
   * 获取所有设备
   */
  getDevices(): any[] {
    return this.devices;
  }

  /**
   * 设置选中的打印机
   */
  selectDeviceByUid(uid: string): void {
    const device = this.devices.find(d => d.uid === uid);
    if (device) {
      this.selectedDevice = device;
    } else {
      message.error('未找到指定 UID 的设备');
    }
  }

  /**
   * 发送文本指令到打印机（如 ZPL）
   */
  sendPrintCommand(content: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.selectedDevice) {
        message.error('没有选择打印机');
        return reject();
      }

      this.selectedDevice.send(content,
        () => resolve(),
        (err) => {
          message.error(`打印失败：${err}`);
          reject(err);
        }
      );
    });
  }

  /**
   * 读取打印机响应
   */
  readFromPrinter(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.selectedDevice) {
        return reject('未选择设备');
      }

      this.selectedDevice.read(
        (data: string) => resolve(data),
        (err: string) => {
          message.error(`读取失败：${err}`);
          reject(err);
        }
      );
    });
  }


  /**
 * @desc 自动初始化并使用第一个可用打印机打印标签（无需手动选择）
 * @param id - 要打印的唯一标识，例如条码、SN等
 */
async printLabelAuto(id: string): Promise<void> {
  // 如果没有初始化设备列表，先初始化
  if (this.devices.length === 0 || !this.selectedDevice) {
    try {
      await this.init();
    } catch (e) {
      message.error('打印机初始化失败，无法打印');
      return;
    }
  }

  const zpl = this.generateZplTemplate(id);

  return new Promise((resolve, reject) => {
    if (!this.selectedDevice) {
      message.error('未能获取可用打印机');
      return reject('no printer');
    }

    this.selectedDevice.send(
      zpl,
      () => resolve(),
      (err: any) => {
        message.error(`自动打印失败：${err}`);
        reject(err);
      }
    );
  });
}


  /**
 * @desc 生成ZPL并发送打印任务
 * @param id - 要打印的唯一标识，例如条码、SN等
 */
async printLabelById(id: string): Promise<void> {
  if (!this.selectedDevice) {
    throw new Error('未选择打印机');
  }

  const zpl = this.generateZplTemplate(id);

  return new Promise((resolve, reject) => {
    this.selectedDevice.send(zpl,
      () => resolve(),
      (err: any) => reject(err)
    );
  });
}

/**
 * @desc 生成标准ZPL模板，插入动态ID
 * @param id - 条码数据
 */
private generateZplTemplate(id: string): string {
  return "^XA" +
    "^PW400" +
    "^LL240" +
    "^CI28" +
    "^FO20,20^A1N,30,30^FD名称：测试测测试测试体DD打印测试^FS" +
    "^FO20,70^A1N,28,28^FD规格：50×30mm毫米DD^FS" +
    "^FO250,20^BQN,2,5^FH\\^FDLA," + id + "^FS" +
    "^XZ";
}


}

export default new BrowserPrintService();
