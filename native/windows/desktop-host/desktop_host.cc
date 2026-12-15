#include <node_api.h>
#ifdef _WIN32
#include <windows.h>
#endif
#include <cstdint>
#include <cstring>

#ifdef _WIN32
static HWND g_lastWorkerW = nullptr;

static BOOL CALLBACK EnumWindowsFindWorkerW(HWND topHandle, LPARAM lParam) {
  HWND shellView = FindWindowExW(topHandle, nullptr, L"SHELLDLL_DefView", nullptr);
  if (shellView != nullptr) {
    HWND* outWorkerW = reinterpret_cast<HWND*>(lParam);
    *outWorkerW = FindWindowExW(nullptr, topHandle, L"WorkerW", nullptr);
    return FALSE;
  }
  return TRUE;
}

static HWND LocateDesktopWorkerW(bool& usedProgmanFallback) {
  usedProgmanFallback = false;
  HWND progman = FindWindowW(L"Progman", nullptr);
  if (!progman) return nullptr;

  DWORD_PTR result = 0;
  // Spawn WorkerW behind desktop icons (Windows 10 / Windows 11 22H2/23H2)
  SendMessageTimeoutW(progman, 0x052C, 0xD, 0x1, SMTO_NORMAL, 1000, &result);

  HWND workerW = nullptr;
  EnumWindows(EnumWindowsFindWorkerW, reinterpret_cast<LPARAM>(&workerW));

  if (workerW == nullptr) {
    // Windows 11 24H2+ raised desktop composition fallback: parent directly to Progman
    usedProgmanFallback = true;
    return progman;
  }
  return workerW;
}

static HWND ReadHwndFromBuffer(napi_env env, napi_value val) {
  void* data = nullptr;
  size_t len = 0;
  if (napi_get_buffer_info(env, val, &data, &len) != napi_ok || !data) {
    return nullptr;
  }
  uintptr_t raw = 0;
  if (len >= sizeof(uintptr_t)) {
    std::memcpy(&raw, data, sizeof(uintptr_t));
  } else if (len >= sizeof(uint32_t)) {
    uint32_t raw32 = 0;
    std::memcpy(&raw32, data, sizeof(uint32_t));
    raw = raw32;
  }
  return reinterpret_cast<HWND>(raw);
}
#endif

static napi_value AttachToDesktopLayer(napi_env env, napi_callback_info info) {
  napi_value obj;
  napi_create_object(env, &obj);

#ifdef _WIN32
  size_t argc = 1;
  napi_value args[1];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 1) {
    napi_value okVal;
    napi_get_boolean(env, false, &okVal);
    napi_set_named_property(env, obj, "ok", okVal);
    return obj;
  }

  HWND target = ReadHwndFromBuffer(env, args[0]);
  bool progmanFallback = false;
  HWND host = LocateDesktopWorkerW(progmanFallback);

  if (!target || !host) {
    napi_value okVal, errVal;
    napi_get_boolean(env, false, &okVal);
    napi_create_string_utf8(env, "Unable to locate Windows Progman/WorkerW host", NAPI_AUTO_LENGTH, &errVal);
    napi_set_named_property(env, obj, "ok", okVal);
    napi_set_named_property(env, obj, "error", errVal);
    return obj;
  }

  g_lastWorkerW = host;
  LONG_PTR exStyle = GetWindowLongPtrW(target, GWL_EXSTYLE);
  SetWindowLongPtrW(target, GWL_EXSTYLE, exStyle | WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE);
  SetParent(target, host);
  SetWindowPos(target, HWND_BOTTOM, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_FRAMECHANGED);

  napi_value okVal, modeVal, handleVal;
  napi_get_boolean(env, true, &okVal);
  napi_create_string_utf8(env, progmanFallback ? "progman-fallback" : "workerw-layered", NAPI_AUTO_LENGTH, &modeVal);
  napi_create_int64(env, reinterpret_cast<int64_t>(host), &handleVal);
  napi_set_named_property(env, obj, "ok", okVal);
  napi_set_named_property(env, obj, "mode", modeVal);
  napi_set_named_property(env, obj, "workerWHandle", handleVal);
  return obj;
#else
  napi_value okVal, errVal;
  napi_get_boolean(env, false, &okVal);
  napi_create_string_utf8(env, "Win32 API unavailable on non-Windows host", NAPI_AUTO_LENGTH, &errVal);
  napi_set_named_property(env, obj, "ok", okVal);
  napi_set_named_property(env, obj, "error", errVal);
  return obj;
#endif
}

static napi_value DetachFromDesktopLayer(napi_env env, napi_callback_info info) {
  napi_value res;
#ifdef _WIN32
  size_t argc = 1;
  napi_value args[1];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc >= 1) {
    HWND target = ReadHwndFromBuffer(env, args[0]);
    if (target && IsWindow(target)) {
      SetParent(target, nullptr);
    }
  }
  napi_get_boolean(env, true, &res);
#else
  napi_get_boolean(env, false, &res);
#endif
  return res;
}

static napi_value IsWorkerWAlive(napi_env env, napi_callback_info /*info*/) {
  napi_value res;
#ifdef _WIN32
  bool alive = g_lastWorkerW != nullptr && IsWindow(g_lastWorkerW);
  napi_get_boolean(env, alive, &res);
#else
  napi_get_boolean(env, false, &res);
#endif
  return res;
}

static napi_value Init(napi_env env, napi_value exports) {
  napi_property_descriptor props[] = {
    { "attachToDesktopLayer", nullptr, AttachToDesktopLayer, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "detachFromDesktopLayer", nullptr, DetachFromDesktopLayer, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "isWorkerWAlive", nullptr, IsWorkerWAlive, nullptr, nullptr, nullptr, napi_default, nullptr }
  };
  napi_define_properties(env, exports, 3, props);
  return exports;
}

NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)
