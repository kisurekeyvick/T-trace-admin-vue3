import { generateUUID } from '@/utils'

const defaultMapCenter: [number, number] = [116.397428, 39.90923];
const defaultZoom = 10;

interface InitMapParams {
  mapId: string
  center?: [number, number]
  zoom?: number
  listener?: {
    onClick: Function
    onMarkClick: Function
  }
  [key: string]: any
}

export class AMapService {
    AMap: AMap.Map | null = null;
    AMarkerList: Array<{
      marker: AMap.Marker | null
      position: [number, number]
      uuid: string
      content: string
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
      let sdkLoaded = false;
      const timer = setInterval(() => {
        if (window.AMap && window.AMap.Map && !sdkLoaded) {
          sdkLoaded = true;
          this.AMap = new AMap.Map(mapId, {
            // viewMode: '3D',
            zoom: zoom || defaultZoom ,
            center: Array.isArray(center) && center.length > 0 ? center : defaultMapCenter
          });
          
          this.AMap.on('click', (e) => {
            listener?.onClick && listener.onClick(e);
          })

          clearInterval(timer);
        }
      }, 500);
    }

    /**
     * @function
     * @desc 添加marker
     */
    addMarker({
      position
    }: {
      position: [number, number]
    }, callBack?: Function) {
      const uuid = generateUUID();
      const marker = new AMap.Marker({
        icon: "//a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png",
        position,
        offset: new AMap.Pixel(-13, -30),
      });

      marker.setMap(this.AMap);
      marker.on('click', (event) => {
        console.log('uuid', uuid);
        // const { lnglat } = event;
        // const { lng, lat } = lnglat;
        // const targetMark = this.AMarkerList.find(item => {
        //   const [lngV, latV] = item.position;
        //   return lng === lngV && lat === latV;
        // });
        const targetMark = this.AMarkerList.find(item => item.uuid === uuid);
        this.listener?.onMarkClick && this.listener.onMarkClick({
          ...targetMark
        });
      });

      /** 添加对应的uuid */
      this.AMarkerList.push({
        marker: marker,
        position,
        uuid,
        content: '',
      });

      callBack && callBack({
        uuid,
        marker,
        content: ''
      });

      return this;
    }

    /**
     * @function
     * @desc 定义标记内容
     */
    updateContent({
      uuid, content
    }: {
      uuid: string
      content: string
    }, callBack?: Function) {
      const targetMarker = this.AMarkerList.find(item => item.uuid === uuid);
      if (!targetMarker) {
        return this;
      }

      /** 更新marker的内容 */
      targetMarker!.content = content;

      if (content) {
        targetMarker.marker?.setLabel({
          direction:'right',
          offset: new AMap.Pixel(0, -50),
          content: `
            <div class="custom-content-marker">
              <span>${content}</span>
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
      
      callBack && callBack();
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
}
