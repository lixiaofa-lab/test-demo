//方程 y=-(4h/L^2)*x^2+h h:顶点高度 L：横纵间距较大者
//new Cesium.Cartographic(longitude, latitude, height)
// options.height 最高点
// options.pt1 起点
// options.pt2 终点
// options.num 间隔数
function parabolaEquation(options, Cesium) {
    debugger;
    var h = options.height || 5000;
    var L = Math.abs(options.pt1.longitude - options.pt2.longitude) > Math.abs(options.pt1.latitude - options.pt2.latitude) ? Math.abs(options.pt1.longitude - options.pt2.longitude) : Math.abs(options.pt1.latitude - options.pt2.latitude);
    var num = options.num || 50;
    var result = [];
    var dlt = L / num;

    //以lon为基准
    if (Math.abs(options.pt1.longitude - options.pt2.longitude) > Math.abs(options.pt1.latitude - options.pt2.latitude)) {
        var delLat = (options.pt2.latitude - options.pt1.latitude) / num;
        if (options.pt1.longitude - options.pt2.longitude > 0) {
            dlt = -dlt;
        }
        for (var i = 0; i < num; i++) {
            var tempH = h - Math.pow((-0.5 * L + Math.abs(dlt) * i), 2) * 4 * h / Math.pow(L, 2);
            var lon = options.pt1.longitude + dlt * i;
            var lat = options.pt1.latitude + delLat * i;
            var carto=  new Cesium.Cartographic(lon, lat, tempH);
            result.push(lon);
            result.push(lat);
            result.push(tempH);

        }
    }
    //以lat为基准
    else {
        var delLon = (options.pt2.longitude - options.pt1.longitude) / num;
        if (options.pt1.latitude - options.pt2.latitude > 0) {
            dlt = -dlt;
        }
        for (var i = 0; i < num; i++) {
            var tempH = h - Math.pow((-0.5 * L + Math.abs(dlt) * i), 2) * 4 * h / Math.pow(L, 2);
            var lon = options.pt1.longitude + delLon * i;
            var lat = options.pt1.latitude + dlt * i;
            var carto=  new Cesium.Cartographic(lon, lat, tempH)
            // result.push(carto);
            result.push(lon);
            result.push(lat);
            result.push(tempH);
        }
    }
    return result;
}

export default parabolaEquation;