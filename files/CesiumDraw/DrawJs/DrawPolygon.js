// DrawPolygon
/*
绘制面
 */

// //import {handleUrl} from "@/utils";
import {useTabsViewStore} from "@/store/index";

const $store = useTabsViewStore();

class DrawPolygon {
    constructor(arg) {
        // console.log("arg",arg);
        this.viewer = arg.viewer ? arg.viewer : window.viewer;
        this.Cesium = arg.Cesium || window.Cesium;
        this.callback = arg.callback;
        this._polygon = null;  //活动面
        this._polygonLast = null;  //最后一个面
        this._positions = []; //活动点
        this._entities_point = [];  //脏数据
        this._entities_polygon = [];  //脏数据
        this._entities_polygonSec = [];  //脏数据
        this._polygonData = null; //用户构造面

        this._entities = [];
        this._tipsEntity = this.viewer.entities.add({
            show: false
        });
        this._label = {
            text: "双击结束绘制",
            font: '12px monospace',
            fillColor: Cesium.Color.AQUA.withAlpha(0.9),
            showBackground: true,
            backgroundColor: Cesium.Color.BLACK,
            backgroundPadding: new Cesium.Cartesian2(5, 5),
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,   // 描述如何绘制标签。填写并概述标签文本。
            outlineWidth: 8,
            verticalOrigin: Cesium.VerticalOrigin.RIGHT,  // 相对于对象的原点的垂直位置。原点在对象的顶部。
            horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
            pixelOffset: new Cesium.Cartesian2(10, 0),  // 偏移量
            // heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
            // scaleByDistance: new Cesium.NearFarScalar(8000000, 1, 25000000, 0),
            // disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0, 10000000),
        };
    }

    //返回最后活动面
    get polygon() {
        return this._polygonLast;
    }

    //返回面数据用于加载面
    getData() {
        return this._polygonData;
    }

    //加载面
    loadPolygon(data) {
        var $this = this;
        return this.viewer.entities.add({
            polygon: {
                hierarchy: new $this.Cesium.PolygonHierarchy(data),
                clampToGround: true,
                show: true,
                fill: true,
                material: $this.Cesium.Color.RED.withAlpha(0.5),
                width: 3,
                outlineColor: $this.Cesium.Color.BLACK,
                outlineWidth: 1,
                outline: false
            }
        });
    }

    loadPolygonSec(data, status = 2) {
        var $this = this;
        // data = [
        //     -107.0,
        //     27.0,
        //     -107.0,
        //     22.0,
        //     -102.0,
        //     23.0,
        //     -97.0,
        //     21.0,
        //     -97.0,
        //     25.0,
        // ];
        let fillMap = {
            "1": false,
            "2": true,
        };
        let materialMap = {
            "1": $this.Cesium.Color.RED.withAlpha(0.9),
            "2": new Cesium.GridMaterialProperty({
                color: $this.Cesium.Color.RED,
                cellAlpha: 0.1,
                lineCount: new Cesium.Cartesian2(50, 50),
                // lineThickness:2,
            }),
        }

        let entity = this.viewer.entities.add({
            polygon: {
                hierarchy: new $this.Cesium.PolygonHierarchy($this.Cesium.Cartesian3.fromDegreesArray(data)),
                // clampToGround: true,
                show: true,
                fill: fillMap[status],
                // material: $this.Cesium.Color.RED.withAlpha(0.5),
                material: materialMap[status],
                // material: new Cesium.ImageMaterialProperty({
                //     image:handleUrl("/src/assets/img/1.1/icon/KHCFDC.png"),
                //     repeat:new Cesium.Cartesian2(10, 10),
                // }),
                width: 3,
                outlineColor: $this.Cesium.Color.GREEN,
                outlineWidth: 1,
                outline: true
            }
        });
        $this._entities_polygonSec.push(entity)
        return entity
    }

    //开始绘制
    startCreate() {
        let $this = this;
        this.handler = new this.Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);
        this.handler.setInputAction(function (evt) { //单机开始绘制
            // //console.log(evt, evt.position);
            // $store.$patch((v) => {
            //     v.contentMenuPosition.x = null;
            // });
            let cartesian = $this.getCatesian3FromPX(evt.position);

            if ($this._positions.length == 0) {
                // //console.log($this._positions);
                if (cartesian) {
                    // if (this.Cesium.defined(cartesian)) {
                    $this._positions.push(cartesian.clone());
                }
            }
            $this.createPoint(cartesian);
            $this._positions.push(cartesian);
        }, $this.Cesium.ScreenSpaceEventType.LEFT_CLICK);

