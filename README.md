# Skydeck Omarchy Plugin

An Omarchy top-bar widget for [Skydeck](https://github.com/KoffForAll/skydeck),
a multi-place weather app that combines Open-Meteo, Yr/MET Norway, and FMI.

The widget shows the home place's temperature, wind speed, and rain chance. It
opens Skydeck with a left click and refreshes the forecast immediately with a
right click. Wind is shown in the unit selected in Skydeck (`km/h` or `m/s`). The hover tooltip
shows the date and time of the last successful forecast. Cached data is marked
old after 30 minutes or when its update time cannot be verified; the last
good forecast is retained if a cache read fails. If there is no cached
forecast, the widget stays available to open Skydeck or refresh it.

## Language

With Skydeck 0.4.0 or newer, the widget follows the app language choice (Auto, English, Suomi or Deutsch). Older app versions use the Omarchy language. Missing translations fall back to English.

## Requirements

- Omarchy 4.5 or newer
- The `skydeck` application installed and available in `PATH`
- The `skydeck-refresh.timer` user unit installed by the Skydeck package

## Install

Install Skydeck first, then copy this repository's contents to:

```sh
mkdir -p ~/.config/omarchy/plugins/antti.skydeck
cp -R ./*.qml manifest.json i18n ~/.config/omarchy/plugins/antti.skydeck/
omarchy-restart-shell
```

Add `antti.skydeck` to a bar layout through Omarchy's plugin controls. The
widget reads `state.json` from `$XDG_STATE_HOME/skydeck/`, falling back to
`~/.local/state/skydeck/`.

## Remove

Remove the plugin directory and remove `antti.skydeck` from the bar layout:

```sh
rm -rf ~/.config/omarchy/plugins/antti.skydeck
omarchy-restart-shell
```

Removing the widget does not remove Skydeck, its saved places, or its forecast
state.

## License and data attribution

This plugin is MIT-licensed. Skydeck's weather data comes from Open-Meteo,
Yr/MET Norway, and the Finnish Meteorological Institute. Yr/MET Norway and FMI
data are CC BY 4.0; see the [Skydeck README](https://github.com/KoffForAll/skydeck#readme)
for the application-level attribution and source details.
