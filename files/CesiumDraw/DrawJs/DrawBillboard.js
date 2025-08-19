/*
绘制图标
 */

class DrawBillboard {
  constructor(arg) {
    // console.log("arg", arg);
    this.objId = Number((new Date()).getTime() + "" + Number(Math.random() * 1000).toFixed(0));
    this.viewer = arg.viewer;
    this.Cesium = arg.Cesium;
    this._billboard = null;
    this._billboardData = null;//点数据用于构造billboard
    this._entities = [];
    this._entitiesPoint = [];
  }

  //返回最后活动点
  get billboard() {
    return this._billboard;
  }

  //返回点数据用于加载billboard
  getData() {
    return this._billboardData;
  }

  //加载图标
  loadBillboard(data) {
    return this.createBillboard(data);
  }

  startCreate() {
    var $this = this;
    this.handler = new this.Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);
    this.handler.setInputAction(function (evt) { //单机开始绘制
      var cartesian = $this.getCatesian3FromPX(evt.position);
      if (!cartesian) return;
      var billboard = $this.createBillboard(cartesian);
      $this._billboardData = cartesian;
      $this._billboard = billboard;
    }, $this.Cesium.ScreenSpaceEventType.LEFT_CLICK);
  }

  //创建图标
  createBillboard(pos) {
    let {lon, lat, height, img, text, info} = pos
    var $this = this;
    var billboard = this.viewer.entities.add({
      info,
      position: Cesium.Cartesian3.fromDegrees(lon, lat, height),
      billboard: {
        image: img,
        scale: 1,
        width: 60,
        height: 60,
        horizontalOrigin: $this.Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: $this.Cesium.VerticalOrigin.BOTTOM,
        // heightReference: $this.Cesium.HeightReference.CLAMP_TO_GROUND,
        // disableDepthTestDistance: Number.MAX_VALUE,
        scaleByDistance: new Cesium.NearFarScalar(15000000, 1, 25000000, 0),
      },
      label: { // 标签
        text: text,
        font: '18px monospace',
        // fillColor: Cesium.Color.AQUA.withAlpha(0.9),
        backgroundColor: Cesium.Color.WHITE, // 设置标签背景色
        // style: Cesium.LabelStyle.FILL_AND_OUTLINE,   // 描述如何绘制标签。填写并概述标签文本。
        // outlineWidth: 8,
        // heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        verticalOrigin: Cesium.VerticalOrigin.TOP,  // 相对于对象的原点的垂直位置。原点在对象的顶部。
        pixelOffset: new Cesium.Cartesian2(0, 0),  // 偏移量
        scaleByDistance: new Cesium.NearFarScalar(8000000, 1, 25000000, 0),
        // disableDepthTestDistance: Number.POSITIVE_INFINITY,
        // distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0, 10000000),
      },
    });
    billboard.objId = this.objId;
    $this._entities.push(billboard); //加载脏数据
    return billboard;
  }

  createPoint(pos) {
    var $this = this;
    let {lon, lat, height, text, info} = pos
    let pointItem = viewer.entities.add({
      position: Cesium.Cartesian3.fromDegrees(lon, lat, height), // 必须用世界坐标
      info,
      point: { // 点
        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND, // 指定高度 该点固定在地形上
        show: true,
        color: Cesium.Color.SKYBLUE,
        pixelSize: 3,    // 以像素为单位指定大小
        outlineColor: Cesium.Color.YELLOW,  // 制定边框的颜色
        outlineWidth: 3,   // 以像素为单位指定轮廓宽度
      },
    });
    $this._entitiesPoint.push(pointItem); //加载脏数据
  }

  destroy() {
    if (this.handler) {
      this.handler.destroy();
      this.handler = null;
    }
  }

  //清空实体对象
  clear() {
    for (var i = 0; i < this._entities.length; i++) {
      this.viewer.entities.remove(this._entities[i]);
    }
    this._billboard = null;
    this._billboardData = null;
    this._entities = [];
  }

  getCatesian3FromPX(px) {
    var cartesian;
    var ray = this.viewer.camera.getPickRay(px);
    if (!ray) return null;
    cartesian = this.viewer.scene.globe.pick(ray, this.viewer.scene);
    return cartesian;
  }
}

export default DrawBillboard;
