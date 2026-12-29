class MapSession {
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    MapSessionFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_mapsession_free(ptr, 0);
  }
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {number} width
   * @param {number} height
   * @param {number} dpr
   */
  attachCanvas2d(canvas, width, height, dpr) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_attachCanvas2d(retptr, this.__wbg_ptr, addHeapObject(canvas), width, height, dpr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {number} logical_w
   * @param {number} logical_h
   * @param {number} dpr
   * @returns {Promise<any>}
   */
  attachCanvas(canvas, logical_w, logical_h, dpr) {
    const ret = wasm.mapsession_attachCanvas(this.__wbg_ptr, addHeapObject(canvas), logical_w, logical_h, dpr);
    return takeObject(ret);
  }
  /**
   * @returns {string}
   */
  cameraJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_cameraJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  cameraLimitsJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_cameraLimitsJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  currentLodJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_currentLodJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  drainEventsJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_drainEventsJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @param {string} kind
   * @param {string} id
   * @returns {string}
   */
  featureScreenJson(kind, id) {
    let deferred3_0;
    let deferred3_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(kind, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      const ptr1 = passStringToWasm0(id, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len1 = WASM_VECTOR_LEN;
      wasm.mapsession_featureScreenJson(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred3_0 = r0;
      deferred3_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred3_0, deferred3_1, 1);
    }
  }
  /**
   * @param {string} points_json
   * @param {boolean} crossing
   * @returns {string}
   */
  featuresInPolygonJson(points_json, crossing) {
    let deferred2_0;
    let deferred2_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(points_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.mapsession_featuresInPolygonJson(retptr, this.__wbg_ptr, ptr0, len0, crossing);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred2_0 = r0;
      deferred2_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred2_0, deferred2_1, 1);
    }
  }
  /**
   * @param {number} x0
   * @param {number} y0
   * @param {number} x1
   * @param {number} y1
   * @param {boolean} crossing
   * @returns {string}
   */
  featuresInRectJson(x0, y0, x1, y1, crossing) {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_featuresInRectJson(retptr, this.__wbg_ptr, x0, y0, x1, y1, crossing);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  fitWorldCamera() {
    wasm.mapsession_fitWorldCamera(this.__wbg_ptr);
  }
  /**
   * @param {string} camera_json
   * @returns {boolean}
   */
  frameCamera(camera_json) {
    const ptr0 = passStringToWasm0(camera_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.mapsession_frameCamera(this.__wbg_ptr, ptr0, len0);
    return ret !== 0;
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   */
  hasTile(z, x, y) {
    const ret = wasm.mapsession_hasTile(this.__wbg_ptr, z, x, y);
    return ret !== 0;
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @returns {boolean}
   */
  hasVectorTile(z, x, y) {
    const ret = wasm.mapsession_hasVectorTile(this.__wbg_ptr, z, x, y);
    return ret !== 0;
  }
  /**
   * @param {number} sx
   * @param {number} sy
   * @returns {string}
   */
  hitTestFeatureJson(sx, sy) {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_hitTestFeatureJson(retptr, this.__wbg_ptr, sx, sy);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  layerStrokeScaleJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_layerStrokeScaleJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  layerVisibilityJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_layerVisibilityJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @param {string} lod_id
   * @param {string} render_mode
   * @returns {string}
   */
  layerWeightSliderIdsJson(lod_id, render_mode) {
    let deferred3_0;
    let deferred3_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(lod_id, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      const ptr1 = passStringToWasm0(render_mode, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len1 = WASM_VECTOR_LEN;
      wasm.mapsession_layerWeightSliderIdsJson(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred3_0 = r0;
      deferred3_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred3_0, deferred3_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  lodScaleJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_lodScaleJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @param {number} sx
   * @param {number} sy
   * @returns {string}
   */
  lonLatAtScreenJson(sx, sy) {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_lonLatAtScreenJson(retptr, this.__wbg_ptr, sx, sy);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  constructor() {
    const ret = wasm.mapsession_new();
    this.__wbg_ptr = ret;
    MapSessionFinalization.register(this, this.__wbg_ptr, this);
    return this;
  }
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} button
   */
  pointerDownScreen(sx, sy, button) {
    wasm.mapsession_pointerDownScreen(this.__wbg_ptr, sx, sy, button);
  }
  /**
   * @param {number} sx
   * @param {number} sy
   */
  pointerMoveScreen(sx, sy) {
    wasm.mapsession_pointerMoveScreen(this.__wbg_ptr, sx, sy);
  }
  /**
   * @param {number} sx
   * @param {number} sy
   */
  pointerUpScreen(sx, sy) {
    wasm.mapsession_pointerUpScreen(this.__wbg_ptr, sx, sy);
  }
  /**
   * @returns {string}
   */
  prefetchTilesJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_prefetchTilesJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  prefetchVectorTilesJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_prefetchVectorTilesJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  reclampCamera() {
    wasm.mapsession_reclampCamera(this.__wbg_ptr);
  }
  renderFrame() {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_renderFrame(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @returns {boolean}
   */
  rendererReady() {
    const ret = wasm.mapsession_rendererReady(this.__wbg_ptr);
    return ret !== 0;
  }
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} zoom
   */
  setCamera(x, y, zoom) {
    wasm.mapsession_setCamera(this.__wbg_ptr, x, y, zoom);
  }
  /**
   * @param {string} json
   */
  setLayerStrokeScaleJson(json) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.mapsession_setLayerStrokeScaleJson(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {string} json
   */
  setLayerVisibilityJson(json) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.mapsession_setLayerVisibilityJson(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {string} mode
   */
  setLodMode(mode) {
    const ptr0 = passStringToWasm0(mode, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    wasm.mapsession_setLodMode(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {string} json
   */
  setMapThemeJson(json) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.mapsession_setMapThemeJson(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {string} mode
   */
  setRenderMode(mode) {
    const ptr0 = passStringToWasm0(mode, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    wasm.mapsession_setRenderMode(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {number} width
   * @param {number} height
   * @param {number} dpr
   */
  setSize(width, height, dpr) {
    wasm.mapsession_setSize(this.__wbg_ptr, width, height, dpr);
  }
  /**
   * @param {string} style
   */
  setVectorStyle(style) {
    const ptr0 = passStringToWasm0(style, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    wasm.mapsession_setVectorStyle(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * 🕹️ Replaces the deleted `setSelectionJson`/`setHoverJson` — `granularity` is the domain's active
   * granularity (an overlay layer granularity the policy declares), `selectedIdsJson`/`hoveredId` the caller's resolved
   * `DomainSelection.ids`/`DomainHover.ids.first()`, read from `InteractionState` at render time.
   * @param {string} granularity
   * @param {string} selected_ids_json
   * @param {string | null} [hovered_id]
   */
  syncInteraction(granularity, selected_ids_json, hovered_id) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(granularity, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      const ptr1 = passStringToWasm0(selected_ids_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len1 = WASM_VECTOR_LEN;
      var ptr2 = isLikeNone(hovered_id) ? 0 : passStringToWasm0(hovered_id, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      var len2 = WASM_VECTOR_LEN;
      wasm.mapsession_syncInteraction(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {string} json
   */
  syncMapJson(json) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.mapsession_syncMapJson(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @param {Uint8Array} bytes
   */
  uploadTile(z, x, y, bytes) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_export);
      const len0 = WASM_VECTOR_LEN;
      wasm.mapsession_uploadTile(retptr, this.__wbg_ptr, z, x, y, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @param {Uint8Array} bytes
   */
  uploadVectorTile(z, x, y, bytes) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_export);
      const len0 = WASM_VECTOR_LEN;
      wasm.mapsession_uploadVectorTile(retptr, this.__wbg_ptr, z, x, y, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @returns {string}
   */
  vectorStyleStr() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_vectorStyleStr(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {string}
   */
  visibleTilesJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_visibleTilesJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * 🔢️ Masked to 53 bits so the `u64` revision round-trips exactly through a JS `number`.
   * @returns {number}
   */
  visibleTilesRevision() {
    const ret = wasm.mapsession_visibleTilesRevision(this.__wbg_ptr);
    return ret;
  }
  /**
   * @returns {string}
   */
  visibleVectorTilesJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.mapsession_visibleVectorTilesJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {number}
   */
  visibleVectorTilesRevision() {
    const ret = wasm.mapsession_visibleVectorTilesRevision(this.__wbg_ptr);
    return ret;
  }
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} delta_y
   */
  wheelScreen(sx, sy, delta_y) {
    wasm.mapsession_wheelScreen(this.__wbg_ptr, sx, sy, delta_y);
  }
}
if (Symbol.dispose) MapSession.prototype[Symbol.dispose] = MapSession.prototype.free;
class RasterSession {
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    RasterSessionFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_rastersession_free(ptr, 0);
  }
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {number} logical_w
   * @param {number} logical_h
   * @param {number} dpr
   * @returns {Promise<any>}
   */
  attachCanvas(canvas, logical_w, logical_h, dpr) {
    const ret = wasm.rastersession_attachCanvas(this.__wbg_ptr, addHeapObject(canvas), logical_w, logical_h, dpr);
    return takeObject(ret);
  }
  /**
   * @returns {string}
   */
  cameraJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.rastersession_cameraJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  cancelRender() {
    wasm.rastersession_cancelRender(this.__wbg_ptr);
  }
  /**
   * @returns {boolean}
   */
  gpuReady() {
    const ret = wasm.rastersession_gpuReady(this.__wbg_ptr);
    return ret !== 0;
  }
  /**
   * @param {string} key
   * @returns {boolean}
   */
  holdsRasterImageKey(key) {
    const ptr0 = passStringToWasm0(key, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.rastersession_holdsRasterImageKey(this.__wbg_ptr, ptr0, len0);
    return ret !== 0;
  }
  /**
   * @param {string} query_json
   * @returns {string}
   */
  marqueeHitsJson(query_json) {
    let deferred3_0;
    let deferred3_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(query_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.rastersession_marqueeHitsJson(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
      var r3 = getDataViewMemory0().getInt32(retptr + 4 * 3, true);
      var ptr2 = r0;
      var len2 = r1;
      if (r3) {
        ptr2 = 0;
        len2 = 0;
        throw takeObject(r2);
      }
      deferred3_0 = ptr2;
      deferred3_1 = len2;
      return getStringFromWasm0(ptr2, len2);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred3_0, deferred3_1, 1);
    }
  }
  /**
   * @param {number} viewport_w
   * @param {number} viewport_h
   * @returns {string}
   */
  navigatorFitCameraJson(viewport_w, viewport_h) {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.rastersession_navigatorFitCameraJson(retptr, this.__wbg_ptr, viewport_w, viewport_h);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @param {string} content_camera_json
   * @param {string} content_viewport_json
   * @returns {string}
   */
  navigatorViewportOverlayJson(content_camera_json, content_viewport_json) {
    let deferred4_0;
    let deferred4_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(content_camera_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      const ptr1 = passStringToWasm0(content_viewport_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len1 = WASM_VECTOR_LEN;
      wasm.rastersession_navigatorViewportOverlayJson(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
      var r3 = getDataViewMemory0().getInt32(retptr + 4 * 3, true);
      var ptr3 = r0;
      var len3 = r1;
      if (r3) {
        ptr3 = 0;
        len3 = 0;
        throw takeObject(r2);
      }
      deferred4_0 = ptr3;
      deferred4_1 = len3;
      return getStringFromWasm0(ptr3, len3);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred4_0, deferred4_1, 1);
    }
  }
  constructor() {
    const ret = wasm.rastersession_new();
    this.__wbg_ptr = ret;
    RasterSessionFinalization.register(this, this.__wbg_ptr, this);
    return this;
  }
  /**
   * @param {number} sx
   * @param {number} sy
   * @returns {string}
   */
  pickTargetsAtScreenJson(sx, sy) {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.rastersession_pickTargetsAtScreenJson(retptr, this.__wbg_ptr, sx, sy);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  pointerCancelScreen() {
    wasm.rastersession_pointerCancelScreen(this.__wbg_ptr);
  }
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} button
   */
  pointerDownScreen(sx, sy, button) {
    wasm.rastersession_pointerDownScreen(this.__wbg_ptr, sx, sy, button);
  }
  /**
   * @param {number} sx
   * @param {number} sy
   */
  pointerMoveScreen(sx, sy) {
    wasm.rastersession_pointerMoveScreen(this.__wbg_ptr, sx, sy);
  }
  /**
   * @param {number} sx
   * @param {number} sy
   */
  pointerUpScreen(sx, sy) {
    wasm.rastersession_pointerUpScreen(this.__wbg_ptr, sx, sy);
  }
  /**
   * @param {string} key
   */
  releaseRasterImageKey(key) {
    const ptr0 = passStringToWasm0(key, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    wasm.rastersession_releaseRasterImageKey(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @returns {boolean}
   */
  renderFrame() {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.rastersession_renderFrame(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      var r2 = getDataViewMemory0().getInt32(retptr + 4 * 2, true);
      if (r2) {
        throw takeObject(r1);
      }
      return r0 !== 0;
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @returns {string}
   */
  renderProgressJson() {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.rastersession_renderProgressJson(retptr, this.__wbg_ptr);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @param {string} utility
   */
  setActiveUtility(utility) {
    const ptr0 = passStringToWasm0(utility, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    wasm.rastersession_setActiveUtility(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {number} opacity
   */
  setBrushOpacity(opacity) {
    wasm.rastersession_setBrushOpacity(this.__wbg_ptr, opacity);
  }
  /**
   * @param {number} size
   */
  setBrushSize(size) {
    wasm.rastersession_setBrushSize(this.__wbg_ptr, size);
  }
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} zoom
   */
  setCamera(x, y, zoom) {
    wasm.rastersession_setCamera(this.__wbg_ptr, x, y, zoom);
  }
  /**
   * @param {string} json
   */
  setCanvasThemeJson(json) {
    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    wasm.rastersession_setCanvasThemeJson(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {number} width
   * @param {number} height
   * @param {number} dpr
   */
  setSize(width, height, dpr) {
    wasm.rastersession_setSize(this.__wbg_ptr, width, height, dpr);
  }
  /**
   * @param {string} mode
   * @param {string | null} [layer_id]
   */
  setViewMode(mode, layer_id) {
    const ptr0 = passStringToWasm0(mode, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    var ptr1 = isLikeNone(layer_id) ? 0 : passStringToWasm0(layer_id, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    var len1 = WASM_VECTOR_LEN;
    wasm.rastersession_setViewMode(this.__wbg_ptr, ptr0, len0, ptr1, len1);
  }
  /**
   * @param {string} source
   * @param {string} key
   * @returns {boolean}
   */
  shareRasterImageKey(source, key) {
    const ptr0 = passStringToWasm0(source, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(key, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.rastersession_shareRasterImageKey(this.__wbg_ptr, ptr0, len0, ptr1, len1);
    return ret !== 0;
  }
  /**
   * @param {string} json
   */
  syncDocumentJson(json) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.rastersession_syncDocumentJson(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * 🕹️ Replaces the deleted `setHoveredIdSilent`/`setSelectionIdsJson` — `selectedIdsJson`/
   * `hoveredId` are the caller's resolved `DomainSelection.ids`/`DomainHover.ids.first()`, read from
   * the framework's `InteractionState` at render time.
   * @param {string} selected_ids_json
   * @param {string | null} [hovered_id]
   */
  syncInteraction(selected_ids_json, hovered_id) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(selected_ids_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      var ptr1 = isLikeNone(hovered_id) ? 0 : passStringToWasm0(hovered_id, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      var len1 = WASM_VECTOR_LEN;
      wasm.rastersession_syncInteraction(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {string} layer_id
   * @param {Uint8Array} bytes
   */
  uploadLayerImage(layer_id, bytes) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(layer_id, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      const ptr1 = passArray8ToWasm0(bytes, wasm.__wbindgen_export);
      const len1 = WASM_VECTOR_LEN;
      wasm.rastersession_uploadLayerImage(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {string} key
   * @param {Uint8Array} bytes
   */
  uploadRasterImageKey(key, bytes) {
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(key, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      const ptr1 = passArray8ToWasm0(bytes, wasm.__wbindgen_export);
      const len1 = WASM_VECTOR_LEN;
      wasm.rastersession_uploadRasterImageKey(retptr, this.__wbg_ptr, ptr0, len0, ptr1, len1);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      if (r1) {
        throw takeObject(r0);
      }
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
    }
  }
  /**
   * @param {number} sx
   * @param {number} sy
   * @param {number} delta_y
   */
  wheelScreen(sx, sy, delta_y) {
    wasm.rastersession_wheelScreen(this.__wbg_ptr, sx, sy, delta_y);
  }
}
if (Symbol.dispose) RasterSession.prototype[Symbol.dispose] = RasterSession.prototype.free;
class TerrainSession {
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    TerrainSessionFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_terrainsession_free(ptr, 0);
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   */
  evict_terrain_tile(z, x, y) {
    wasm.terrainsession_evict_terrain_tile(this.__wbg_ptr, z, x, y);
  }
  constructor() {
    const ret = wasm.terrainsession_new();
    this.__wbg_ptr = ret;
    TerrainSessionFinalization.register(this, this.__wbg_ptr, this);
    return this;
  }
  /**
   * @param {string} ray_json
   * @returns {string}
   */
  pickElevationGridJson(ray_json) {
    let deferred2_0;
    let deferred2_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(ray_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.terrainsession_pickElevationGridJson(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred2_0 = r0;
      deferred2_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred2_0, deferred2_1, 1);
    }
  }
  /**
   * @param {string} json
   * @returns {boolean}
   */
  set_elevation_grid_json(json) {
    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.terrainsession_set_elevation_grid_json(this.__wbg_ptr, ptr0, len0);
    return ret !== 0;
  }
  /**
   * @param {number} exaggeration
   */
  set_exaggeration(exaggeration) {
    wasm.terrainsession_set_exaggeration(this.__wbg_ptr, exaggeration);
  }
  /**
   * @param {number} lon
   * @param {number} lat
   */
  set_project_origin(lon, lat) {
    wasm.terrainsession_set_project_origin(this.__wbg_ptr, lon, lat);
  }
  /**
   * @param {number} azimuth_degrees
   * @param {number} altitude_degrees
   */
  set_sun(azimuth_degrees, altitude_degrees) {
    wasm.terrainsession_set_sun(this.__wbg_ptr, azimuth_degrees, altitude_degrees);
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @returns {number | undefined}
   */
  terrain_origin_elevation(z, x, y) {
    const ret = wasm.terrainsession_terrain_origin_elevation(this.__wbg_ptr, z, x, y);
    return ret === Number.MAX_SAFE_INTEGER ? void 0 : ret;
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @param {string} overlays_json
   * @returns {string}
   */
  terrain_overlay_tile_json(z, x, y, overlays_json) {
    let deferred2_0;
    let deferred2_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(overlays_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.terrainsession_terrain_overlay_tile_json(retptr, this.__wbg_ptr, z, x, y, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred2_0 = r0;
      deferred2_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred2_0, deferred2_1, 1);
    }
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @returns {string}
   */
  terrain_tile_mesh_json(z, x, y) {
    let deferred1_0;
    let deferred1_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      wasm.terrainsession_terrain_tile_mesh_json(retptr, this.__wbg_ptr, z, x, y);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred1_0 = r0;
      deferred1_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @param {number} z
   * @param {number} x
   * @param {number} y
   * @param {Uint8Array} bytes
   * @returns {boolean}
   */
  upload_elevation_tile(z, x, y, bytes) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_export);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.terrainsession_upload_elevation_tile(this.__wbg_ptr, z, x, y, ptr0, len0);
    return ret !== 0;
  }
  /**
   * @param {string} camera_json
   * @returns {string}
   */
  visible_terrain_tiles_json(camera_json) {
    let deferred2_0;
    let deferred2_1;
    try {
      const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
      const ptr0 = passStringToWasm0(camera_json, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len0 = WASM_VECTOR_LEN;
      wasm.terrainsession_visible_terrain_tiles_json(retptr, this.__wbg_ptr, ptr0, len0);
      var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
      var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
      deferred2_0 = r0;
      deferred2_1 = r1;
      return getStringFromWasm0(r0, r1);
    } finally {
      wasm.__wbindgen_add_to_stack_pointer(16);
      wasm.__wbindgen_export5(deferred2_0, deferred2_1, 1);
    }
  }
}
if (Symbol.dispose) TerrainSession.prototype[Symbol.dispose] = TerrainSession.prototype.free;
function initialize_browser_clock() {
  wasm.initialize_browser_clock();
}
function semioSetEmojiOutlineFace(face) {
  const ptr0 = passArray8ToWasm0(face, wasm.__wbindgen_export);
  const len0 = WASM_VECTOR_LEN;
  const ret = wasm.semioSetEmojiOutlineFace(ptr0, len0);
  return ret !== 0;
}
function semioSetRuntimeAssets(math, serif, serif_italic, mono, emoji, label_font, icon_pack) {
  try {
    const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
    const ptr0 = passArray8ToWasm0(math, wasm.__wbindgen_export);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArray8ToWasm0(serif, wasm.__wbindgen_export);
    const len1 = WASM_VECTOR_LEN;
    const ptr2 = passArray8ToWasm0(serif_italic, wasm.__wbindgen_export);
    const len2 = WASM_VECTOR_LEN;
    const ptr3 = passArray8ToWasm0(mono, wasm.__wbindgen_export);
    const len3 = WASM_VECTOR_LEN;
    const ptr4 = passArray8ToWasm0(emoji, wasm.__wbindgen_export);
    const len4 = WASM_VECTOR_LEN;
    const ptr5 = passArray8ToWasm0(label_font, wasm.__wbindgen_export);
    const len5 = WASM_VECTOR_LEN;
    const ptr6 = passArray8ToWasm0(icon_pack, wasm.__wbindgen_export);
    const len6 = WASM_VECTOR_LEN;
    wasm.semioSetRuntimeAssets(retptr, ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4, ptr5, len5, ptr6, len6);
    var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
    var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
    if (r1) {
      throw takeObject(r0);
    }
  } finally {
    wasm.__wbindgen_add_to_stack_pointer(16);
  }
}
function __wbg_get_imports() {
  const import0 = {
    __proto__: null,
    __wbg_Window_a07901001eb4269f: function(arg0) {
      const ret = getObject(arg0).Window;
      return addHeapObject(ret);
    },
    __wbg_WorkerGlobalScope_d1b9459d53a39f3d: function(arg0) {
      const ret = getObject(arg0).WorkerGlobalScope;
      return addHeapObject(ret);
    },
    __wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {
      const ret = debugString(getObject(arg1));
      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len1 = WASM_VECTOR_LEN;
      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {
      const ret = typeof getObject(arg0) === "function";
      return ret;
    },
    __wbg___wbindgen_is_null_e343b7d08827ba72: function(arg0) {
      const ret = getObject(arg0) === null;
      return ret;
    },
    __wbg___wbindgen_is_undefined_8865fb403f8fe9d8: function(arg0) {
      const ret = getObject(arg0) === void 0;
      return ret;
    },
    __wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {
      const obj = getObject(arg1);
      const ret = typeof obj === "number" ? obj : void 0;
      getDataViewMemory0().setFloat64(arg0 + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, !isLikeNone(ret), true);
    },
    __wbg___wbindgen_rethrow_cb2e88c6b2a16733: function(arg0) {
      throw takeObject(arg0);
    },
    __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
      const obj = getObject(arg1);
      const ret = typeof obj === "string" ? obj : void 0;
      var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      var len1 = WASM_VECTOR_LEN;
      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
      throw new Error(getStringFromWasm0(arg0, arg1));
    },
    __wbg__wbg_cb_unref_dcc1a90847f04c41: function(arg0) {
      getObject(arg0)._wbg_cb_unref();
    },
    __wbg_arc_03f7717b2e38682a: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4, arg5) {
        getObject(arg0).arc(arg1, arg2, arg3, arg4, arg5);
      }, arguments);
    },
    __wbg_beginComputePass_705eb14eefc2b94e: function(arg0, arg1) {
      const ret = getObject(arg0).beginComputePass(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_beginPath_8598d895c13f1c86: function(arg0) {
      getObject(arg0).beginPath();
    },
    __wbg_beginRenderPass_10e1d8bb36f2f74e: function() {
      return handleError(function(arg0, arg1) {
        const ret = getObject(arg0).beginRenderPass(getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_bezierCurveTo_4e6afc9957d235e6: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
      getObject(arg0).bezierCurveTo(arg1, arg2, arg3, arg4, arg5, arg6);
    },
    __wbg_call_187d372bd5fdd4aa: function() {
      return handleError(function(arg0, arg1, arg2) {
        const ret = getObject(arg0).call(getObject(arg1), getObject(arg2));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_call_6137034ef55c9d0f: function() {
      return handleError(function(arg0, arg1) {
        const ret = getObject(arg0).call(getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_clearBuffer_700f6bba0d974e6c: function(arg0, arg1, arg2) {
      getObject(arg0).clearBuffer(getObject(arg1), arg2);
    },
    __wbg_clearBuffer_b67061873f997b6a: function(arg0, arg1, arg2, arg3) {
      getObject(arg0).clearBuffer(getObject(arg1), arg2, arg3);
    },
    __wbg_clearRect_a5e36505218c247a: function(arg0, arg1, arg2, arg3, arg4) {
      getObject(arg0).clearRect(arg1, arg2, arg3, arg4);
    },
    __wbg_clip_cd9b9f26b452c3c3: function(arg0, arg1) {
      getObject(arg0).clip(__wbindgen_enum_CanvasWindingRule[arg1]);
    },
    __wbg_closePath_355eb6da179dd9c2: function(arg0) {
      getObject(arg0).closePath();
    },
    __wbg_configure_3d64c677c7d68a15: function() {
      return handleError(function(arg0, arg1) {
        getObject(arg0).configure(getObject(arg1));
      }, arguments);
    },
    __wbg_copyBufferToBuffer_8bb974c7f9c5f4dc: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4) {
        getObject(arg0).copyBufferToBuffer(getObject(arg1), arg2, getObject(arg3), arg4);
      }, arguments);
    },
    __wbg_copyBufferToBuffer_8fe240a0000c9e22: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4, arg5) {
        getObject(arg0).copyBufferToBuffer(getObject(arg1), arg2, getObject(arg3), arg4, arg5);
      }, arguments);
    },
    __wbg_copyTextureToTexture_1be188df1e535c0a: function() {
      return handleError(function(arg0, arg1, arg2, arg3) {
        getObject(arg0).copyTextureToTexture(getObject(arg1), getObject(arg2), getObject(arg3));
      }, arguments);
    },
    __wbg_createBindGroupLayout_9ea1a44942aaf13e: function() {
      return handleError(function(arg0, arg1) {
        const ret = getObject(arg0).createBindGroupLayout(getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_createBindGroup_2320df4db188406c: function(arg0, arg1) {
      const ret = getObject(arg0).createBindGroup(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_createBuffer_2f08c0205e04efca: function() {
      return handleError(function(arg0, arg1) {
        const ret = getObject(arg0).createBuffer(getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_createCommandEncoder_cd88faca35d9ed68: function(arg0, arg1) {
      const ret = getObject(arg0).createCommandEncoder(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_createComputePipeline_3e135ff73c8fc483: function(arg0, arg1) {
      const ret = getObject(arg0).createComputePipeline(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_createElement_74049073a11f9c31: function() {
      return handleError(function(arg0, arg1, arg2) {
        const ret = getObject(arg0).createElement(getStringFromWasm0(arg1, arg2));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_createPipelineLayout_7a186f2e9bf0d605: function(arg0, arg1) {
      const ret = getObject(arg0).createPipelineLayout(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_createRenderPipeline_f48187ba9f7701e8: function() {
      return handleError(function(arg0, arg1) {
        const ret = getObject(arg0).createRenderPipeline(getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_createSampler_248bd67c920af37d: function(arg0, arg1) {
      const ret = getObject(arg0).createSampler(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_createShaderModule_53701de4fb271c90: function(arg0, arg1) {
      const ret = getObject(arg0).createShaderModule(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_createTexture_9e76b80a2dc0d12e: function() {
      return handleError(function(arg0, arg1) {
        const ret = getObject(arg0).createTexture(getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_createView_cc96b5bdd3d5bf5e: function() {
      return handleError(function(arg0, arg1) {
        const ret = getObject(arg0).createView(getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_dispatchWorkgroupsIndirect_07e3b56efd02764b: function(arg0, arg1, arg2) {
      getObject(arg0).dispatchWorkgroupsIndirect(getObject(arg1), arg2);
    },
    __wbg_dispatchWorkgroups_0cf298d736b85a78: function(arg0, arg1, arg2, arg3) {
      getObject(arg0).dispatchWorkgroups(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0);
    },
    __wbg_document_9854e03c05fc8834: function(arg0) {
      const ret = getObject(arg0).document;
      return isLikeNone(ret) ? 0 : addHeapObject(ret);
    },
    __wbg_drawImage_93d4867540340235: function() {
      return handleError(function(arg0, arg1, arg2, arg3) {
        getObject(arg0).drawImage(getObject(arg1), arg2, arg3);
      }, arguments);
    },
    __wbg_draw_ad0811de56a2d768: function(arg0, arg1, arg2, arg3, arg4) {
      getObject(arg0).draw(arg1 >>> 0, arg2 >>> 0, arg3 >>> 0, arg4 >>> 0);
    },
    __wbg_end_414453a89205612c: function(arg0) {
      getObject(arg0).end();
    },
    __wbg_end_fb560a3ae8e3624e: function(arg0) {
      getObject(arg0).end();
    },
    __wbg_features_4ce861c12227aa47: function(arg0) {
      const ret = getObject(arg0).features;
      return addHeapObject(ret);
    },
    __wbg_fillRect_0ef59adb9acb7d06: function(arg0, arg1, arg2, arg3, arg4) {
      getObject(arg0).fillRect(arg1, arg2, arg3, arg4);
    },
    __wbg_fill_d8052451087d2a4c: function(arg0, arg1) {
      getObject(arg0).fill(__wbindgen_enum_CanvasWindingRule[arg1]);
    },
    __wbg_finish_087cb89c65c06eb1: function(arg0) {
      const ret = getObject(arg0).finish();
      return addHeapObject(ret);
    },
    __wbg_finish_cfaeede3baf55be1: function(arg0, arg1) {
      const ret = getObject(arg0).finish(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_getContext_635e36719cad2623: function() {
      return handleError(function(arg0, arg1, arg2) {
        const ret = getObject(arg0).getContext(getStringFromWasm0(arg1, arg2));
        return isLikeNone(ret) ? 0 : addHeapObject(ret);
      }, arguments);
    },
    __wbg_getContext_e567868594d2e0c6: function() {
      return handleError(function(arg0, arg1, arg2) {
        const ret = getObject(arg0).getContext(getStringFromWasm0(arg1, arg2));
        return isLikeNone(ret) ? 0 : addHeapObject(ret);
      }, arguments);
    },
    __wbg_getCurrentTexture_51975ae7185fd15f: function() {
      return handleError(function(arg0) {
        const ret = getObject(arg0).getCurrentTexture();
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_getPreferredCanvasFormat_1b8495aeb1d11ab1: function(arg0) {
      const ret = getObject(arg0).getPreferredCanvasFormat();
      return (__wbindgen_enum_GpuTextureFormat.indexOf(ret) + 1 || 96) - 1;
    },
    __wbg_get_31af05bd4842a84f: function() {
      return handleError(function(arg0, arg1) {
        const ret = Reflect.get(getObject(arg0), getObject(arg1));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_get_fd12a9100976c296: function(arg0, arg1) {
      const ret = getObject(arg0)[arg1 >>> 0];
      return isLikeNone(ret) ? 0 : addHeapObject(ret);
    },
    __wbg_globalAlpha_9ac73c8e4c5a15ad: function(arg0) {
      const ret = getObject(arg0).globalAlpha;
      return ret;
    },
    __wbg_gpu_a7c12045c25d009a: function(arg0) {
      const ret = getObject(arg0).gpu;
      return addHeapObject(ret);
    },
    __wbg_has_b5a46804dc5e62bd: function(arg0, arg1, arg2) {
      const ret = getObject(arg0).has(getStringFromWasm0(arg1, arg2));
      return ret;
    },
    __wbg_height_fc97e1a0c2e7331f: function(arg0) {
      const ret = getObject(arg0).height;
      return ret;
    },
    __wbg_instanceof_CanvasRenderingContext2d_769208c72dcbf5e6: function(arg0) {
      let result;
      try {
        result = getObject(arg0) instanceof CanvasRenderingContext2D;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_instanceof_GpuAdapter_fc7b89fc546de0bc: function(arg0) {
      let result;
      try {
        result = getObject(arg0) instanceof GPUAdapter;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_instanceof_GpuCanvasContext_1a39fd0621603553: function(arg0) {
      let result;
      try {
        result = getObject(arg0) instanceof GPUCanvasContext;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_instanceof_HtmlCanvasElement_0a30c11fbbf41841: function(arg0) {
      let result;
      try {
        result = getObject(arg0) instanceof HTMLCanvasElement;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_instanceof_Window_82d71df4eddf88bc: function(arg0) {
      let result;
      try {
        result = getObject(arg0) instanceof Window;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_label_47480289cc2bce71: function(arg0, arg1) {
      const ret = getObject(arg1).label;
      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_export, wasm.__wbindgen_export2);
      const len1 = WASM_VECTOR_LEN;
      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg_lineTo_63fac7d60279d95e: function(arg0, arg1, arg2) {
      getObject(arg0).lineTo(arg1, arg2);
    },
    __wbg_mapAsync_bb0029907dd91181: function(arg0, arg1, arg2, arg3) {
      const ret = getObject(arg0).mapAsync(arg1 >>> 0, arg2, arg3);
      return addHeapObject(ret);
    },
    __wbg_moveTo_037e3deefec91ae1: function(arg0, arg1, arg2) {
      getObject(arg0).moveTo(arg1, arg2);
    },
    __wbg_navigator_2156486643462a87: function(arg0) {
      const ret = getObject(arg0).navigator;
      return addHeapObject(ret);
    },
    __wbg_navigator_c9bce48d4b578c9c: function(arg0) {
      const ret = getObject(arg0).navigator;
      return addHeapObject(ret);
    },
    __wbg_new_617a8cdb8bb1130e: function() {
      const ret = new Object();
      return addHeapObject(ret);
    },
    __wbg_new_ee2291f50781bf1d: function() {
      const ret = new Array();
      return addHeapObject(ret);
    },
    __wbg_new_typed_b01cb72a8af741a3: function(arg0, arg1) {
      try {
        var state0 = { a: arg0, b: arg1 };
        var cb0 = (arg02, arg12) => {
          const a = state0.a;
          state0.a = 0;
          try {
            return __wasm_bindgen_func_elem_20314(a, state0.b, arg02, arg12);
          } finally {
            state0.a = a;
          }
        };
        const ret = new Promise(cb0);
        return addHeapObject(ret);
      } finally {
        state0.a = 0;
      }
    },
    __wbg_new_with_u8_clamped_array_and_sh_af3f0dee40638e18: function() {
      return handleError(function(arg0, arg1, arg2, arg3) {
        const ret = new ImageData(getClampedArrayU8FromWasm0(arg0, arg1), arg2 >>> 0, arg3 >>> 0);
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_now_aa4ccb83129e9e55: function() {
      const ret = Date.now();
      return ret;
    },
    __wbg_onSubmittedWorkDone_1460145eecea40ef: function(arg0) {
      const ret = getObject(arg0).onSubmittedWorkDone();
      return addHeapObject(ret);
    },
    __wbg_ownerDocument_32ced9dbf52cf8d2: function(arg0) {
      const ret = getObject(arg0).ownerDocument;
      return isLikeNone(ret) ? 0 : addHeapObject(ret);
    },
    __wbg_push_2baf45db356cf468: function(arg0, arg1) {
      const ret = getObject(arg0).push(getObject(arg1));
      return ret;
    },
    __wbg_putImageData_11570c06086c9e05: function() {
      return handleError(function(arg0, arg1, arg2, arg3) {
        getObject(arg0).putImageData(getObject(arg1), arg2, arg3);
      }, arguments);
    },
    __wbg_quadraticCurveTo_4f57843d21c4f90d: function(arg0, arg1, arg2, arg3, arg4) {
      getObject(arg0).quadraticCurveTo(arg1, arg2, arg3, arg4);
    },
    __wbg_querySelectorAll_6aebfe3df1fb2014: function() {
      return handleError(function(arg0, arg1, arg2) {
        const ret = getObject(arg0).querySelectorAll(getStringFromWasm0(arg1, arg2));
        return addHeapObject(ret);
      }, arguments);
    },
    __wbg_queueMicrotask_9833f9a49df95a49: function(arg0) {
      const ret = getObject(arg0).queueMicrotask;
      return addHeapObject(ret);
    },
    __wbg_queueMicrotask_a72f977e97f23c5f: function(arg0) {
      queueMicrotask(getObject(arg0));
    },
    __wbg_queue_65d985f3e6d786a6: function(arg0) {
      const ret = getObject(arg0).queue;
      return addHeapObject(ret);
    },
    __wbg_rect_c6f60004ffec8f09: function(arg0, arg1, arg2, arg3, arg4) {
      getObject(arg0).rect(arg1, arg2, arg3, arg4);
    },
    __wbg_requestAdapter_9ff5c9d1ff271165: function(arg0, arg1) {
      const ret = getObject(arg0).requestAdapter(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_requestDevice_c1c34f88a477e509: function(arg0, arg1) {
      const ret = getObject(arg0).requestDevice(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_resolve_0076e10020304ede: function(arg0) {
      const ret = Promise.resolve(getObject(arg0));
      return addHeapObject(ret);
    },
    __wbg_restore_c93ba7571816b182: function(arg0) {
      getObject(arg0).restore();
    },
    __wbg_save_f32554f1747071d1: function(arg0) {
      getObject(arg0).save();
    },
    __wbg_setAttribute_9e7d603908f63705: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4) {
        getObject(arg0).setAttribute(getStringFromWasm0(arg1, arg2), getStringFromWasm0(arg3, arg4));
      }, arguments);
    },
    __wbg_setBindGroup_4ba56e1e0d26f244: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
        getObject(arg0).setBindGroup(arg1 >>> 0, getObject(arg2), getArrayU32FromWasm0(arg3, arg4), arg5, arg6 >>> 0);
      }, arguments);
    },
    __wbg_setBindGroup_6124849cc8547086: function(arg0, arg1, arg2) {
      getObject(arg0).setBindGroup(arg1 >>> 0, getObject(arg2));
    },
    __wbg_setBindGroup_79afcff8b9db8be3: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
        getObject(arg0).setBindGroup(arg1 >>> 0, getObject(arg2), getArrayU32FromWasm0(arg3, arg4), arg5, arg6 >>> 0);
      }, arguments);
    },
    __wbg_setBindGroup_84eb639ac393a9f4: function(arg0, arg1, arg2) {
      getObject(arg0).setBindGroup(arg1 >>> 0, getObject(arg2));
    },
    __wbg_setLineDash_9fc0f9169c542b64: function() {
      return handleError(function(arg0, arg1) {
        getObject(arg0).setLineDash(getObject(arg1));
      }, arguments);
    },
    __wbg_setPipeline_95c76ab8da697fcf: function(arg0, arg1) {
      getObject(arg0).setPipeline(getObject(arg1));
    },
    __wbg_setPipeline_bab24dbce96903b9: function(arg0, arg1) {
      getObject(arg0).setPipeline(getObject(arg1));
    },
    __wbg_setTransform_fa787a8f0adc1ade: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
        getObject(arg0).setTransform(arg1, arg2, arg3, arg4, arg5, arg6);
      }, arguments);
    },
    __wbg_set_145a351398b48c65: function() {
      return handleError(function(arg0, arg1, arg2) {
        const ret = Reflect.set(getObject(arg0), getObject(arg1), getObject(arg2));
        return ret;
      }, arguments);
    },
    __wbg_set_a_5f6e488475272136: function(arg0, arg1) {
      getObject(arg0).a = arg1;
    },
    __wbg_set_access_091f317905cd76a5: function(arg0, arg1) {
      getObject(arg0).access = __wbindgen_enum_GpuStorageTextureAccess[arg1];
    },
    __wbg_set_address_mode_u_a37cf1035585c638: function(arg0, arg1) {
      getObject(arg0).addressModeU = __wbindgen_enum_GpuAddressMode[arg1];
    },
    __wbg_set_address_mode_v_8ac049e029caef76: function(arg0, arg1) {
      getObject(arg0).addressModeV = __wbindgen_enum_GpuAddressMode[arg1];
    },
    __wbg_set_address_mode_w_eb9260ee11729e92: function(arg0, arg1) {
      getObject(arg0).addressModeW = __wbindgen_enum_GpuAddressMode[arg1];
    },
    __wbg_set_alpha_aa2e606e9e647b21: function(arg0, arg1) {
      getObject(arg0).alpha = getObject(arg1);
    },
    __wbg_set_alpha_mode_92402195b3ae1ee7: function(arg0, arg1) {
      getObject(arg0).alphaMode = __wbindgen_enum_GpuCanvasAlphaMode[arg1];
    },
    __wbg_set_alpha_to_coverage_enabled_b4ce9c3f7f8b7ad7: function(arg0, arg1) {
      getObject(arg0).alphaToCoverageEnabled = arg1 !== 0;
    },
    __wbg_set_array_layer_count_daec613068108a9d: function(arg0, arg1) {
      getObject(arg0).arrayLayerCount = arg1 >>> 0;
    },
    __wbg_set_array_stride_c2c009eabc18b5f6: function(arg0, arg1) {
      getObject(arg0).arrayStride = arg1;
    },
    __wbg_set_aspect_77332ac136ee94eb: function(arg0, arg1) {
      getObject(arg0).aspect = __wbindgen_enum_GpuTextureAspect[arg1];
    },
    __wbg_set_aspect_a823a14d00d42d37: function(arg0, arg1) {
      getObject(arg0).aspect = __wbindgen_enum_GpuTextureAspect[arg1];
    },
    __wbg_set_attributes_05f9117fd32ca606: function(arg0, arg1) {
      getObject(arg0).attributes = getObject(arg1);
    },
    __wbg_set_b_688365d692bba214: function(arg0, arg1) {
      getObject(arg0).b = arg1;
    },
    __wbg_set_base_array_layer_cc6c68d233489c4b: function(arg0, arg1) {
      getObject(arg0).baseArrayLayer = arg1 >>> 0;
    },
    __wbg_set_base_mip_level_e07a3efe9006d5ea: function(arg0, arg1) {
      getObject(arg0).baseMipLevel = arg1 >>> 0;
    },
    __wbg_set_beginning_of_pass_write_index_27be5b0b35ec3de0: function(arg0, arg1) {
      getObject(arg0).beginningOfPassWriteIndex = arg1 >>> 0;
    },
    __wbg_set_beginning_of_pass_write_index_c12e7856ee670800: function(arg0, arg1) {
      getObject(arg0).beginningOfPassWriteIndex = arg1 >>> 0;
    },
    __wbg_set_bind_group_layouts_5325d038771af328: function(arg0, arg1) {
      getObject(arg0).bindGroupLayouts = getObject(arg1);
    },
    __wbg_set_binding_b6b0fe5c281b8c69: function(arg0, arg1) {
      getObject(arg0).binding = arg1 >>> 0;
    },
    __wbg_set_binding_f3c188a8cd21455b: function(arg0, arg1) {
      getObject(arg0).binding = arg1 >>> 0;
    },
    __wbg_set_blend_8d6e9c08b5702a09: function(arg0, arg1) {
      getObject(arg0).blend = getObject(arg1);
    },
    __wbg_set_buffer_55f096330c8912b4: function(arg0, arg1) {
      getObject(arg0).buffer = getObject(arg1);
    },
    __wbg_set_buffer_e89095a9f0cafad3: function(arg0, arg1) {
      getObject(arg0).buffer = getObject(arg1);
    },
    __wbg_set_buffers_85a7238f4ef28ab4: function(arg0, arg1) {
      getObject(arg0).buffers = getObject(arg1);
    },
    __wbg_set_bytes_per_row_91681ca78d744888: function(arg0, arg1) {
      getObject(arg0).bytesPerRow = arg1 >>> 0;
    },
    __wbg_set_clear_value_642701f928a5ccb3: function(arg0, arg1) {
      getObject(arg0).clearValue = getObject(arg1);
    },
    __wbg_set_code_56e2d45ec1ff6c2d: function(arg0, arg1, arg2) {
      getObject(arg0).code = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_color_attachments_abe67f6631926e28: function(arg0, arg1) {
      getObject(arg0).colorAttachments = getObject(arg1);
    },
    __wbg_set_color_bc393d7efc3c8594: function(arg0, arg1) {
      getObject(arg0).color = getObject(arg1);
    },
    __wbg_set_compare_1509dc1a5420943f: function(arg0, arg1) {
      getObject(arg0).compare = __wbindgen_enum_GpuCompareFunction[arg1];
    },
    __wbg_set_compare_42211fbf15e3b850: function(arg0, arg1) {
      getObject(arg0).compare = __wbindgen_enum_GpuCompareFunction[arg1];
    },
    __wbg_set_compute_5a859e405c9eb6c6: function(arg0, arg1) {
      getObject(arg0).compute = getObject(arg1);
    },
    __wbg_set_count_26a934d1cd07d080: function(arg0, arg1) {
      getObject(arg0).count = arg1 >>> 0;
    },
    __wbg_set_cull_mode_9d466c1ab414cac8: function(arg0, arg1) {
      getObject(arg0).cullMode = __wbindgen_enum_GpuCullMode[arg1];
    },
    __wbg_set_depth_bias_428c9340b0fd937b: function(arg0, arg1) {
      getObject(arg0).depthBias = arg1;
    },
    __wbg_set_depth_bias_clamp_f009599ca67fa30c: function(arg0, arg1) {
      getObject(arg0).depthBiasClamp = arg1;
    },
    __wbg_set_depth_bias_slope_scale_7125880b4cb7a951: function(arg0, arg1) {
      getObject(arg0).depthBiasSlopeScale = arg1;
    },
    __wbg_set_depth_clear_value_442bf492734f63b6: function(arg0, arg1) {
      getObject(arg0).depthClearValue = arg1;
    },
    __wbg_set_depth_compare_30e9ea552da12fe2: function(arg0, arg1) {
      getObject(arg0).depthCompare = __wbindgen_enum_GpuCompareFunction[arg1];
    },
    __wbg_set_depth_fail_op_5e42dc3e4c382951: function(arg0, arg1) {
      getObject(arg0).depthFailOp = __wbindgen_enum_GpuStencilOperation[arg1];
    },
    __wbg_set_depth_load_op_34d430b74bb36d91: function(arg0, arg1) {
      getObject(arg0).depthLoadOp = __wbindgen_enum_GpuLoadOp[arg1];
    },
    __wbg_set_depth_or_array_layers_4bbbeadacb393f02: function(arg0, arg1) {
      getObject(arg0).depthOrArrayLayers = arg1 >>> 0;
    },
    __wbg_set_depth_read_only_138a11b10c731094: function(arg0, arg1) {
      getObject(arg0).depthReadOnly = arg1 !== 0;
    },
    __wbg_set_depth_stencil_1bd50dbc450c8650: function(arg0, arg1) {
      getObject(arg0).depthStencil = getObject(arg1);
    },
    __wbg_set_depth_stencil_attachment_1ee0d93bc3273369: function(arg0, arg1) {
      getObject(arg0).depthStencilAttachment = getObject(arg1);
    },
    __wbg_set_depth_store_op_0ea0a215313dbda7: function(arg0, arg1) {
      getObject(arg0).depthStoreOp = __wbindgen_enum_GpuStoreOp[arg1];
    },
    __wbg_set_depth_write_enabled_64c2e7f6fa4b6b7b: function(arg0, arg1) {
      getObject(arg0).depthWriteEnabled = arg1 !== 0;
    },
    __wbg_set_device_0d774b66e7288f72: function(arg0, arg1) {
      getObject(arg0).device = getObject(arg1);
    },
    __wbg_set_dimension_174ad7e2fb67fb4e: function(arg0, arg1) {
      getObject(arg0).dimension = __wbindgen_enum_GpuTextureViewDimension[arg1];
    },
    __wbg_set_dimension_36e13ccecae5af4b: function(arg0, arg1) {
      getObject(arg0).dimension = __wbindgen_enum_GpuTextureDimension[arg1];
    },
    __wbg_set_dst_factor_1ed75271a89a711e: function(arg0, arg1) {
      getObject(arg0).dstFactor = __wbindgen_enum_GpuBlendFactor[arg1];
    },
    __wbg_set_end_of_pass_write_index_e8f52fc08bc0603e: function(arg0, arg1) {
      getObject(arg0).endOfPassWriteIndex = arg1 >>> 0;
    },
    __wbg_set_end_of_pass_write_index_f4ab90c5743df805: function(arg0, arg1) {
      getObject(arg0).endOfPassWriteIndex = arg1 >>> 0;
    },
    __wbg_set_entries_3017e6132f938c6e: function(arg0, arg1) {
      getObject(arg0).entries = getObject(arg1);
    },
    __wbg_set_entries_fc76ca4d7da6a709: function(arg0, arg1) {
      getObject(arg0).entries = getObject(arg1);
    },
    __wbg_set_entry_point_4443daff87d82ef1: function(arg0, arg1, arg2) {
      getObject(arg0).entryPoint = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_entry_point_6fec5723cc790927: function(arg0, arg1, arg2) {
      getObject(arg0).entryPoint = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_entry_point_8db3b6d103e3b865: function(arg0, arg1, arg2) {
      getObject(arg0).entryPoint = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_external_texture_825fe2bc7a0c0603: function(arg0, arg1) {
      getObject(arg0).externalTexture = getObject(arg1);
    },
    __wbg_set_fail_op_77ab26c98f847b65: function(arg0, arg1) {
      getObject(arg0).failOp = __wbindgen_enum_GpuStencilOperation[arg1];
    },
    __wbg_set_fillStyle_a2961b4d44e572af: function(arg0, arg1, arg2) {
      getObject(arg0).fillStyle = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_format_1786adb7bc74c7c9: function(arg0, arg1) {
      getObject(arg0).format = __wbindgen_enum_GpuTextureFormat[arg1];
    },
    __wbg_set_format_6606f5c1fba6f459: function(arg0, arg1) {
      getObject(arg0).format = __wbindgen_enum_GpuVertexFormat[arg1];
    },
    __wbg_set_format_90860b0321868db4: function(arg0, arg1) {
      getObject(arg0).format = __wbindgen_enum_GpuTextureFormat[arg1];
    },
    __wbg_set_format_abf7a1bc5425c56a: function(arg0, arg1) {
      getObject(arg0).format = __wbindgen_enum_GpuTextureFormat[arg1];
    },
    __wbg_set_format_d347899cd860709c: function(arg0, arg1) {
      getObject(arg0).format = __wbindgen_enum_GpuTextureFormat[arg1];
    },
    __wbg_set_format_e9d4b1475bb3bd3b: function(arg0, arg1) {
      getObject(arg0).format = __wbindgen_enum_GpuTextureFormat[arg1];
    },
    __wbg_set_format_f9341112e43ea182: function(arg0, arg1) {
      getObject(arg0).format = __wbindgen_enum_GpuTextureFormat[arg1];
    },
    __wbg_set_fragment_1a595620425637e1: function(arg0, arg1) {
      getObject(arg0).fragment = getObject(arg1);
    },
    __wbg_set_front_face_50cdf4eb61504a46: function(arg0, arg1) {
      getObject(arg0).frontFace = __wbindgen_enum_GpuFrontFace[arg1];
    },
    __wbg_set_g_d4d1d77cf8fdd362: function(arg0, arg1) {
      getObject(arg0).g = arg1;
    },
    __wbg_set_globalAlpha_ae4b85201dda64c5: function(arg0, arg1) {
      getObject(arg0).globalAlpha = arg1;
    },
    __wbg_set_globalCompositeOperation_8d071d7528280f24: function() {
      return handleError(function(arg0, arg1, arg2) {
        getObject(arg0).globalCompositeOperation = getStringFromWasm0(arg1, arg2);
      }, arguments);
    },
    __wbg_set_has_dynamic_offset_7d30014fdbfe90c5: function(arg0, arg1) {
      getObject(arg0).hasDynamicOffset = arg1 !== 0;
    },
    __wbg_set_height_c9789c1c77eaedff: function(arg0, arg1) {
      getObject(arg0).height = arg1 >>> 0;
    },
    __wbg_set_height_e8b5483b8c117d5e: function(arg0, arg1) {
      getObject(arg0).height = arg1 >>> 0;
    },
    __wbg_set_height_fde391767df1ce27: function(arg0, arg1) {
      getObject(arg0).height = arg1 >>> 0;
    },
    __wbg_set_label_03d2396d4655a3e1: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_0c1bd0e976cf0a9a: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_1175a3329a06e52b: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_2d2227f4d5991e50: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_2f592bd1be3db6b3: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_4a1dd4244f80abc9: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_8b0da33fd11b2572: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_8fd860a36d2c7b74: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_bae57fb9f24fde5c: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_be45aed56e4b9fee: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_c47c451211e2f6d2: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_cd567b7b35838e4c: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_d1c24b5a7a3ac31d: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_dcd98efbb9370da8: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_label_f92ae11c77d74198: function(arg0, arg1, arg2) {
      getObject(arg0).label = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_layout_19e558a0fa724e95: function(arg0, arg1) {
      getObject(arg0).layout = getObject(arg1);
    },
    __wbg_set_layout_7c5ba5bdcde8a0f0: function(arg0, arg1) {
      getObject(arg0).layout = getObject(arg1);
    },
    __wbg_set_layout_eeef59714f5bf48b: function(arg0, arg1) {
      getObject(arg0).layout = getObject(arg1);
    },
    __wbg_set_lineCap_c9b7bdd3b7f5ce74: function(arg0, arg1, arg2) {
      getObject(arg0).lineCap = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_lineDashOffset_18a92ebe34cd9fa3: function(arg0, arg1) {
      getObject(arg0).lineDashOffset = arg1;
    },
    __wbg_set_lineJoin_c1780f2096e6f970: function(arg0, arg1, arg2) {
      getObject(arg0).lineJoin = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_lineWidth_cc15473552c60c9c: function(arg0, arg1) {
      getObject(arg0).lineWidth = arg1;
    },
    __wbg_set_load_op_56844f51434037bf: function(arg0, arg1) {
      getObject(arg0).loadOp = __wbindgen_enum_GpuLoadOp[arg1];
    },
    __wbg_set_lod_max_clamp_3f157633f32c9f94: function(arg0, arg1) {
      getObject(arg0).lodMaxClamp = arg1;
    },
    __wbg_set_lod_min_clamp_7e246c739fb1a854: function(arg0, arg1) {
      getObject(arg0).lodMinClamp = arg1;
    },
    __wbg_set_mag_filter_69d846b974d4bcc0: function(arg0, arg1) {
      getObject(arg0).magFilter = __wbindgen_enum_GpuFilterMode[arg1];
    },
    __wbg_set_mapped_at_creation_48de4735fab51e78: function(arg0, arg1) {
      getObject(arg0).mappedAtCreation = arg1 !== 0;
    },
    __wbg_set_mask_0c49a66362fc0079: function(arg0, arg1) {
      getObject(arg0).mask = arg1 >>> 0;
    },
    __wbg_set_max_anisotropy_3ef0d5bca2336cc7: function(arg0, arg1) {
      getObject(arg0).maxAnisotropy = arg1;
    },
    __wbg_set_min_binding_size_689661b9ed25e083: function(arg0, arg1) {
      getObject(arg0).minBindingSize = arg1;
    },
    __wbg_set_min_filter_fbf2d8d9f503dcd7: function(arg0, arg1) {
      getObject(arg0).minFilter = __wbindgen_enum_GpuFilterMode[arg1];
    },
    __wbg_set_mip_level_246db61be15bdd69: function(arg0, arg1) {
      getObject(arg0).mipLevel = arg1 >>> 0;
    },
    __wbg_set_mip_level_count_72f8bc1f80f7539b: function(arg0, arg1) {
      getObject(arg0).mipLevelCount = arg1 >>> 0;
    },
    __wbg_set_mip_level_count_b19a0d9192e62d5d: function(arg0, arg1) {
      getObject(arg0).mipLevelCount = arg1 >>> 0;
    },
    __wbg_set_mipmap_filter_17fd50a3898fd5ff: function(arg0, arg1) {
      getObject(arg0).mipmapFilter = __wbindgen_enum_GpuMipmapFilterMode[arg1];
    },
    __wbg_set_module_08ad08e736d8edbf: function(arg0, arg1) {
      getObject(arg0).module = getObject(arg1);
    },
    __wbg_set_module_14e471fdd94c582d: function(arg0, arg1) {
      getObject(arg0).module = getObject(arg1);
    },
    __wbg_set_module_9b938909233aed50: function(arg0, arg1) {
      getObject(arg0).module = getObject(arg1);
    },
    __wbg_set_multisample_85f073947b782d07: function(arg0, arg1) {
      getObject(arg0).multisample = getObject(arg1);
    },
    __wbg_set_multisampled_40505c1381e1c32c: function(arg0, arg1) {
      getObject(arg0).multisampled = arg1 !== 0;
    },
    __wbg_set_offset_73156b0e0b41d79a: function(arg0, arg1) {
      getObject(arg0).offset = arg1;
    },
    __wbg_set_offset_8d9d9afffa18b591: function(arg0, arg1) {
      getObject(arg0).offset = arg1;
    },
    __wbg_set_offset_a097a8050a3a9a33: function(arg0, arg1) {
      getObject(arg0).offset = arg1;
    },
    __wbg_set_operation_b5862f5a1a143b30: function(arg0, arg1) {
      getObject(arg0).operation = __wbindgen_enum_GpuBlendOperation[arg1];
    },
    __wbg_set_origin_9b3b0fbe0a5dc469: function(arg0, arg1) {
      getObject(arg0).origin = getObject(arg1);
    },
    __wbg_set_pass_op_e9470d1262fb8a8b: function(arg0, arg1) {
      getObject(arg0).passOp = __wbindgen_enum_GpuStencilOperation[arg1];
    },
    __wbg_set_power_preference_c0d3fa7ce46b1a2e: function(arg0, arg1) {
      getObject(arg0).powerPreference = __wbindgen_enum_GpuPowerPreference[arg1];
    },
    __wbg_set_primitive_369241acd17871f1: function(arg0, arg1) {
      getObject(arg0).primitive = getObject(arg1);
    },
    __wbg_set_query_set_18679a8580267d5a: function(arg0, arg1) {
      getObject(arg0).querySet = getObject(arg1);
    },
    __wbg_set_query_set_f1314b06c84c4b00: function(arg0, arg1) {
      getObject(arg0).querySet = getObject(arg1);
    },
    __wbg_set_r_527e5a41c4b1a846: function(arg0, arg1) {
      getObject(arg0).r = arg1;
    },
    __wbg_set_required_features_54918de8185c5fab: function(arg0, arg1) {
      getObject(arg0).requiredFeatures = getObject(arg1);
    },
    __wbg_set_required_limits_3b031f66f838f4e3: function(arg0, arg1) {
      getObject(arg0).requiredLimits = getObject(arg1);
    },
    __wbg_set_resolve_target_fe76b3f99cf72078: function(arg0, arg1) {
      getObject(arg0).resolveTarget = getObject(arg1);
    },
    __wbg_set_resource_fe385d2e3dadaf63: function(arg0, arg1) {
      getObject(arg0).resource = getObject(arg1);
    },
    __wbg_set_rows_per_image_d198b7e73a38978b: function(arg0, arg1) {
      getObject(arg0).rowsPerImage = arg1 >>> 0;
    },
    __wbg_set_sample_count_865e1d19b84e27e6: function(arg0, arg1) {
      getObject(arg0).sampleCount = arg1 >>> 0;
    },
    __wbg_set_sample_type_7088b1efddce6a69: function(arg0, arg1) {
      getObject(arg0).sampleType = __wbindgen_enum_GpuTextureSampleType[arg1];
    },
    __wbg_set_sampler_8c5d7fb1b02058c6: function(arg0, arg1) {
      getObject(arg0).sampler = getObject(arg1);
    },
    __wbg_set_shader_location_0ff30a733291a396: function(arg0, arg1) {
      getObject(arg0).shaderLocation = arg1 >>> 0;
    },
    __wbg_set_size_1e6281b07cd39177: function(arg0, arg1) {
      getObject(arg0).size = arg1;
    },
    __wbg_set_size_41cd9255ca1e4242: function(arg0, arg1) {
      getObject(arg0).size = arg1;
    },
    __wbg_set_size_a61ff22205255d61: function(arg0, arg1) {
      getObject(arg0).size = getObject(arg1);
    },
    __wbg_set_src_factor_1c4f755f8676df1b: function(arg0, arg1) {
      getObject(arg0).srcFactor = __wbindgen_enum_GpuBlendFactor[arg1];
    },
    __wbg_set_stencil_back_6ef4683123b19b25: function(arg0, arg1) {
      getObject(arg0).stencilBack = getObject(arg1);
    },
    __wbg_set_stencil_clear_value_10b58f674d0177c2: function(arg0, arg1) {
      getObject(arg0).stencilClearValue = arg1 >>> 0;
    },
    __wbg_set_stencil_front_aeb8580a97e5424b: function(arg0, arg1) {
      getObject(arg0).stencilFront = getObject(arg1);
    },
    __wbg_set_stencil_load_op_f20a90a66acd3d8c: function(arg0, arg1) {
      getObject(arg0).stencilLoadOp = __wbindgen_enum_GpuLoadOp[arg1];
    },
    __wbg_set_stencil_read_mask_2954f260d47349ea: function(arg0, arg1) {
      getObject(arg0).stencilReadMask = arg1 >>> 0;
    },
    __wbg_set_stencil_read_only_fb489d191b6d969b: function(arg0, arg1) {
      getObject(arg0).stencilReadOnly = arg1 !== 0;
    },
    __wbg_set_stencil_store_op_477c4cf6422dfa3f: function(arg0, arg1) {
      getObject(arg0).stencilStoreOp = __wbindgen_enum_GpuStoreOp[arg1];
    },
    __wbg_set_stencil_write_mask_3f8e9b3781814a95: function(arg0, arg1) {
      getObject(arg0).stencilWriteMask = arg1 >>> 0;
    },
    __wbg_set_step_mode_a35aef328761c452: function(arg0, arg1) {
      getObject(arg0).stepMode = __wbindgen_enum_GpuVertexStepMode[arg1];
    },
    __wbg_set_storage_texture_ab9eed9786337ef0: function(arg0, arg1) {
      getObject(arg0).storageTexture = getObject(arg1);
    },
    __wbg_set_store_op_caeede4654b3d847: function(arg0, arg1) {
      getObject(arg0).storeOp = __wbindgen_enum_GpuStoreOp[arg1];
    },
    __wbg_set_strip_index_format_0cd0510e166c4ec4: function(arg0, arg1) {
      getObject(arg0).stripIndexFormat = __wbindgen_enum_GpuIndexFormat[arg1];
    },
    __wbg_set_strokeStyle_d51608fa918b53d4: function(arg0, arg1, arg2) {
      getObject(arg0).strokeStyle = getStringFromWasm0(arg1, arg2);
    },
    __wbg_set_targets_6b0b3bdd87f35668: function(arg0, arg1) {
      getObject(arg0).targets = getObject(arg1);
    },
    __wbg_set_texture_16d2be474ce6ad0c: function(arg0, arg1) {
      getObject(arg0).texture = getObject(arg1);
    },
    __wbg_set_texture_e25a73da75cf5808: function(arg0, arg1) {
      getObject(arg0).texture = getObject(arg1);
    },
    __wbg_set_timestamp_writes_26336a2ad72cdcaf: function(arg0, arg1) {
      getObject(arg0).timestampWrites = getObject(arg1);
    },
    __wbg_set_timestamp_writes_c552d52fbb417005: function(arg0, arg1) {
      getObject(arg0).timestampWrites = getObject(arg1);
    },
    __wbg_set_topology_beefb3aca0612b00: function(arg0, arg1) {
      getObject(arg0).topology = __wbindgen_enum_GpuPrimitiveTopology[arg1];
    },
    __wbg_set_type_38961e08504ca674: function(arg0, arg1) {
      getObject(arg0).type = __wbindgen_enum_GpuBufferBindingType[arg1];
    },
    __wbg_set_type_c1eebc19f8a6aeb9: function(arg0, arg1) {
      getObject(arg0).type = __wbindgen_enum_GpuSamplerBindingType[arg1];
    },
    __wbg_set_unclipped_depth_5a4f7eb57fe006b2: function(arg0, arg1) {
      getObject(arg0).unclippedDepth = arg1 !== 0;
    },
    __wbg_set_usage_7f0dda8309469b1c: function(arg0, arg1) {
      getObject(arg0).usage = arg1 >>> 0;
    },
    __wbg_set_usage_7fa9cd18d1104aca: function(arg0, arg1) {
      getObject(arg0).usage = arg1 >>> 0;
    },
    __wbg_set_usage_908213a4d4bb8bde: function(arg0, arg1) {
      getObject(arg0).usage = arg1 >>> 0;
    },
    __wbg_set_usage_ae014e77ff77ce06: function(arg0, arg1) {
      getObject(arg0).usage = arg1 >>> 0;
    },
    __wbg_set_vertex_a4951dd9a7a4ed54: function(arg0, arg1) {
      getObject(arg0).vertex = getObject(arg1);
    },
    __wbg_set_view_bdeab150b5f0768c: function(arg0, arg1) {
      getObject(arg0).view = getObject(arg1);
    },
    __wbg_set_view_dbd0294573f64d05: function(arg0, arg1) {
      getObject(arg0).view = getObject(arg1);
    },
    __wbg_set_view_dimension_263387976511ebc9: function(arg0, arg1) {
      getObject(arg0).viewDimension = __wbindgen_enum_GpuTextureViewDimension[arg1];
    },
    __wbg_set_view_dimension_3ed01b237e85826f: function(arg0, arg1) {
      getObject(arg0).viewDimension = __wbindgen_enum_GpuTextureViewDimension[arg1];
    },
    __wbg_set_view_formats_bab284fc81b40e70: function(arg0, arg1) {
      getObject(arg0).viewFormats = getObject(arg1);
    },
    __wbg_set_view_formats_fe531a043efb71fa: function(arg0, arg1) {
      getObject(arg0).viewFormats = getObject(arg1);
    },
    __wbg_set_visibility_1bca121a89accba5: function(arg0, arg1) {
      getObject(arg0).visibility = arg1 >>> 0;
    },
    __wbg_set_width_0ca908d167690992: function(arg0, arg1) {
      getObject(arg0).width = arg1 >>> 0;
    },
    __wbg_set_width_1a5e2e86fa5bdcd8: function(arg0, arg1) {
      getObject(arg0).width = arg1 >>> 0;
    },
    __wbg_set_width_b0e1267db4b196b5: function(arg0, arg1) {
      getObject(arg0).width = arg1 >>> 0;
    },
    __wbg_set_write_mask_144b25e2bd909124: function(arg0, arg1) {
      getObject(arg0).writeMask = arg1 >>> 0;
    },
    __wbg_set_x_56f0c2c08a62725c: function(arg0, arg1) {
      getObject(arg0).x = arg1 >>> 0;
    },
    __wbg_set_y_04fb8ce84735b4e1: function(arg0, arg1) {
      getObject(arg0).y = arg1 >>> 0;
    },
    __wbg_set_z_a51316db27a4941e: function(arg0, arg1) {
      getObject(arg0).z = arg1 >>> 0;
    },
    __wbg_static_accessor_GLOBAL_266715b9d96ba635: function() {
      const ret = typeof global === "undefined" ? null : global;
      return isLikeNone(ret) ? 0 : addHeapObject(ret);
    },
    __wbg_static_accessor_GLOBAL_THIS_10fb7dc1ae063179: function() {
      const ret = typeof globalThis === "undefined" ? null : globalThis;
      return isLikeNone(ret) ? 0 : addHeapObject(ret);
    },
    __wbg_static_accessor_SELF_0b583911f537483a: function() {
      const ret = typeof self === "undefined" ? null : self;
      return isLikeNone(ret) ? 0 : addHeapObject(ret);
    },
    __wbg_static_accessor_WINDOW_d7f903d1508cbdc4: function() {
      const ret = typeof window === "undefined" ? null : window;
      return isLikeNone(ret) ? 0 : addHeapObject(ret);
    },
    __wbg_strokeRect_c6e73405ca787ae9: function(arg0, arg1, arg2, arg3, arg4) {
      getObject(arg0).strokeRect(arg1, arg2, arg3, arg4);
    },
    __wbg_stroke_385d731098398489: function(arg0) {
      getObject(arg0).stroke();
    },
    __wbg_submit_1290d44bb76ecef4: function(arg0, arg1) {
      getObject(arg0).submit(getObject(arg1));
    },
    __wbg_then_4e48da6c0a644c56: function(arg0, arg1, arg2) {
      const ret = getObject(arg0).then(getObject(arg1), getObject(arg2));
      return addHeapObject(ret);
    },
    __wbg_then_c949d5a25a4e78f8: function(arg0, arg1, arg2) {
      const ret = getObject(arg0).then(getObject(arg1), getObject(arg2));
      return addHeapObject(ret);
    },
    __wbg_then_e71170d78fcf8954: function(arg0, arg1) {
      const ret = getObject(arg0).then(getObject(arg1));
      return addHeapObject(ret);
    },
    __wbg_width_3d0dce3d9892e35e: function(arg0) {
      const ret = getObject(arg0).width;
      return ret;
    },
    __wbg_writeBuffer_b4bdd36178348ca5: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4, arg5, arg6) {
        getObject(arg0).writeBuffer(getObject(arg1), arg2, getArrayU8FromWasm0(arg3, arg4), arg5, arg6);
      }, arguments);
    },
    __wbg_writeTexture_b45b69132e46a227: function() {
      return handleError(function(arg0, arg1, arg2, arg3, arg4, arg5) {
        getObject(arg0).writeTexture(getObject(arg1), getArrayU8FromWasm0(arg2, arg3), getObject(arg4), getObject(arg5));
      }, arguments);
    },
    __wbindgen_generic_0000000000000001: function(arg0, arg1) {
      const ret = makeMutClosure(arg0, arg1, __wasm_bindgen_func_elem_7906);
      return addHeapObject(ret);
    },
    __wbindgen_generic_0000000000000002: function(arg0, arg1) {
      const ret = makeMutClosure(arg0, arg1, __wasm_bindgen_func_elem_20312);
      return addHeapObject(ret);
    },
    __wbindgen_generic_0000000000000003: function(arg0) {
      const ret = arg0;
      return addHeapObject(ret);
    },
    __wbindgen_generic_0000000000000004: function(arg0, arg1) {
      const ret = getStringFromWasm0(arg0, arg1);
      return addHeapObject(ret);
    },
    __wbindgen_object_clone_ref: function(arg0) {
      const ret = getObject(arg0);
      return addHeapObject(ret);
    },
    __wbindgen_object_drop_ref: function(arg0) {
      takeObject(arg0);
    }
  };
  return {
    __proto__: null,
    "./framework_surface_bg.js": import0
  };
}
function __wasm_bindgen_func_elem_7906(arg0, arg1, arg2) {
  wasm.__wasm_bindgen_func_elem_7906(arg0, arg1, addHeapObject(arg2));
}
function __wasm_bindgen_func_elem_20314(arg0, arg1, arg2, arg3) {
  wasm.__wasm_bindgen_func_elem_20314(arg0, arg1, addHeapObject(arg2), addHeapObject(arg3));
}
function __wasm_bindgen_func_elem_20312(arg0, arg1, arg2) {
  try {
    const retptr = wasm.__wbindgen_add_to_stack_pointer(-16);
    wasm.__wasm_bindgen_func_elem_20312(retptr, arg0, arg1, addHeapObject(arg2));
    var r0 = getDataViewMemory0().getInt32(retptr + 4 * 0, true);
    var r1 = getDataViewMemory0().getInt32(retptr + 4 * 1, true);
    if (r1) {
      throw takeObject(r0);
    }
  } finally {
    wasm.__wbindgen_add_to_stack_pointer(16);
  }
}
const __wbindgen_enum_CanvasWindingRule = ["nonzero", "evenodd"];
const __wbindgen_enum_GpuAddressMode = ["clamp-to-edge", "repeat", "mirror-repeat"];
const __wbindgen_enum_GpuBlendFactor = ["zero", "one", "src", "one-minus-src", "src-alpha", "one-minus-src-alpha", "dst", "one-minus-dst", "dst-alpha", "one-minus-dst-alpha", "src-alpha-saturated", "constant", "one-minus-constant", "src1", "one-minus-src1", "src1-alpha", "one-minus-src1-alpha"];
const __wbindgen_enum_GpuBlendOperation = ["add", "subtract", "reverse-subtract", "min", "max"];
const __wbindgen_enum_GpuBufferBindingType = ["uniform", "storage", "read-only-storage"];
const __wbindgen_enum_GpuCanvasAlphaMode = ["opaque", "premultiplied"];
const __wbindgen_enum_GpuCompareFunction = ["never", "less", "equal", "less-equal", "greater", "not-equal", "greater-equal", "always"];
const __wbindgen_enum_GpuCullMode = ["none", "front", "back"];
const __wbindgen_enum_GpuFilterMode = ["nearest", "linear"];
const __wbindgen_enum_GpuFrontFace = ["ccw", "cw"];
const __wbindgen_enum_GpuIndexFormat = ["uint16", "uint32"];
const __wbindgen_enum_GpuLoadOp = ["load", "clear"];
const __wbindgen_enum_GpuMipmapFilterMode = ["nearest", "linear"];
const __wbindgen_enum_GpuPowerPreference = ["low-power", "high-performance"];
const __wbindgen_enum_GpuPrimitiveTopology = ["point-list", "line-list", "line-strip", "triangle-list", "triangle-strip"];
const __wbindgen_enum_GpuSamplerBindingType = ["filtering", "non-filtering", "comparison"];
const __wbindgen_enum_GpuStencilOperation = ["keep", "zero", "replace", "invert", "increment-clamp", "decrement-clamp", "increment-wrap", "decrement-wrap"];
const __wbindgen_enum_GpuStorageTextureAccess = ["write-only", "read-only", "read-write"];
const __wbindgen_enum_GpuStoreOp = ["store", "discard"];
const __wbindgen_enum_GpuTextureAspect = ["all", "stencil-only", "depth-only"];
const __wbindgen_enum_GpuTextureDimension = ["1d", "2d", "3d"];
const __wbindgen_enum_GpuTextureFormat = ["r8unorm", "r8snorm", "r8uint", "r8sint", "r16uint", "r16sint", "r16float", "rg8unorm", "rg8snorm", "rg8uint", "rg8sint", "r32uint", "r32sint", "r32float", "rg16uint", "rg16sint", "rg16float", "rgba8unorm", "rgba8unorm-srgb", "rgba8snorm", "rgba8uint", "rgba8sint", "bgra8unorm", "bgra8unorm-srgb", "rgb9e5ufloat", "rgb10a2uint", "rgb10a2unorm", "rg11b10ufloat", "rg32uint", "rg32sint", "rg32float", "rgba16uint", "rgba16sint", "rgba16float", "rgba32uint", "rgba32sint", "rgba32float", "stencil8", "depth16unorm", "depth24plus", "depth24plus-stencil8", "depth32float", "depth32float-stencil8", "bc1-rgba-unorm", "bc1-rgba-unorm-srgb", "bc2-rgba-unorm", "bc2-rgba-unorm-srgb", "bc3-rgba-unorm", "bc3-rgba-unorm-srgb", "bc4-r-unorm", "bc4-r-snorm", "bc5-rg-unorm", "bc5-rg-snorm", "bc6h-rgb-ufloat", "bc6h-rgb-float", "bc7-rgba-unorm", "bc7-rgba-unorm-srgb", "etc2-rgb8unorm", "etc2-rgb8unorm-srgb", "etc2-rgb8a1unorm", "etc2-rgb8a1unorm-srgb", "etc2-rgba8unorm", "etc2-rgba8unorm-srgb", "eac-r11unorm", "eac-r11snorm", "eac-rg11unorm", "eac-rg11snorm", "astc-4x4-unorm", "astc-4x4-unorm-srgb", "astc-5x4-unorm", "astc-5x4-unorm-srgb", "astc-5x5-unorm", "astc-5x5-unorm-srgb", "astc-6x5-unorm", "astc-6x5-unorm-srgb", "astc-6x6-unorm", "astc-6x6-unorm-srgb", "astc-8x5-unorm", "astc-8x5-unorm-srgb", "astc-8x6-unorm", "astc-8x6-unorm-srgb", "astc-8x8-unorm", "astc-8x8-unorm-srgb", "astc-10x5-unorm", "astc-10x5-unorm-srgb", "astc-10x6-unorm", "astc-10x6-unorm-srgb", "astc-10x8-unorm", "astc-10x8-unorm-srgb", "astc-10x10-unorm", "astc-10x10-unorm-srgb", "astc-12x10-unorm", "astc-12x10-unorm-srgb", "astc-12x12-unorm", "astc-12x12-unorm-srgb"];
const __wbindgen_enum_GpuTextureSampleType = ["float", "unfilterable-float", "depth", "sint", "uint"];
const __wbindgen_enum_GpuTextureViewDimension = ["1d", "2d", "2d-array", "cube", "cube-array", "3d"];
const __wbindgen_enum_GpuVertexFormat = ["uint8", "uint8x2", "uint8x4", "sint8", "sint8x2", "sint8x4", "unorm8", "unorm8x2", "unorm8x4", "snorm8", "snorm8x2", "snorm8x4", "uint16", "uint16x2", "uint16x4", "sint16", "sint16x2", "sint16x4", "unorm16", "unorm16x2", "unorm16x4", "snorm16", "snorm16x2", "snorm16x4", "float16", "float16x2", "float16x4", "float32", "float32x2", "float32x3", "float32x4", "uint32", "uint32x2", "uint32x3", "uint32x4", "sint32", "sint32x2", "sint32x3", "sint32x4", "unorm10-10-10-2", "unorm8x4-bgra"];
const __wbindgen_enum_GpuVertexStepMode = ["vertex", "instance"];
const MapSessionFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_mapsession_free(ptr, 1));
const RasterSessionFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_rastersession_free(ptr, 1));
const TerrainSessionFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_terrainsession_free(ptr, 1));
function addHeapObject(obj) {
  if (heap_next === heap.length) heap.push(heap.length + 1);
  const idx = heap_next;
  heap_next = heap[idx];
  heap[idx] = obj;
  return idx;
}
const CLOSURE_DTORS = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((state) => wasm.__wbindgen_export4(state.a, state.b));
function debugString(val) {
  const type = typeof val;
  if (type == "number" || type == "boolean" || val == null) {
    return `${val}`;
  }
  if (type == "string") {
    return `"${val}"`;
  }
  if (type == "symbol") {
    const description = val.description;
    if (description == null) {
      return "Symbol";
    } else {
      return `Symbol(${description})`;
    }
  }
  if (type == "function") {
    const name = val.name;
    if (typeof name == "string" && name.length > 0) {
      return `Function(${name})`;
    } else {
      return "Function";
    }
  }
  if (Array.isArray(val)) {
    const length = val.length;
    let debug = "[";
    if (length > 0) {
      debug += debugString(val[0]);
    }
    for (let i = 1; i < length; i++) {
      debug += ", " + debugString(val[i]);
    }
    debug += "]";
    return debug;
  }
  const builtInMatches = /\[object ([^\]]+)\]/.exec(toString.call(val));
  let className;
  if (builtInMatches && builtInMatches.length > 1) {
    className = builtInMatches[1];
  } else {
    return toString.call(val);
  }
  if (className == "Object") {
    try {
      return "Object(" + JSON.stringify(val) + ")";
    } catch (_) {
      return "Object";
    }
  }
  if (val instanceof Error) {
    return `${val.name}: ${val.message}
${val.stack}`;
  }
  return className;
}
function dropObject(idx) {
  if (idx < 1028) return;
  heap[idx] = heap_next;
  heap_next = idx;
}
function getArrayU32FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}
function getArrayU8FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}
function getClampedArrayU8FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getUint8ClampedArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}
let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
  if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || cachedDataViewMemory0.buffer.detached === void 0 && cachedDataViewMemory0.buffer !== wasm.memory.buffer) {
    cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
  }
  return cachedDataViewMemory0;
}
function getStringFromWasm0(ptr, len) {
  return decodeText(ptr >>> 0, len);
}
let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
  if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
    cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
  }
  return cachedUint32ArrayMemory0;
}
let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
  if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
    cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
  }
  return cachedUint8ArrayMemory0;
}
let cachedUint8ClampedArrayMemory0 = null;
function getUint8ClampedArrayMemory0() {
  if (cachedUint8ClampedArrayMemory0 === null || cachedUint8ClampedArrayMemory0.byteLength === 0) {
    cachedUint8ClampedArrayMemory0 = new Uint8ClampedArray(wasm.memory.buffer);
  }
  return cachedUint8ClampedArrayMemory0;
}
function getObject(idx) {
  return heap[idx];
}
function handleError(f, args) {
  try {
    return f.apply(this, args);
  } catch (e) {
    wasm.__wbindgen_export3(addHeapObject(e));
  }
}
let heap = new Array(1024).fill(void 0);
heap.push(void 0, null, true, false);
let heap_next = heap.length;
function isLikeNone(x) {
  return x === void 0 || x === null;
}
function makeMutClosure(arg0, arg1, f) {
  const state = { a: arg0, b: arg1, cnt: 1 };
  const real = (...args) => {
    state.cnt++;
    const a = state.a;
    state.a = 0;
    try {
      return f(a, state.b, ...args);
    } finally {
      state.a = a;
      real._wbg_cb_unref();
    }
  };
  real._wbg_cb_unref = () => {
    if (--state.cnt === 0) {
      wasm.__wbindgen_export4(state.a, state.b);
      state.a = 0;
      CLOSURE_DTORS.unregister(state);
    }
  };
  CLOSURE_DTORS.register(real, state, state);
  return real;
}
function passArray8ToWasm0(arg, malloc) {
  const ptr = malloc(arg.length * 1, 1) >>> 0;
  getUint8ArrayMemory0().set(arg, ptr / 1);
  WASM_VECTOR_LEN = arg.length;
  return ptr;
}
function passStringToWasm0(arg, malloc, realloc) {
  if (realloc === void 0) {
    const buf = cachedTextEncoder.encode(arg);
    const ptr2 = malloc(buf.length, 1) >>> 0;
    getUint8ArrayMemory0().subarray(ptr2, ptr2 + buf.length).set(buf);
    WASM_VECTOR_LEN = buf.length;
    return ptr2;
  }
  let len = arg.length;
  let ptr = malloc(len, 1) >>> 0;
  const mem = getUint8ArrayMemory0();
  let offset = 0;
  for (; offset < len; offset++) {
    const code = arg.charCodeAt(offset);
    if (code > 127) break;
    mem[ptr + offset] = code;
  }
  if (offset !== len) {
    if (offset !== 0) {
      arg = arg.slice(offset);
    }
    ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
    const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
    const ret = cachedTextEncoder.encodeInto(arg, view);
    offset += ret.written;
    ptr = realloc(ptr, len, offset, 1) >>> 0;
  }
  WASM_VECTOR_LEN = offset;
  return ptr;
}
function takeObject(idx) {
  const ret = getObject(idx);
  dropObject(idx);
  return ret;
}
let cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
  numBytesDecoded += len;
  if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
    cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
    cachedTextDecoder.decode();
    numBytesDecoded = len;
  }
  return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}
const cachedTextEncoder = new TextEncoder();
if (!("encodeInto" in cachedTextEncoder)) {
  cachedTextEncoder.encodeInto = function(arg, view) {
    const buf = cachedTextEncoder.encode(arg);
    view.set(buf);
    return {
      read: arg.length,
      written: buf.length
    };
  };
}
let WASM_VECTOR_LEN = 0;
let wasm;
function __wbg_finalize_init(instance, module) {
  wasm = instance.exports;
  cachedDataViewMemory0 = null;
  cachedUint32ArrayMemory0 = null;
  cachedUint8ArrayMemory0 = null;
  cachedUint8ClampedArrayMemory0 = null;
  wasm.__wbindgen_start();
  return wasm;
}
async function __wbg_load(module, imports) {
  if (typeof Response === "function" && module instanceof Response) {
    if (!module.ok) {
      throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
    }
    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        return await WebAssembly.instantiateStreaming(module, imports);
      } catch (e) {
        const validResponse = expectedResponseType(module.type);
        if (validResponse && module.headers.get("Content-Type") !== "application/wasm") {
          console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);
        } else {
          throw e;
        }
      }
    }
    const bytes = await module.arrayBuffer();
    return await WebAssembly.instantiate(bytes, imports);
  } else {
    const instance = await WebAssembly.instantiate(module, imports);
    if (instance instanceof WebAssembly.Instance) {
      return { instance, module };
    } else {
      return instance;
    }
  }
  function expectedResponseType(type) {
    switch (type) {
      case "basic":
      case "cors":
      case "default":
        return true;
    }
    return false;
  }
}
function initSync(module) {
  if (wasm !== void 0) return wasm;
  if (module !== void 0) {
    if (Object.getPrototypeOf(module) === Object.prototype) {
      ({ module } = module);
    } else {
      console.warn("using deprecated parameters for `initSync()`; pass a single object instead");
    }
  }
  const imports = __wbg_get_imports();
  if (!(module instanceof WebAssembly.Module)) {
    module = new WebAssembly.Module(module);
  }
  const instance = new WebAssembly.Instance(module, imports);
  return __wbg_finalize_init(instance);
}
async function __wbg_init(module_or_path) {
  if (wasm !== void 0) return wasm;
  if (module_or_path !== void 0) {
    if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
      ({ module_or_path } = module_or_path);
    } else {
      console.warn("using deprecated parameters for the initialization function; pass a single object instead");
    }
  }
  if (module_or_path === void 0) {
    module_or_path = new URL("/assets/asset-B9SEQNK3.wasm", import.meta.url);
  }
  const imports = __wbg_get_imports();
  if (typeof module_or_path === "string" || typeof Request === "function" && module_or_path instanceof Request || typeof URL === "function" && module_or_path instanceof URL) {
    module_or_path = fetch(module_or_path);
  }
  const { instance, module } = await __wbg_load(await module_or_path, imports);
  return __wbg_finalize_init(instance);
}
export {
  MapSession,
  RasterSession,
  TerrainSession,
  __wbg_init as default,
  initSync,
  initialize_browser_clock,
  semioSetEmojiOutlineFace,
  semioSetRuntimeAssets
};
