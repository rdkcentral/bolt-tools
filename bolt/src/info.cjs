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

const { statSync } = require('node:fs');
const path = require('node:path');
const { escapeForPrinting, formatSize } = require('./utils.cjs');
const { Package } = require('./Package.cjs');

const LABEL_WIDTH = 15;

function printField(label, value) {
  console.log(`${label}:`.padEnd(LABEL_WIDTH) + escapeForPrinting(value));
}

function describeVersion(pkg) {
  if (pkg.isReleaseVersion()) {
    return `${pkg.getVersion()} [release]`;
  }
  return `${pkg.getVersion()} (versionName: ${pkg.getVersionName()}) [development]`;
}

function describePlatform(platform) {
  if (!platform) {
    return 'any';
  }
  const { architecture, os, variant } = platform;
  if (variant) {
    return `${architecture} / ${os} (variant: ${variant})`;
  }
  return `${architecture} / ${os}`;
}

function describeLayerFormat(layer) {
  const format = Package.mediaTypeToExtension(layer.mediaType);
  return layer.hasDmverity ? `${format} (dm-verity)` : format;
}

function describeLayerSize(layer) {
  if (!layer.hasDmverity) {
    return formatSize(layer.size);
  }
  if (layer.dmverityOffset === undefined) {
    return `${formatSize(layer.size)}, including the hash tree (no valid dm-verity offset)`;
  }
  return formatSize(layer.dmverityOffset);
}

function describeSignature(pkg) {
  if (!pkg.getSignature()) {
    return 'unsigned';
  }
  if (pkg.getSignatureCertificate()) {
    return 'signed (certificate present)';
  }
  return 'signed (no certificate)';
}

function printDependencies(dependencies) {
  const entries = Object.entries(dependencies);
  if (entries.length === 0) {
    printField('Dependencies', 'none');
    return;
  }

  console.log('Dependencies:');
  for (const [id, version] of entries) {
    console.log(`  ${escapeForPrinting(id)} ${escapeForPrinting(version)}`);
  }
}

function printContentLayer(layer) {
  if (!layer) {
    printField('Content layer', 'none');
    return;
  }

  printField('Content layer', describeLayerFormat(layer));
  printField('  Media type', layer.mediaType);
  printField('  Layer size', describeLayerSize(layer));
}

function printInfo(pkg) {
  const packagePath = pkg.getPath();
  const { name, packageType, entryPoint, description } = pkg.getConfig().getData();

  printField('Package', `${path.basename(packagePath)} (${packagePath})`);
  printField('Size', formatSize(statSync(packagePath).size));
  printField('Name', name);
  printField('ID', pkg.getId());
  printField('Version', describeVersion(pkg));
  printField('Type', packageType);
  printField('Entry point', entryPoint);
  if (description) {
    printField('Description', description);
  }
  printField('Platform', describePlatform(pkg.getPlatform()));
  printDependencies(pkg.getDependencies());
  printContentLayer(pkg.getContentLayer());
  printField('Signature', describeSignature(pkg));
}

function info(packagePath) {
  if (!statSync(packagePath, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(`Bolt package not found: ${packagePath}`);
  }

  try {
    printInfo(Package.fromPath(packagePath));
  } catch (error) {
    throw new Error(`Cannot read bolt package ${packagePath}:\n${error.message}`);
  }
}

exports.info = info;
