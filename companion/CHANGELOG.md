# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The feedbacks for Program 1 to 3, Session, Beep, Blink and Seconds use the normal button style settings. The colours for a light that is on are kept. When a light is off, the button shows its own colours instead of the separate "off" colours.

### Fixed

- The module connects again after the adapter closes the connection. A button pressed in the meantime is sent once the connection is back.
- The timer state is Stopped only when the green, yellow and red lights are all off. It used to change to Stopped whenever the red light went off, and stayed the same when the green or yellow light went off.

## [1.1.2]

- Last release for Companion 2.
