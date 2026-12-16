/*
 * If not stated otherwise in this file or this component's LICENSE file the
 * following copyright and licenses apply:
 *
 * Copyright 2026 RDK Management
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
*/

const VERSION_REGEX = /^(\d+)\.(\d+)\.(\d+)$/;
const RANGE_REGEX = /^(\^|~|>=)\s*(\d+\.\d+\.\d+)$/;

function parseVersion(version) {
  const match = VERSION_REGEX.exec(version);
  return match ? [+match[1], +match[2], +match[3]] : null;
}

function compareVersions(a, b) {
  for (let i = 0; i < 3; ++i) {
    if (a[i] !== b[i]) {
      return a[i] - b[i];
    }
  }
  return 0;
}

// Anything starting with an operator character is a range (and must be valid); everything else is an exact version
function isVersionRange(spec) {
  return typeof spec === 'string' && /^[\^~<>=]/.test(spec.trim());
}

function parseRange(spec) {
  const match = RANGE_REGEX.exec(spec.trim());
  if (!match) {
    throw new Error(`Invalid dependency version range "${spec}". Supported forms: ^X.Y.Z, ~X.Y.Z, >=X.Y.Z`);
  }

  const operator = match[1];
  const base = parseVersion(match[2]);
  let upper = null;

  if (operator === '^') {
    if (base[0] > 0) {
      upper = [base[0] + 1, 0, 0];
    } else if (base[1] > 0) {
      upper = [0, base[1] + 1, 0];
    } else {
      upper = [0, 0, base[2] + 1];
    }
  } else if (operator === '~') {
    upper = [base[0], base[1] + 1, 0];
  }

  return { base, upper };
}

function satisfies(version, spec) {
  const parsed = parseVersion(version);
  if (!parsed) {
    return false;
  }
  const { base, upper } = parseRange(spec);
  return compareVersions(parsed, base) >= 0 && (!upper || compareVersions(parsed, upper) < 0);
}

function pickHighest(versions, spec) {
  parseRange(spec);
  let best = null;
  for (const version of versions) {
    if (satisfies(version, spec) && (best === null || compareVersions(parseVersion(version), parseVersion(best)) > 0)) {
      best = version;
    }
  }
  return best;
}

// Extracts versions from names formatted as <id>+<version><suffix>
function extractVersions(names, id, suffix = '') {
  const prefix = id + '+';
  return names
    .filter(name => name.startsWith(prefix) && name.endsWith(suffix))
    .map(name => name.slice(prefix.length, name.length - suffix.length));
}

exports.isVersionRange = isVersionRange;
exports.satisfies = satisfies;
exports.pickHighest = pickHighest;
exports.extractVersions = extractVersions;
