#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ] || [ -z "$1" ] || { [ "$#" -eq 2 ] && [ -z "$2" ]; }; then
  echo "Usage: $0 <ip-address> [ua-marker]" >&2
  exit 2
fi

IP="$1"
UA_MARKER="${2:-}"
CADDY_CONTAINER="lotraom-caddy"
VISITS_CONTAINER="lotraom-visits"
HOST_CADDY_LOG_DIR="${HOST_CADDY_LOG_DIR:-/var/log/caddy}"

if ! docker inspect "$CADDY_CONTAINER" >/dev/null 2>&1; then
  echo "error: container ${CADDY_CONTAINER} not found" >&2
  exit 2
fi

if ! docker inspect "$VISITS_CONTAINER" >/dev/null 2>&1; then
  echo "error: container ${VISITS_CONTAINER} not found" >&2
  exit 2
fi

count_host_caddy_files() {
  local pattern="$1"
  local count=0
  if [ -d "$HOST_CADDY_LOG_DIR" ] && [ ! -r "$HOST_CADDY_LOG_DIR" ]; then
    echo "error: cannot read ${HOST_CADDY_LOG_DIR}" >&2
    exit 2
  fi
  shopt -s nullglob
  local files=("${HOST_CADDY_LOG_DIR}"/*)
  shopt -u nullglob
  for f in "${files[@]}"; do
    [ -f "$f" ] || continue
    local c rc=0
    c=$(grep -F -c -- "$pattern" "$f") || rc=$?
    if [ "$rc" -eq 1 ]; then
      c=0
    elif [ "$rc" -ne 0 ]; then
      echo "error: failed to read ${f} (grep exit ${rc})" >&2
      exit 2
    fi
    count=$((count + c))
  done
  echo "$count"
}

count_container_caddy_files() {
  local pattern="$1"
  local out rc=0
  out=$(docker exec "$CADDY_CONTAINER" sh -c '
    count=0
    if [ -d /var/log/caddy ] && [ ! -r /var/log/caddy ]; then
      echo "error: cannot read /var/log/caddy in container" >&2
      exit 2
    fi
    for f in /var/log/caddy/*; do
      [ -f "$f" ] || continue
      rc=0
      c=$(grep -F -c -- "$1" "$f") || rc=$?
      if [ "$rc" -eq 1 ]; then
        c=0
      elif [ "$rc" -ne 0 ]; then
        echo "error: failed to read ${f} in container (grep exit ${rc})" >&2
        exit 2
      fi
      count=$((count + c))
    done
    echo "$count"
  ' _ "$pattern") || rc=$?
  if [ "$rc" -ne 0 ]; then
    exit 2
  fi
  echo "$out"
}

count_docker_logs() {
  local container="$1"
  local pattern="$2"
  local out
  out=$(
    set +e
    set +o pipefail
    docker logs "$container" 2>&1 | grep -F -c -- "$pattern"
    printf ':%s:%s\n' "${PIPESTATUS[0]}" "${PIPESTATUS[1]}"
  )
  local count docker_rc grep_rc
  count=$(printf '%s\n' "$out" | head -n 1)
  docker_rc=$(printf '%s\n' "$out" | tail -n 1 | cut -d: -f2)
  grep_rc=$(printf '%s\n' "$out" | tail -n 1 | cut -d: -f3)
  if [ "$docker_rc" -ne 0 ]; then
    echo "error: docker logs ${container} failed (exit ${docker_rc})" >&2
    exit 2
  fi
  if [ "$grep_rc" -eq 1 ]; then
    count=0
  elif [ "$grep_rc" -ne 0 ]; then
    echo "error: grep failed on docker logs ${container} (exit ${grep_rc})" >&2
    exit 2
  fi
  echo "${count:-0}"
}

host_hits=$(count_host_caddy_files "$IP")
container_file_hits=$(count_container_caddy_files "$IP")
caddy_log_hits=$(count_docker_logs "$CADDY_CONTAINER" "$IP")
visits_log_hits=$(count_docker_logs "$VISITS_CONTAINER" "$IP")
total=$((host_hits + container_file_hits + caddy_log_hits + visits_log_hits))

echo "host ${HOST_CADDY_LOG_DIR}/*: ${host_hits}"
echo "container ${CADDY_CONTAINER}:/var/log/caddy/*: ${container_file_hits}"
echo "docker logs ${CADDY_CONTAINER}: ${caddy_log_hits}"
echo "docker logs ${VISITS_CONTAINER}: ${visits_log_hits}"

if [ -n "$UA_MARKER" ]; then
  ua_host_hits=$(count_host_caddy_files "$UA_MARKER")
  ua_container_file_hits=$(count_container_caddy_files "$UA_MARKER")
  ua_caddy_log_hits=$(count_docker_logs "$CADDY_CONTAINER" "$UA_MARKER")
  ua_visits_log_hits=$(count_docker_logs "$VISITS_CONTAINER" "$UA_MARKER")
  ua_total=$((ua_host_hits + ua_container_file_hits + ua_caddy_log_hits + ua_visits_log_hits))
  total=$((total + ua_total))

  echo "ua host ${HOST_CADDY_LOG_DIR}/*: ${ua_host_hits}"
  echo "ua container ${CADDY_CONTAINER}:/var/log/caddy/*: ${ua_container_file_hits}"
  echo "ua docker logs ${CADDY_CONTAINER}: ${ua_caddy_log_hits}"
  echo "ua docker logs ${VISITS_CONTAINER}: ${ua_visits_log_hits}"
fi

echo "total: ${total}"

if [ "$total" -gt 0 ]; then
  exit 1
fi
