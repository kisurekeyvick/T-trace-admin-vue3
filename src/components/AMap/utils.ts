import { generateUUID } from '@/utils'

const defaultMapCenter: [number, number] = [116.397428, 39.90923];
const defaultZoom = 10;

interface InitMapParams {
  mapId: string
  center?: [number, number]
  zoom?: number
  listener?: {
    onClick: Function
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
    
    constructor({
      mapId, center, zoom, listener
    }: InitMapParams) {
      this.initMapRender({
        mapId, center, zoom, listener
      });
    }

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
    }) {
      const marker = new AMap.Marker({
        icon: "//a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png",
        position,
        offset: new AMap.Pixel(-13, -30)
      });

      marker.setMap(this.AMap);

      /** 添加对应的uuid */
      this.AMarkerList.push({
        marker: marker,
        position,
        uuid: generateUUID(),
        content: '',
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
    }) {
      const targetMarker = this.AMarkerList.find(item => item.uuid === uuid);
      if (targetMarker && content) {
        return this;
      }

      /** 更新marker的内容 */
      targetMarker!.content = content;

      /** 如果找到了对应的标记点 */
      const markerContentEle = document.createElement("div");
      const markerSpanEle = document.createElement("span");
      markerSpanEle.innerHTML = content;
      markerContentEle.appendChild(markerSpanEle);

      targetMarker!.marker!.setContent(markerContentEle);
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
