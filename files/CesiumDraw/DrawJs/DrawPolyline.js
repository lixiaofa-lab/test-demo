// DrawPolyline
/*
绘制线
 */
class DrawPolyline {
    constructor(arg) {
        this.viewer = arg.viewer;
        this.Cesium = arg.Cesium;
        this.callback = arg.callback;
        this._polyline = null; //活动线
        this._polylineLast = null; //最后一条线
        this._positions = [];  //活动点
        this._entities_point = [];  //脏数据
        this._entities_line = [];  //脏数据
        this._polylineData = null; //用于构造线数据
        this._polylineArr = [];
    }

    //返回最后活动线
    get line() {
        return this._polylineLast;
    }

    //返回线数据用于加载线
    getData() {
        return this._polylineData;
    }

    loadPolyline(data) {
        var $this = this;
        var polyline = this.viewer.entities.add({
            polyline: {
                positions: Cesium.Cartesian3.fromDegreesArrayHeights(data),
                // positions:  data,
                show: true,
                width: 2,
                clampToGround: false,
                arcType: Cesium.ArcType.RHUMB,
                // material: Cesium.Color.GREEN,
                material: Cesium.Color.YELLOW,
                // material: new Cesium.PolylineArrowMaterialProperty(
                //     Cesium.Color.PURPLE
                // ),
            }
        });
        $this._polylineArr.push(polyline);
        return polyline;
    }

    startCreate() {
        let $this = this;
        this.handler = new this.Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);
        this.handler.setInputAction(function (evt) { //单机开始绘制
            //屏幕坐标转地形上坐标
            var cartesian = $this.getCatesian3FromPX(evt.position);
            if ($this._positions.length == 0) {
                $this._positions.push(cartesian.clone());
            }
            $this._positions.push(cartesian);
            $this.createPoint(cartesian);// 绘制点
        }, $this.Cesium.ScreenSpaceEventType.LEFT_CLICK);
        this.handler.setInputAction(function (evt) {
            if ($this._positions.length < 1) return;
            var cartesian = $this.getCatesian3FromPX(evt.endPosition);
            if (!$this.Cesium.defined($this._polyline)) {
                $this._polyline = $this.createPolyline();
            }
            if ($this._polyline) {
                $this._positions.pop();
                $this._positions.push(cartesian);
            }
        }, $this.Cesium.ScreenSpaceEventType.MOUSE_MOVE);
        this.handler.setInputAction(function (evt) {
            if (!$this._polyline) return;
            var cartesian = $this.getCatesian3FromPX(evt.position);
            $this._positions.pop();
            $this._positions.push(cartesian);
            $this.createPoint(cartesian);// 绘制点
            $this._polylineData = $this._positions.concat();
            $this.viewer.entities.remove($this._polyline); //移除
            $this._polyline = null;
            $this._positions = [];
            var line = $this.loadPolyline($this._polylineData); //加载线
            $this._entities_line.push(line);
            $this._polylineLast = line;
            if (typeof $this.callback == "function") {
                $this.callback(line);
            }
        }, $this.Cesium.ScreenSpaceEventType.RIGHT_CLICK);
    }

    //创建点
    createPoint(cartesian) {
        var $this = this;
        var point = this.viewer.entities.add({
            position: cartesian,
            point: {
                pixelSize: 10,
                color: $this.Cesium.Color.YELLOW,
            }
        });
        $this._entities_point.push(point);
        return point;
    }

    //创建线
    createPolyline() {
        var $this = this;
        var polyline = this.viewer.entities.add({
            polyline: {
                //使用cesium的peoperty
                positions: new $this.Cesium.CallbackProperty(function () {
                    return $this._positions
                }, false),
                show: true,
                material: $this.Cesium.Color.RED,
                width: 3,
                clampToGround: true
            }
        });
        $this._entities_line.push(polyline);
        console.log("polyline", polyline);
        return polyline;
    }

    angleTransformPosition(startPoint, angle, distance) {
        /**
         * 根据角度算位置
         * @param  {Object} startPoint
         * @param  {number} angle
         * @param  {number} distance
         * @returns {void}
         * */
        let $this = this;
        let longitude = startPoint.longitude;
        let latitude = startPoint.latitude;
        let high = startPoint.high;
        let azimuthRad = Cesium.Math.toRadians(angle);
        let distanceRad = distance / Cesium.Ellipsoid.WGS84.maximumRadius;
        let startCartographic = Cesium.Cartographic.fromDegrees(longitude, latitude, high);
        let endCartographic = Cesium.Cartographic.fromRadians(
            startCartographic.longitude + (distanceRad * Math.sin(azimuthRad)),
            startCartographic.latitude + (distanceRad * Math.cos(azimuthRad)),
        );
        let endCartographicDegrees = {
            longitude: Cesium.Math.toDegrees(endCartographic.longitude),
            latitude: Cesium.Math.toDegrees(endCartographic.latitude),
        }
        let positions = [
            startPoint.longitude, startPoint.latitude,
            endCartographicDegrees.longitude, endCartographicDegrees.latitude,
        ];
        let entity = $this.viewer.entities.add({
            polyline: {
                positions: Cesium.Cartesian3.fromDegreesArray(positions),
                show: true,
                width: 2,
                // material: new Cesium.PolylineArrowMaterialProperty(
                //     Cesium.Color.PURPLE
                // ),
            }
        });
        // console.log(startPoint.longitude, startPoint.latitude);
        // this.viewer.camera.flyTo({
        //     destination: Cesium.Cartesian3.fromDegrees(startPoint.longitude,startPoint.latitude,0),
        // });
        // return endCartographicDegrees;
        $this._entities_line.push(entity);
    }

    //销毁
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
        for (var i = 0; i < this._entities_line.length; i++) {
            this.viewer.entities.remove(this._entities_line[i]);
        }
        this._polyline = null;
        this._positions = [];
        this._entities_point = [];  //脏数据
        this._entities_line = [];  //脏数据
        this._polylineData = null; //用于构造线数据
        this._polylineLast = null;
    }

    clearLine(id) {
        if (id) {
            for (let i = 0; i < this._polylineArr.length; i++) {
                if (id == this._polylineArr[i].id) {
                    this.viewer.entities.remove(this._polylineArr[i]);
                    this._polylineArr.splice(i,1)
                    break
                }
            }
        }

    }

    getCatesian3FromPX(px) {
        var cartesian;
        var ray = this.viewer.camera.getPickRay(px);
        if (!ray) return null;
        cartesian = this.viewer.scene.globe.pick(ray, this.viewer.scene);
        return cartesian;
    }
}

export default DrawPolyline