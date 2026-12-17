#include <node_api.h>
#include <cstring>
#include <cstdlib>
#include <string>
#include <vector>

extern "C" {
#include "swisseph/swephexp.h"
}

static napi_value make_error(napi_env env, const char* msg) {
  napi_throw_error(env, nullptr, msg);
  return nullptr;
}

static bool get_double_arg(napi_env env, napi_value val, double* out) {
  napi_valuetype t;
  if (napi_typeof(env, val, &t) != napi_ok || t != napi_number) return false;
  return napi_get_value_double(env, val, out) == napi_ok;
}

static bool get_int32_arg(napi_env env, napi_value val, int32_t* out) {
  napi_valuetype t;
  if (napi_typeof(env, val, &t) != napi_ok || t != napi_number) return false;
  return napi_get_value_int32(env, val, out) == napi_ok;
}

static bool get_string_arg(napi_env env, napi_value val, std::string* out) {
  napi_valuetype t;
  if (napi_typeof(env, val, &t) != napi_ok || t != napi_string) return false;
  size_t len = 0;
  if (napi_get_value_string_utf8(env, val, nullptr, 0, &len) != napi_ok) return false;
  std::string buf(len + 1, '\0');
  size_t copied = 0;
  if (napi_get_value_string_utf8(env, val, &buf[0], buf.size(), &copied) != napi_ok) return false;
  buf.resize(copied);
  *out = buf;
  return true;
}

static void set_prop_double(napi_env env, napi_value obj, const char* key, double v) {
  napi_value nv;
  napi_create_double(env, v, &nv);
  napi_set_named_property(env, obj, key, nv);
}

static void set_prop_int32(napi_env env, napi_value obj, const char* key, int32_t v) {
  napi_value nv;
  napi_create_int32(env, v, &nv);
  napi_set_named_property(env, obj, key, nv);
}

static void set_prop_string(napi_env env, napi_value obj, const char* key, const char* v) {
  napi_value nv;
  napi_create_string_utf8(env, v ? v : "", NAPI_AUTO_LENGTH, &nv);
  napi_set_named_property(env, obj, key, nv);
}

static napi_value Version(napi_env env, napi_callback_info info) {
  char ver[256] = {0};
  swe_version(ver);
  napi_value res;
  napi_create_string_utf8(env, ver, NAPI_AUTO_LENGTH, &res);
  return res;
}

static napi_value SetEphePath(napi_env env, napi_callback_info info) {
  size_t argc = 1;
  napi_value args[1];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 1) return make_error(env, "setEphePath requires path string");
  std::string path;
  if (!get_string_arg(env, args[0], &path)) return make_error(env, "Invalid path string");
  swe_set_ephe_path(const_cast<char*>(path.c_str()));
  napi_value undef;
  napi_get_undefined(env, &undef);
  return undef;
}

static napi_value SetSidMode(napi_env env, napi_callback_info info) {
  size_t argc = 3;
  napi_value args[3];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 1) return make_error(env, "setSidMode requires sidMode");
  int32_t sid_mode = 0;
  double t0 = 0.0;
  double ayan_t0 = 0.0;
  if (!get_int32_arg(env, args[0], &sid_mode)) return make_error(env, "Invalid sidMode");
  if (argc >= 2) get_double_arg(env, args[1], &t0);
  if (argc >= 3) get_double_arg(env, args[2], &ayan_t0);
  swe_set_sid_mode(sid_mode, t0, ayan_t0);
  napi_value undef;
  napi_get_undefined(env, &undef);
  return undef;
}

static napi_value Julday(napi_env env, napi_callback_info info) {
  size_t argc = 5;
  napi_value args[5];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 4) return make_error(env, "julday requires year, month, day, hour");
  int32_t year, month, day;
  double hour;
  int32_t gregflag = SE_GREG_CAL;
  if (!get_int32_arg(env, args[0], &year) ||
      !get_int32_arg(env, args[1], &month) ||
      !get_int32_arg(env, args[2], &day) ||
      !get_double_arg(env, args[3], &hour)) {
    return make_error(env, "Invalid arguments to julday");
  }
  if (argc >= 5) get_int32_arg(env, args[4], &gregflag);
  double jd = swe_julday(year, month, day, hour, gregflag);
  napi_value res;
  napi_create_double(env, jd, &res);
  return res;
}

