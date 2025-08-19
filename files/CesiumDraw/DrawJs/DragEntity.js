import {useTabsViewStore} from "@/store/index";

const $store = useTabsViewStore();
const getCatesian3FromPX = (px) => {
    let cartesian;
    let ray = viewer.camera.getPickRay(px);
    if (!ray) return null;
    cartesian = viewer.scene.globe.pick(ray, viewer.scene);
    return cartesian;
}

const cartesianToLatLon = (Catesian3) => {
    let cartographic = Cesium.Ellipsoid.WGS84.cartesianToCartographic(Catesian3);
    let lon = Cesium.Math.toDegrees(cartographic.longitude).toFixed(3);
    let lat = Cesium.Math.toDegrees(cartographic.latitude).toFixed(3);
    let height = Cesium.Math.toDegrees(cartographic.height).toFixed(3);
    lon = Number(lon);
    lat = Number(lat);
    height = Number(height);
    return [lon, lat, height];
}

export function dragPoint(viewer, callBack) {
    let cartesian = null
    let handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction(function (evt) {
        cartesian = viewer.scene.pick(evt.position);
        // console.log("cartesian", cartesian);
        if (cartesian) {
            viewer.scene.screenSpaceCameraController.enableRotate = true;
            viewer.scene.screenSpaceCameraController.enableTranslate = true;
        }
        handler.setInputAction(function (evt) {
            if (cartesian && cartesian.id) {
                viewer._element.style.cursor = "pointer";
                cartesian.id.position = getCatesian3FromPX(evt.endPosition)
                // cartesian.id.label.show = true
            }
        }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

    handler.setInputAction(function (evt) {
        handler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE);
        viewer.scene.screenSpaceCameraController.enableRotate = true;
        viewer.scene.screenSpaceCameraController.enableTranslate = true;
        viewer._element.style.cursor = "";
        // callBack(cartesian, cartesianToLatLon(cartesian.id.position._value));
    }, Cesium.ScreenSpaceEventType.LEFT_UP);
    // }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
}


export function dragPolygon(viewer, polygonEntity, callBack) {
    let positions = polygonEntity.polygon.hierarchy.getValue().positions;
    let draggable = $store.$state.isPolygonDraggable;
    let vertexEntities = [];
    for (let i = 0; i < positions.length; i++) {
        // console.log("positions[i]",positions[i]);
        let vertexEntity = viewer.entities.add({
            position: positions[i],
            point: {
                pixelSize: 10,
                color: Cesium.Color.RED,
                // color: Cesium.Color.YELLOW,
                disableDepthTestDistance: Number.POSITIVE_INFINITY
            }
        });
        vertexEntities.push(vertexEntity);
    }
    // console.log("positions", positions)
    // console.log("vertexEntities", vertexEntities)

    let draggingVertexIndex = -1;

    viewer.screenSpaceEventHandler.setInputAction(function (click) {
        // viewer.scene.screenSpaceCameraController.enableRotate = false;
        // viewer.scene.screenSpaceCameraController.enableTranslate = false;
        let cartesian = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);

        if (cartesian) {
            for (let i = 0; i < vertexEntities.length; i++) {
                // var vertexPosition = vertexEntities[i].position.getValue();
                let vertexPosition = vertexEntities[i].position._value;

                if (Cesium.Cartesian3.distance(vertexPosition, cartesian) < 1) {
                    draggingVertexIndex = i;
                    break;
                }
            }
        }
    }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

    viewer.screenSpaceEventHandler.setInputAction(function (movement) {
        if (draggingVertexIndex !== -1 && draggable) {
            let cartesian = viewer.camera.pickEllipsoid(movement.endPosition, viewer.scene.globe.ellipsoid);
            if (cartesian) {
                viewer.scene.screenSpaceCameraController.enableRotate = false;
                viewer.scene.screenSpaceCameraController.enableTranslate = false;
                vertexEntities[draggingVertexIndex].position.setValue(cartesian);
                positions[draggingVertexIndex] = cartesian;
                polygonEntity.polygon.hierarchy = new Cesium.CallbackProperty(function () {
                    return new Cesium.PolygonHierarchy(positions);
                }, false)

            }
        }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    viewer.screenSpaceEventHandler.setInputAction(function () {
        draggingVertexIndex = -1;
        viewer.scene.screenSpaceCameraController.enableRotate = true;
        viewer.scene.screenSpaceCameraController.enableTranslate = true;
    }, Cesium.ScreenSpaceEventType.LEFT_UP);

    return {
        vertexEntities
    }
}


export function dragLabelBillboard(viewer, callBack) {
    let cartesian = null;
    let draggable = $store.$state.isEntityDraggable;
    let entities = $store.$state.isEntityDraggableList;
    let handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction(function (evt) {
        cartesian = viewer.scene.pick(evt.position);
        if (cartesian) {
            viewer.scene.screenSpaceCameraController.enableRotate = false;
            viewer.scene.screenSpaceCameraController.enableTranslate = false;
        }
        handler.setInputAction(function (evt) {
            // console.log("entities",entities,cartesian.id.id);
            if (cartesian && cartesian.id && draggable) {
                viewer._element.style.cursor = "pointer";
                if (entities.includes(cartesian.id.id)) {
                    cartesian.id.position = getCatesian3FromPX(evt.endPosition);
                }
                // cartesian.id.label.show = true
            }
        }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

    handler.setInputAction(function (evt) {
        handler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE);
        viewer.scene.screenSpaceCameraController.enableRotate = true;
        viewer.scene.screenSpaceCameraController.enableTranslate = true;
        viewer._element.style.cursor = "";

        callBack()
        // callBack(cartesian, cartesianToLatLon(cartesian.id.position._value));
    }, Cesium.ScreenSpaceEventType.LEFT_UP);
    // }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
}

