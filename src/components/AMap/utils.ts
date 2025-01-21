import { generateUUID } from '@/utils'
import { cloneDeep, pick } from 'lodash-es';
import type { IPointLocation } from './config';

export const defaultMapCenter: [number, number] = [116.397428, 39.90923];
export const defaultZoom = 10;

interface InitMapParams {
  mapId: string
  center?: [number, number]
  zoom?: number
  listener?: {
    onClick: Function
    onMarkClick: Function
    onMapInit: Function
  }
  [key: string]: any
}

export class AMapService {
    AMap: AMap.Map | null = null;
    AMapAutoComplete: any | null = null;
    AMarkerList: Array<{
      marker: AMap.Marker | null
      location: [number, number]
      uuid: string
      content: string
      label: string
    }> = [];
    listener: InitMapParams['listener']
    
    constructor({
      mapId, center, zoom, listener
    }: InitMapParams) {
      this.listener = listener;
      this.initMapRender({
        mapId, center, zoom, listener
      });
    }

    /**
     * @function
     * @desc 获取实例
     * @returns 
     */
    getInstance = () => {
      return this.AMap;
    }

    /**
     * @function
     * @desc 初始化地图
     * @param param0 
     */
    initMapRender({ mapId, center, zoom, listener } : InitMapParams
    ) {
      // let sdkLoaded = false;

      //@ts-ignore
      window._AMapSecurityConfig = {
        securityJsCode: "30e32d00ac03e6035a1b0a9bd6241fb5",
      };
      // debugger
      //@ts-ignore
      console.log('window.AMapLoader', window.AMapLoader)
      // @ts-ignore
      window.AMapLoader.load({
        key: 'ed4a98b6c5f3dd63bc4371e428799d0f',
        version: "2.0",
        plugins: [
          "AMap.ControlBar", 'AMap.MoveAnimation',
          "AMap.Scale", "AMap.DistrictSearch", 
          "AMap.Geolocation", "AMap.AutoComplete"
        ]
      }).then(res => {
        this.AMap = new AMap.Map(mapId, {
          // viewMode: '3D',
          zoom: zoom || defaultZoom ,
          center: Array.isArray(center) && center.length > 0 ? center : defaultMapCenter,
        });

        //@ts-ignore
        const bar = new AMap.ControlBar();
        this.AMap!.addControl(bar);

        //@ts-ignore
        this.AMapAutoComplete = new AMap.AutoComplete({
          city: "全国",
          pageSize: 20
        });

        this.searchLocation('上海')

        this.AMap.on('click', (e) => {
          listener?.onClick && listener.onClick(e);
        });

        /** 地图初始化完成，回调 */
        listener?.onMapInit && listener.onMapInit();
      });
    }

    /**
     * @function
     * @desc 构建标记
     * @param param0 
     * @returns 
     */
    private buildMarker({
      location, uuid, content, label
    }: {
      location: [number, number],
      uuid: string, content: string, label: string
    }) {
      const marker = new AMap.Marker({
        icon: "//a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png",
        position: location,
        offset: new AMap.Pixel(-13, -30),
      });

      marker.setMap(this.AMap);
      marker.on('click', (event) => {
        const targetMark = this.AMarkerList.find(item => item.uuid === uuid);
        this.listener?.onMarkClick && this.listener.onMarkClick({
          ...targetMark
        });
      });

      if (label) {
        marker?.setLabel({
          direction:'right',
          offset: new AMap.Pixel(0, -50),
          content: `
            <div class="custom-content-marker">
              <p>坐标名称：${label}</p>
              ${content ? `<p>标注内容：${content}</p>` : ''}
            </div>
          `
        });
      }

      return marker;
    }

