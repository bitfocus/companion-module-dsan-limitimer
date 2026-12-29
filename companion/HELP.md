# DSAN Limitimer

Controls a DSAN Limitimer speaker timer, and shows its time and lights.

## What you need

- A DSAN TP-2000X
- A Global Caché TP2SL, which connects the TP-2000X to the network

Enter the address of the Global Caché adapter. The port is 4999 by default.

## Actions

- Start/Stop, Repeat and Clear the timer
- Total Time and Sum-up Time up or down
- Select Program 1 to 3 or Session
- Turn Seconds, Beep and Blink on or off

There is a ready-made button for each one.

## Feedbacks

- **Change color from state** gives the button a different color for Running, Sum-up, Overtime and Stopped.
- There is one feedback each for Program 1 to 3, Session, Seconds, Beep and Blink.

## Variables

- `time`, `time_m` and `time_s`: the current time, its minutes and its seconds
- `state`: `Running`, `Sum-up`, `Overtime` or `Stopped`
- `P1`, `P2`, `P3`, `Session`, `Beep`, `Blink` and `Seconds`: `On` or `Off`

Apart from the time, they are empty until the Limitimer has sent that light.

## When the adapter closes the connection

The adapter can close the connection when it is idle.
The module then connects again after a second.
A button pressed in the meantime is sent as soon as the connection is back, but not if that takes more than 3 seconds.