static napi_value Revjul(napi_env env, napi_callback_info info) {
  size_t argc = 2;
  napi_value args[2];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 1) return make_error(env, "revjul requires jd");
  double jd = 0.0;
  int32_t gregflag = SE_GREG_CAL;
  if (!get_double_arg(env, args[0], &jd)) return make_error(env, "Invalid jd");
  if (argc >= 2) get_int32_arg(env, args[1], &gregflag);
  int year = 0, month = 0, day = 0;
  double hour = 0.0;
  swe_revjul(jd, gregflag, &year, &month, &day, &hour);
  napi_value obj;
  napi_create_object(env, &obj);
  set_prop_int32(env, obj, "year", year);
  set_prop_int32(env, obj, "month", month);
  set_prop_int32(env, obj, "day", day);
  set_prop_double(env, obj, "hour", hour);
  return obj;
}

static napi_value DeltatEx(napi_env env, napi_callback_info info) {
  size_t argc = 2;
  napi_value args[2];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 2) return make_error(env, "deltatEx requires jd, epheFlag");
  double jd = 0.0;
  int32_t ephe_flag = SEFLG_SWIEPH;
  if (!get_double_arg(env, args[0], &jd) || !get_int32_arg(env, args[1], &ephe_flag)) {
    return make_error(env, "Invalid arguments to deltatEx");
  }
  char serr[AS_MAXCH] = {0};
  double dt = swe_deltat_ex(jd, ephe_flag, serr);
  napi_value obj;
  napi_create_object(env, &obj);
  set_prop_double(env, obj, "deltat", dt);
  set_prop_string(env, obj, "error", serr);
  return obj;
}

static napi_value CalcUt(napi_env env, napi_callback_info info) {
  size_t argc = 3;
  napi_value args[3];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 3) return make_error(env, "calcUt requires tjdUt, ipl, iflag");
  double tjd_ut = 0.0;
  int32_t ipl = 0, iflag = 0;
  if (!get_double_arg(env, args[0], &tjd_ut) ||
      !get_int32_arg(env, args[1], &ipl) ||
      !get_int32_arg(env, args[2], &iflag)) {
    return make_error(env, "Invalid arguments to calcUt");
  }
  double xx[6] = {0};
  char serr[AS_MAXCH] = {0};
  int32 rflag = swe_calc_ut(tjd_ut, ipl, iflag, xx, serr);
  napi_value obj;
  napi_create_object(env, &obj);
  set_prop_double(env, obj, "longitude", xx[0]);
  set_prop_double(env, obj, "latitude", xx[1]);
  set_prop_double(env, obj, "distance", xx[2]);
  set_prop_double(env, obj, "speedLong", xx[3]);
  set_prop_double(env, obj, "speedLat", xx[4]);
  set_prop_double(env, obj, "speedDist", xx[5]);
  set_prop_int32(env, obj, "rflag", rflag);
  set_prop_string(env, obj, "error", serr);
  return obj;
}

static napi_value GetAyanamsaUt(napi_env env, napi_callback_info info) {
  size_t argc = 1;
  napi_value args[1];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 1) return make_error(env, "getAyanamsaUt requires tjdUt");
  double tjd_ut = 0.0;
  if (!get_double_arg(env, args[0], &tjd_ut)) return make_error(env, "Invalid tjdUt");
  double aya = swe_get_ayanamsa_ut(tjd_ut);
  napi_value res;
  napi_create_double(env, aya, &res);
  return res;
}