    /**
     * @function
     * @desc 添加marker
     */
    addMarker({
      location
    }: {
      location: [number, number]
    }, callBack?: Function) {
      const uuid = generateUUID();
      // const marker = new AMap.Marker({
      //   icon: "//a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png",
      //   position: location,
      //   offset: new AMap.Pixel(-13, -30),
      // });

      // marker.setMap(this.AMap);
      // marker.on('click', (event) => {
      //   const targetMark = this.AMarkerList.find(item => item.uuid === uuid);
      //   this.listener?.onMarkClick && this.listener.onMarkClick({
      //     ...targetMark
      //   });
      // });
      const params = {
        location, uuid, content: '', label: ''
      };

      const marker = this.buildMarker({
        ...params
      });

      /** 添加对应的uuid */
      this.AMarkerList.push({
        marker: marker,
        ...params
      });

      callBack && callBack({
        uuid,
        marker,
        content: '',
        label: ''
      });

      return this;
    }

    /**
     * @function
     * @desc 插入标记
     * @param positionList 
     */
    insertMarkerList(positionList: IPointLocation[]) {
      positionList.forEach(item => {
        const { uuid, content, label } = item;
        const { lng, lat } = item.location;
        const location: [number, number] = [lng, lat];
        const params = {
          location, uuid, content, label
        };

        const marker = this.buildMarker({
          ...params
        });
        this.AMarkerList.push({
          marker,
          ...params
        });
      });
    }

    /**
     * @function
     * @desc 定义标记内容
     */
    updateContent({
      uuid, content, label
    }: {
      uuid: string
      label: string
      content: string
    }, callBack?: Function) {
      const targetMarker = this.AMarkerList.find(item => item.uuid === uuid);
      if (!targetMarker) {
        return this;
      }

      /** 更新marker的内容 */
      targetMarker!.content = content;
      targetMarker!.label = label;

      if (content) {
        targetMarker.marker?.setLabel({
          direction:'right',
          offset: new AMap.Pixel(0, -50),
          content: `
            <div class="custom-content-marker">
              <p>坐标名称：${label}</p>
              ${content ? `<p>标注内容：${content}</p>` : ''}
            </div>
          `
        });
      } else {
        targetMarker.marker?.setLabel({
          direction:'right',
          offset: new AMap.Pixel(0, -50),
          content: ''
        });
      }
      
      this.AMap?.setCenter(targetMarker!.marker!.getPosition()!, false, 100);

      callBack && callBack();
    }

    /**
     * @function
     * @desc 返回标注信息
     * @returns 
     */
    getMarkerInfo(): IPointLocation[] {
      return cloneDeep((this.AMarkerList || []).map(item => {
        const { location } = item;
        const [ lng, lat ] = location;
        return {
          ...pick(item, ['uuid', 'content', 'label']),
          location: { lng, lat }
        };
      }));
    }

    /**
     * TODO: 富文本类型的标签内容
     */
    updateRichContent() {

    }

    /**
     * @function
     * @desc 清除marker标记
     */
    clearMarker({
      uuid
    }: { uuid: string }) {
      const targetMarkerIndex = this.AMarkerList.findIndex(item => item.uuid === uuid);
      const markerInfo = this.AMarkerList[targetMarkerIndex];
      markerInfo.marker!.setMap(null);
      markerInfo.marker = null;

      this.AMarkerList.splice(targetMarkerIndex, 1);

      return this;
    }

    /**
     * @function
     * @desc 清除所有的marker标记
     */
    clearAllMarker() {
      this.AMarkerList.forEach(item => {
        item.marker!.setMap(null);
        item.marker = null;
      });

      this.AMarkerList = [];

      return this;
    }

    /**
     * @function
     * @desc 查询
     * @param keywords 
     * @param callBack 
     */
    searchLocation(keywords: string): Promise<any> {
      return new Promise((resolve, reject) => {
        console.log('this.AMapAutoComplete.search', this.AMapAutoComplete.search)

        this.AMapAutoComplete.search(keywords, (status, result) => {
          if (status === "complete" && result.info === "OK") {
            // 搜索成功时，result即是对应的匹配数据
            resolve(result);
          }
        });
      });
    }

    /**
     * @function
     * @desc 坐标定位
     * @param param0 
     */
    locationByCoordinates({ lng, lat }: { lng: number, lat: number }, zoom?: number) {
      this.AMap?.setCenter([lng, lat], false, 100);
      this.AMap?.setZoom(zoom || 18);
    }
}
