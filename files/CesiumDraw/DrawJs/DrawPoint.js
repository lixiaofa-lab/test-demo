// DrawPoint
/*
绘制点
 */

class DrawPoint {
    constructor(arg) {
        // this.viewer = window.viewer ? window.viewer : window.Cesium.Viewer;
        this.viewer = arg.viewer ? arg.viewer : window.viewer;
        this.Cesium = arg.Cesium || window.Cesium;
        this.callback = arg.callback;
        this._point = null;  //最后一个点
        this._pointData = null;//点数据用于构造点

        this._entities = [];
        this._entityInfo = null;
        this._tipsEntity = this.viewer.entities.add({
            show: false
        });

        this._label = {
            text: "右键结束绘制",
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

    //返回最后活动点
    get point() {
        return this._point;
    }

    //加载点
    loadPoint(data) {
        return this.createPoint(data);
    }

    //返回点数据用于加载点
    getData() {
        return this._pointData;
    }

    //开始绘制
    startCreate(entityInfo = null) {
        var $this = this;
        $this.destroy()
        $this._entityInfo = entityInfo

        this.handler = new this.Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);
        this.handler.setInputAction(function (evt) { //单机开始绘制

            var cartesian = $this.getCatesian3FromPX(evt.position);

            if (!cartesian) return;
            var point = $this.createPoint(cartesian);
            $this._pointData = cartesian;
            $this._point = point;
            if (typeof $this.callback == "function") {
                $this.callback(point);
            }

        }, $this.Cesium.ScreenSpaceEventType.LEFT_CLICK);


        this.handler.setInputAction(function (evt) { //单机开始绘制
            let position = $this.viewer.camera.pickEllipsoid(evt.endPosition);
            if (Cesium.defined(position)) {
                $this._tipsEntity.show = true;
                $this._tipsEntity.position = position;
                $this._tipsEntity.label = $this._label;
            }

        }, $this.Cesium.ScreenSpaceEventType.MOUSE_MOVE);

        this.handler.setInputAction(function (evt) {
            $this.handler.destroy();
            $this.handler = null;
            $this._tipsEntity.show = false;
        }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
    }

    createTips() {
        if (this._tipsEntity) {
            this._tipsEntity.position = new Cesium.CallbackProperty(function () {
                return new Cesium.PolygonHierarchy(positions);
            }, false)
            return
        }
        let tips = $this.viewer.entities.add({
            position: cartesian,
            label: {
                show: true,
                text: "4444",
                font: '16px monospace',
                // fillColor: Cesium.Color.AQUA.withAlpha(0.9),
                backgroundColor: Cesium.Color.WHITE, // 设置标签背景色
                // style: Cesium.LabelStyle.FILL_AND_OUTLINE,   // 描述如何绘制标签。填写并概述标签文本。
                // outlineWidth: 8,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                verticalOrigin: Cesium.VerticalOrigin.TOP,  // 相对于对象的原点的垂直位置。原点在对象的顶部。
                pixelOffset: new Cesium.Cartesian2(0, 0),  // 偏移量
                scaleByDistance: new Cesium.NearFarScalar(8000000, 1, 25000000, 0),
                // disableDepthTestDistance: Number.POSITIVE_INFINITY,
                // distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0, 10000000),
            },
        });
    }

    startCreateBillboard() {
        var $this = this;
        //console.log(465);
        this.handler = new this.Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);
        this.handler.setInputAction(function (evt) { //单机开始绘制

            var cartesian = $this.getCatesian3FromPX(evt.position);
            if (!cartesian) return;
            var point = $this.createBillboard(cartesian);
            $this._pointData = cartesian;
            $this._point = point;
            if (typeof $this.callback == "function") {
                $this.callback(point);
            }
        }, $this.Cesium.ScreenSpaceEventType.LEFT_CLICK);
    }

    //创建点
    createPoint(cartesian, pos) {
        let color = "", position = "";
        if (pos) {
            color = pos.color
            position = pos.position
        }
        var $this = this;
        var point = this.viewer.entities.add({
            position: position ? position : cartesian,
            info: $this._entityInfo,
            point: {
                pixelSize: 10,
                color: color ? $this.Cesium.Color.fromCssColorString(color) : $this.Cesium.Color.YELLOW,
            }
        });
        $this._entities.push(point); //加载脏数据
        return point;
    }

    createPointSec(pos) {
        let lon = parseFloat(pos.lon);
        let lat = parseFloat(pos.lat);
        let high = parseFloat(pos.high);
        let {text, img, imgOpt, info} = pos;
        var $this = this;
        let entity = {
            info,
            position: Cesium.Cartesian3.fromDegrees(lon, lat, high),
            point: {
                pixelSize: 10,
                color: $this.Cesium.Color.YELLOW,
            },
            label: {
                show: true,
                text: text,
                font: '16px monospace',
                // fillColor: Cesium.Color.AQUA.withAlpha(0.9),
                backgroundColor: Cesium.Color.WHITE, // 设置标签背景色
                // style: Cesium.LabelStyle.FILL_AND_OUTLINE,   // 描述如何绘制标签。填写并概述标签文本。
                // outlineWidth: 8,
                // heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                verticalOrigin: Cesium.VerticalOrigin.TOP,  // 相对于对象的原点的垂直位置。原点在对象的顶部。
                pixelOffset: new Cesium.Cartesian2(0, 5),  // 偏移量
                scaleByDistance: new Cesium.NearFarScalar(8000000, 1, 25000000, 0),
                // disableDepthTestDistance: Number.POSITIVE_INFINITY,
                // distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0, 10000000),
            },
        }

        if (img) {
            // console.log("img",img);
            entity.billboard = {
                image: img,
                scale: 1,
                // color:  Cesium.Color.WHITE,
                color: Cesium.Color[imgOpt?.color] || Cesium.Color.WHITE,
                width: imgOpt?.w || 60,
                height: imgOpt?.h || 60,
                horizontalOrigin: $this.Cesium.HorizontalOrigin.BOTTOM,
                verticalOrigin: $this.Cesium.VerticalOrigin.BOTTOM,
                heightReference: $this.Cesium.HeightReference.NONE,
                // heightReference: $this.Cesium.HeightReference.CLAMP_TO_GROUND,
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
                pixelOffset: new Cesium.Cartesian2(0, 0),  // 偏移量
                scaleByDistance: new Cesium.NearFarScalar(15000000, 1, 25000000, 0),
            }
        }

        var point = this.viewer.entities.add(entity);
        $this._entities.push(point); //加载脏数据
        return point;
    }

    createBillboard(cartesian) {
        let $this = this;
        let point = this.viewer.entities.add({
            position: cartesian,
            billboard: {
                image: require("../../../assets/images/img/2800.png"),
                scale: 1,
                width: 60,
                height: 60,
                horizontalOrigin: $this.Cesium.HorizontalOrigin.CENTER,
                verticalOrigin: $this.Cesium.VerticalOrigin.CENTER,
                heightReference: $this.Cesium.HeightReference.NONE,
                // heightReference: $this.Cesium.HeightReference.CLAMP_TO_GROUND,
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
                scaleByDistance: new Cesium.NearFarScalar(15000000, 1, 25000000, 0),
            },
        });
        $this._entities.push(point); //加载脏数据
        return point;
    }

    //销毁鼠标事件
    destroy() {
        if (this.handler) {
            this.handler.destroy();
            this.handler = null;
        }
    }

    //清空实体对象
    clear(id) {
        if (id) {
            for (let i = 0; i < this._entities.length; i++) {
                if (id == this._entities[i].id) {
                    this.viewer.entities.remove(this._entities[i]);
                    this._entities.splice(i, 1)
                    break
                }
            }
        } else {
            for (let i = 0; i < this._entities.length; i++) {
                this.viewer.entities.remove(this._entities[i]);
            }
            this._entities = [];
            this._point = null;
        }

    }

    getCatesian3FromPX(px) {
        var cartesian;
        var ray = this.viewer.camera.getPickRay(px);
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

export default DrawPoint;