static napi_value GetAyanamsaExUt(napi_env env, napi_callback_info info) {
  size_t argc = 2;
  napi_value args[2];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 2) return make_error(env, "getAyanamsaExUt requires tjdUt, epheFlag");
  double tjd_ut = 0.0;
  int32_t iflag = 0;
  if (!get_double_arg(env, args[0], &tjd_ut) || !get_int32_arg(env, args[1], &iflag)) {
    return make_error(env, "Invalid arguments to getAyanamsaExUt");
  }
  double daya = 0.0;
  char serr[AS_MAXCH] = {0};
  int32 rflag = swe_get_ayanamsa_ex_ut(tjd_ut, iflag, &daya, serr);
  napi_value obj;
  napi_create_object(env, &obj);
  set_prop_double(env, obj, "ayanamsa", daya);
  set_prop_int32(env, obj, "rflag", rflag);
  set_prop_string(env, obj, "error", serr);
  return obj;
}

static napi_value HousesEx(napi_env env, napi_callback_info info) {
  size_t argc = 5;
  napi_value args[5];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 5) return make_error(env, "housesEx requires tjdUt, iflag, geolat, geolon, hsys");
  double tjd_ut = 0.0, geolat = 0.0, geolon = 0.0;
  int32_t iflag = 0;
  std::string hsys;
  if (!get_double_arg(env, args[0], &tjd_ut) ||
      !get_int32_arg(env, args[1], &iflag) ||
      !get_double_arg(env, args[2], &geolat) ||
      !get_double_arg(env, args[3], &geolon) ||
      !get_string_arg(env, args[4], &hsys) || hsys.empty()) {
    return make_error(env, "Invalid arguments to housesEx");
  }
  double cusps[37] = {0};
  double ascmc[10] = {0};
  int rflag = swe_houses_ex(tjd_ut, iflag, geolat, geolon, static_cast<int>(hsys[0]), cusps, ascmc);

  napi_value obj;
  napi_create_object(env, &obj);

  napi_value cusps_arr;
  napi_create_array_with_length(env, 12, &cusps_arr);
  for (int i = 1; i <= 12; ++i) {
    napi_value v;
    napi_create_double(env, cusps[i], &v);
    napi_set_element(env, cusps_arr, i - 1, v);
  }
  napi_set_named_property(env, obj, "cusps", cusps_arr);
  set_prop_double(env, obj, "ascendant", ascmc[SE_ASC]);
  set_prop_double(env, obj, "mc", ascmc[SE_MC]);
  set_prop_double(env, obj, "armc", ascmc[SE_ARMC]);
  set_prop_double(env, obj, "vertex", ascmc[SE_VERTEX]);
  set_prop_double(env, obj, "equasc", ascmc[SE_EQUASC]);
  set_prop_double(env, obj, "coasc1", ascmc[SE_COASC1]);
  set_prop_double(env, obj, "coasc2", ascmc[SE_COASC2]);
  set_prop_double(env, obj, "polasc", ascmc[SE_POLASC]);
  set_prop_int32(env, obj, "rflag", rflag);
  return obj;
}

static napi_value HousePos(napi_env env, napi_callback_info info) {
  size_t argc = 6;
  napi_value args[6];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 6) return make_error(env, "housePos requires armc, geolat, eps, hsys, lon, lat");
  double armc = 0.0, geolat = 0.0, eps = 0.0, lon = 0.0, lat = 0.0;
  std::string hsys;
  if (!get_double_arg(env, args[0], &armc) ||
      !get_double_arg(env, args[1], &geolat) ||
      !get_double_arg(env, args[2], &eps) ||
      !get_string_arg(env, args[3], &hsys) || hsys.empty() ||
      !get_double_arg(env, args[4], &lon) ||
      !get_double_arg(env, args[5], &lat)) {
    return make_error(env, "Invalid arguments to housePos");
  }
  double xpin[2] = {lon, lat};
  char serr[AS_MAXCH] = {0};
  double hp = swe_house_pos(armc, geolat, eps, static_cast<int>(hsys[0]), xpin, serr);
  napi_value obj;
  napi_create_object(env, &obj);
  set_prop_double(env, obj, "housePos", hp);
  set_prop_string(env, obj, "error", serr);
  return obj;
}

