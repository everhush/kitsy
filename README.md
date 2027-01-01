# Kitsy: Offline tools for PDFs, images, video and everyday files

An offline browser toolbox for editing and converting images, PDFs, videos, audio and everyday files without uploading them to a processing server.

You can also organize files and record your screen, camera or microphone. Install Kitsy as a progressive web app and use supported tools offline after their assets have loaded.

[Open Kitsy](https://kitsy.rituraj.is-a.dev) · [Report an issue](https://github.com/everhush/kitsy/issues) · [Community](https://discord.gg/w9Bv83aex3)

## What you can do

| Category | Examples |
| --- | --- |
| Images | Convert, resize, crop, rotate, remove backgrounds and create collages |
| PDF | Merge, split, reorder, compress, watermark, sign and convert pages |
| Video | Convert, trim, merge, resize, extract audio or frames |
| Audio | Convert, trim, merge, adjust volume and record |
| Files and documents | View supported documents, create ZIP archives, extract ZIP files |
| Data and tasks | Convert CSV and JSON, format JSON and manage a to-do list |
| Recording | Record your screen, camera or microphone with browser permission |

See the [complete registered tool list](TECHNICAL.md#registered-tools) for exact capabilities.

## Get started

1. Open the app in a compatible browser.
2. Search for the tool you need and choose your file.
3. Configure the available options and run the operation.
4. Preview or download the result. Optional Google Drive integration lets you save outputs and sync your to-do list when connected.

## Privacy and offline use

File processing takes place locally rather than uploading files to a processing service. Google Drive is optional and needs online authorization. The app works locally without connecting Drive. Some tools require initial downloads and browser permissions. Large files may exceed device memory and supported formats vary by browser. Keep backups of important files.

## Build or contribute

See the [technical reference](TECHNICAL.md) for the complete architecture, tool registry, Google Drive setup, offline behavior, security, development commands and tests. Start with the [development guide](TECHNICAL.md#development).

## License

[Apache License 2.0](LICENSE).
