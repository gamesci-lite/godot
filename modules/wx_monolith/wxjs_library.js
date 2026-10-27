// arcrate native_bridge: Rust `extern "C" fn wxjs_post` 的 wasm import 声明。
//
// 背景: wx_monolith 路线把 Rust 静态库 --whole-archive 链进 godot.wasm, Rust 侧
// `plat_func/web/native_bridge.rs` 用 extern "C" 引用 `wxjs_post` 做「事件直推」
// (无 eval / 无 JSON / 一次 memcpy)。emscripten 需要一个 js-library 把它声明成 import,
// 否则 wasm-ld 报 `undefined symbol: wxjs_post`。
//
// 运行时实现由 channel 侧 adapter 提供 (channels/{wx,qq,dy}-lib 的 *-adapter-godot.js):
//   globalThis.__WXJS_POST = function (ptr, len) { ... }
// 因此引擎侧只认总线协议, 与具体渠道无关。
mergeInto(LibraryManager.library, {
  wxjs_post: function (ptr, len) {
    var f = globalThis && globalThis['__WXJS_POST'];
    if (typeof f === 'function') return f(ptr, len);
    if (typeof abort === 'function') abort('wxjs_post: __WXJS_POST not set');
  },
});
