# bolt info Command Overview

## Purpose

The `bolt info` command displays a human-readable summary of a bolt package.
To get the package components as files, use [`bolt extract`](extract.md).

## Usage

```
bolt info <package.bolt>
```

- `<package.bolt>` is a bolt package.

## Reported information

| Field           | Description                                                                       |
|-----------------|-----------------------------------------------------------------------------------|
| `Package`       | The package file name and its absolute path.                                      |
| `Size`          | The size of the `.bolt` file on disk.                                             |
| `Name`          | The human-readable package name.                                                  |
| `ID`            | The package id.                                                                   |
| `Version`       | The package version, the `versionName` when it differs, and whether the version is a `[release]` or `[development]` build. |
| `Type`          | The package type (`base`, `runtime`, `application`, `service` or `resource`).     |
| `Entry point`   | The package entry point.                                                          |
| `Description`   | The package description, when present.                                            |
| `Platform`      | The target architecture, OS and optional variant, or `any` when the package declares no platform. |
| `Dependencies`  | The package dependencies (id and version), or `none`.                            |
| `Content layer` | The layer format, media type and size, or `none`. The size does not include the dm-verity hash tree, unless the report says so. |
| `Signature`     | Whether the package is `signed` or `unsigned`, and whether a signing certificate is present. The signature is not verified. |

## Example

```
bolt info com.example.app+1.2.3.bolt
```