        this.handler.setInputAction(function (evt) { //移动时绘制面
            if ($this._positions.length < 1) return;
            let position = $this.viewer.camera.pickEllipsoid(evt.endPosition);
            $this._tipsEntity.position = position;

            let cartesian = $this.getCatesian3FromPX(evt.endPosition);
            // //console.log(cartesian);

            if ($this._positions.length == 3) {
                $this._tipsEntity.show = true;
                $this._tipsEntity.label = $this._label;
                if (!$this.Cesium.defined($this._polygon)) {
                    $this._polygon = $this.createPolygon();
                }
            }
            $this._positions.pop();
            // //console.log(cartesian);
            if (cartesian) {
                $this._positions.push(cartesian);
            } else {
                $this.clear();
            }
        }, $this.Cesium.ScreenSpaceEventType.MOUSE_MOVE);

        this.handler.setInputAction(function (evt) {
            // console.log("cartesian", evt.position, evt);

            // $store.$patch((v) => {
            //     v.contentMenuPosition = JSON.parse(JSON.stringify(evt.position));
            // });
            $this._tipsEntity.show = false;
            if (!$this._polygon) return;
            let cartesian = $this.getCatesian3FromPX(evt.position);
            $this._positions.pop();
            $this._positions.push(cartesian);
            if ($this._positions.length <= 2) return;
            $this.createPoint(cartesian);
            $this._polygonData = $this._positions.concat();
            $this.viewer.entities.remove($this._positions); //移除
            $this._positions = null;
            $this._positions = [];
            let Polygon = $this.loadPolygon($this._polygonData);
            $this._entities_polygon.push(Polygon);
            $this._polygonLast = Polygon;
            if (typeof $this.callback == "function") {
                $this.callback(Polygon);
            }


            // polygon顶点clear
            for (let i = 0; i < $this._entities_point.length; i++) {
                $this.viewer.entities.remove($this._entities_point[i]);
            }

        }, $this.Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
        // }, $this.Cesium.ScreenSpaceEventType.RIGHT_CLICK);
    }

    //创建面
    createPolygon() {
        let $this = this;
        let polygon = this.viewer.entities.add({
            polygon: {
                hierarchy: new $this.Cesium.CallbackProperty(function () {
                    return new $this.Cesium.PolygonHierarchy($this._positions);
                }, false),
                clampToGround: false,
                show: true,
                fill: true,
                material: $this.Cesium.Color.RED.withAlpha(0.5),
                width: 3,
                outlineColor: $this.Cesium.Color.BLACK,
                outlineWidth: 1,
                outline: false
            }
        });
        $this._entities_polygon.push(polygon);
        return polygon;
    }

    //创建点
    createPoint(cartesian) {
        var $this = this;
        var point = $this.viewer.entities.add({
            position: cartesian,
            point: {
                pixelSize: 8,
                color: $this.Cesium.Color.YELLOW,
            }
        });
        $this._entities_point.push(point);
        return point;
    }


    //销毁事件
    destroy() {
        if (this.handler) {
            this.handler.destroy();
            this.handler = null;
        }
    }

    //清空实体对象
    clear() {
        for (var i = 0; i < this._entities_point.length; i++) {
            this.viewer.entities.remove(this._entities_point[i]);
        }
        for (var i = 0; i < this._entities_polygon.length; i++) {
            this.viewer.entities.remove(this._entities_polygon[i]);
        }
        for (var i = 0; i < this._entities_polygonSec.length; i++) {
            this.viewer.entities.remove(this._entities_polygonSec[i]);
        }
        this._polygon = null;  //活动面
        this._polygonLast = null;  //最后一个面
        this._positions = []; //活动点
        this._entities_point = [];  //脏数据
        this._entities_polygon = [];  //脏数据
        this._entities_polygonSec = [];  //脏数据
        this._polygonData = null; //用户构造面
    }

    getCatesian3FromPX(px) {
        let cartesian;
        let ray = this.viewer.camera.getPickRay(px);
        if (!ray) return null;
        cartesian = this.viewer.scene.globe.pick(ray, this.viewer.scene);
        return cartesian;
    }

    cartesianToLatLon(Catesian3) {
        let cartographic = Cesium.Ellipsoid.WGS84.cartesianToCartographic(Catesian3);
        let lon = Cesium.Math.toDegrees(cartographic.longitude).toFixed(6);
        let lat = Cesium.Math.toDegrees(cartographic.latitude).toFixed(6);
        let height = Cesium.Math.toDegrees(cartographic.height).toFixed(6);
        lon = Number(lon);
        lat = Number(lat);
        height = Number(height);
        return [lon, lat, height];
    }


}

export default DrawPolygon
