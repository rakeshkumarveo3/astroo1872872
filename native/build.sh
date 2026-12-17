#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SWE_DIR="$ROOT_DIR/native/swisseph"
BUILD_DIR="$ROOT_DIR/native/build"
mkdir -p "$BUILD_DIR"

SWE_SOURCES=(
  swedate.c
  swehouse.c
  swejpl.c
  swemmoon.c
  swemplan.c
  sweph.c
  swephlib.c
  swecl.c
  swehel.c
)

OBJS=()
for src in "${SWE_SOURCES[@]}"; do
  obj="$BUILD_DIR/${src%.c}.o"
  gcc -O2 -fPIC -Wall -Wno-unused-result -Wno-misleading-indentation -I"$SWE_DIR" -c "$SWE_DIR/$src" -o "$obj"
  OBJS+=("$obj")
done

# Build swetest CLI for independent cross-check verification
gcc -O2 -fPIC -Wall -Wno-unused-result -I"$SWE_DIR" -c "$SWE_DIR/swetest.c" -o "$BUILD_DIR/swetest.o"
gcc -O2 -o "$ROOT_DIR/native/swetest" "$BUILD_DIR/swetest.o" "${OBJS[@]}" -lm -ldl

# Build Node-API native addon (.node) without Python or node-gyp
NODE_INC="/usr/local/include/node"
if [ ! -d "$NODE_INC" ]; then
  NODE_INC="$(dirname "$(which node)")/../include/node"
fi

g++ -O2 -fPIC -shared -std=c++17 \
  -DNAPI_VERSION=8 \
  -I"$NODE_INC" \
  -I"$ROOT_DIR/native" \
  "$ROOT_DIR/native/sweph_addon.cc" \
  "${OBJS[@]}" \
  -o "$ROOT_DIR/native/sweph_addon.node" \
  -lm -ldl

echo "Built native/sweph_addon.node and native/swetest successfully."
