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

  getDevices(): any[] {
    return this.devices;
  }

  selectDeviceByUid(uid: string): void {
    const device = this.devices.find(d => d.uid === uid);
    if (device) {
      this.selectedDevice = device;
    } else {
      message.error('未找到指定 UID 的设备');
    }
  }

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
   * 自动初始化并打印标签，支持二维码或条码
   * @param id - 唯一标识
   * @param useQRcode - 是否打印二维码，默认打印条码
   */
  async printLabelAuto(id: string, useQRcode: boolean = false): Promise<void> {
    if (this.devices.length === 0 || !this.selectedDevice) {
      try {
        await this.init();
      } catch (e) {
        message.error('打印机初始化失败，无法打印');
        return;
      }
    }

    const zpl = useQRcode ? await this.generateZplTemplate(id) : await this.generateZplWithBarcode(id);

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
 * 将图片 URL 转为 ZPL 格式并打印（适配 ZD888TA 标签机 50×30mm）
 * @param imageUrl 图片地址（支持公网 URL 或 Blob 对象）
 */
  async printImageAsZpl(imageUrl: string): Promise<void> {
    if (!this.selectedDevice) {
      try {
      await this.init(); // 尝试初始化设备
      } catch (e) {
        message.error('未连接打印机，无法打印图片');
        return;
      }
    }
  
    return new Promise((resolve, reject) => {
      this.BrowserPrint.convert(
        imageUrl,
        this.selectedDevice,
        {
          toFormat: 'zpl',
          fromFormat: 'image',
          action: 'return',
          resize: {
            width: 640,
            height: 480
          }
        },
        (result) => {
          const zplData = result.data;
          const zpl =
            "^XA\n" +
            "^PW640\n" +
            "^LL480\n" +
            zplData + "\n" +
            "^XZ";
  
          this.selectedDevice.send(
            zpl,
            () => resolve(),
            (err: any) => {
              message.error("图片发送失败：" + err);
              reject(err);
            }
          );
        },
        (err) => {
          message.error("图片转换失败：" + err);
          reject(err);
        }
      );
    });
  }
    


  /**
 * 直接打印指定 ZPL 字符串（适配 canvas → Z64 的标签）
 * @param zpl 完整的 ZPL 字符串（如带 ^GFA 图像指令）
 */
printZplDirect(zpl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!this.selectedDevice) {
      message.error('未选择打印机');
      return reject('no printer');
    }

    this.selectedDevice.send(
      zpl,
      () => resolve(),
      (err: any) => {
        message.error(`打印失败：${err}`);
        reject(err);
      }
    );
  });
}


  async printLabelById(id: string, useQRcode: boolean = false): Promise<void> {
    if (!this.selectedDevice) {
      throw new Error('未选择打印机');
    }

    const zpl = useQRcode ? await this.generateZplTemplate(id) : await this.generateZplWithBarcode(id);

    return new Promise((resolve, reject) => {
      this.selectedDevice.send(zpl,
        () => resolve(),
        (err: any) => reject(err)
      );
    });
  }

  private generateZplTemplate(id: string): string {
    return "^XA" +
      "^PW400" +
      "^LL240" +
      "^CI28" +
      "^CW1,E:SIMSUN.FNT^FS" +

      "^FO20,20" +
      "^A1N,36,36" +
      "^FD采样仪器类型3^FS" +

      "^FO20,70" +
      "^A1N,28,28" +
      "^FD型号:L28mm^FS" +

      "^FO250,30" +
      "^BQN,2,5" +
      "^FH\\^FDLA," + id + "^FS" +

      "^PQ1" +
      "^XZ";
  }

  private generateZplWithBarcode(id: string): string {
  return "^XA" +
   "~SD25" +  //设置打印浓度(需要调试的)
    "^PW400" +
    "^LL240" +
    "^CI28" +
      "^CW1,E:SIMSUN.FNT^FS " +
      "^FO20,20" +
      "^A@N,32,32,E:SIMSUN.FNT" +
      "^FD名称：我试试看尺寸的问题^FS" +

      "^FO20,70" +
      "^A1N,28,28" +
      "^FD规格：50×30mm^FS" +

      "^FO20,130" +
      "^BY2,2,80" +
      "^BCN,80,Y,N,N" +
      "^FD" + id + "^FS" +

    "^PQ1" +
    "^XZ";
}
}

export default new BrowserPrintService();