static napi_value RiseTrans(napi_env env, napi_callback_info info) {
  size_t argc = 9;
  napi_value args[9];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 7) return make_error(env, "riseTrans requires tjdUt, ipl, epheFlag, rsmi, geolon, geolat, geoalt");
  double tjd_ut = 0.0, geolon = 0.0, geolat = 0.0, geoalt = 0.0;
  double atpress = 1013.25, attemp = 15.0;
  int32_t ipl = 0, ephe_flag = 0, rsmi = 0;
  if (!get_double_arg(env, args[0], &tjd_ut) ||
      !get_int32_arg(env, args[1], &ipl) ||
      !get_int32_arg(env, args[2], &ephe_flag) ||
      !get_int32_arg(env, args[3], &rsmi) ||
      !get_double_arg(env, args[4], &geolon) ||
      !get_double_arg(env, args[5], &geolat) ||
      !get_double_arg(env, args[6], &geoalt)) {
    return make_error(env, "Invalid arguments to riseTrans");
  }
  if (argc >= 8) get_double_arg(env, args[7], &atpress);
  if (argc >= 9) get_double_arg(env, args[8], &attemp);
  double geopos[3] = {geolon, geolat, geoalt};
  double tret = 0.0;
  char serr[AS_MAXCH] = {0};
  int32 rflag = swe_rise_trans(tjd_ut, ipl, nullptr, ephe_flag, rsmi, geopos, atpress, attemp, &tret, serr);
  napi_value obj;
  napi_create_object(env, &obj);
  set_prop_double(env, obj, "transitJd", tret);
  set_prop_int32(env, obj, "rflag", rflag);
  set_prop_string(env, obj, "error", serr);
  return obj;
}

static napi_value PhenoUt(napi_env env, napi_callback_info info) {
  size_t argc = 3;
  napi_value args[3];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  if (argc < 3) return make_error(env, "phenoUt requires tjdUt, ipl, iflag");
  double tjd_ut = 0.0;
  int32_t ipl = 0, iflag = 0;
  if (!get_double_arg(env, args[0], &tjd_ut) ||
      !get_int32_arg(env, args[1], &ipl) ||
      !get_int32_arg(env, args[2], &iflag)) {
    return make_error(env, "Invalid arguments to phenoUt");
  }
  double attr[20] = {0};
  char serr[AS_MAXCH] = {0};
  int32 rflag = swe_pheno_ut(tjd_ut, ipl, iflag, attr, serr);
  napi_value obj;
  napi_create_object(env, &obj);
  set_prop_double(env, obj, "phaseAngle", attr[0]);
  set_prop_double(env, obj, "phase", attr[1]);
  set_prop_double(env, obj, "elongation", attr[2]);
  set_prop_double(env, obj, "apparentDiameter", attr[3]);
  set_prop_double(env, obj, "apparentMagnitude", attr[4]);
  set_prop_int32(env, obj, "rflag", rflag);
  set_prop_string(env, obj, "error", serr);
  return obj;
}

static napi_value CloseSwe(napi_env env, napi_callback_info info) {
  swe_close();
  napi_value undef;
  napi_get_undefined(env, &undef);
  return undef;
}

static napi_value Init(napi_env env, napi_value exports) {
  napi_property_descriptor descs[] = {
    { "version", nullptr, Version, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "setEphePath", nullptr, SetEphePath, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "setSidMode", nullptr, SetSidMode, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "julday", nullptr, Julday, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "revjul", nullptr, Revjul, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "deltatEx", nullptr, DeltatEx, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "calcUt", nullptr, CalcUt, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "getAyanamsaUt", nullptr, GetAyanamsaUt, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "getAyanamsaExUt", nullptr, GetAyanamsaExUt, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "housesEx", nullptr, HousesEx, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "housePos", nullptr, HousePos, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "riseTrans", nullptr, RiseTrans, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "phenoUt", nullptr, PhenoUt, nullptr, nullptr, nullptr, napi_default, nullptr },
    { "close", nullptr, CloseSwe, nullptr, nullptr, nullptr, napi_default, nullptr },
  };
  napi_define_properties(env, exports, sizeof(descs) / sizeof(descs[0]), descs);
  return exports;
}

NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)
