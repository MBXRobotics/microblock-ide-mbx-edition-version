// =====================================================
// Line Follower (16 sensors) - blocks, Arduino Nano only
// Board: MBX LineFollowing + 16 Sensor Array
// S0 = far left ... S15 = far right
// =====================================================
(function () {
  const COLOUR = "#00838F";
  const R = (typeof rootPath !== "undefined") ? rootPath : "";
  const icon = () => ({
    "type": "field_image", "src": `${R}/boards/arduino-nano/images/line-follower.svg`,
    "width": 18, "height": 18, "alt": "*"
  });
  const num = (name) => ({ "type": "input_value", "name": name, "check": "Number" });
  const lineType = () => ({
    "type": "field_dropdown", "name": "LINE",
    "options": [["Solid \u2500", "SOLID"], ["Dashed ---", "DASHED"]]
  });
  const direction = () => ({
    "type": "field_dropdown", "name": "DIR",
    "options": [["Left \u2190", "LEFT"], ["Right \u2192", "RIGHT"]]
  });
  const command = (type, message0, args0, tooltip) => ({
    type, message0, args0, tooltip,
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "colour": COLOUR,
    "helpUrl": ""
  });

  const led = () => ({
    "type": "field_dropdown", "name": "LED",
    "options": [["Both", "2"], ["Left (LED1)", "0"], ["Right (LED2)", "1"]]
  });

  // 16 number boxes in 2 rows of 8
  const sensorValues = (type, title, value, tooltip) => {
    const row = (from) => ({
      message: Array.from({ length: 8 }, (_, i) => `S${from + i} %${i + 1}`).join("  ") + " %9",
      args: Array.from({ length: 8 }, (_, i) => ({
        "type": "field_number", "name": "V" + (from + i), "value": value, "min": 0, "max": 1023, "precision": 1
      })).concat([{ "type": "input_dummy" }])
    });
    const a = row(0), b = row(8);
    return {
      type, tooltip,
      "message0": `%1 ${title} %2`,
      "args0": [icon(), { "type": "input_dummy" }],
      "message1": a.message, "args1": a.args,
      "message2": b.message, "args2": b.args,
      "inputsInline": false,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "helpUrl": ""
    };
  };

  Blockly.defineBlocksWithJsonArray([
    // --- sensors & setup ---
    command("nano_lf_read_sensor", "%1 Show Sensors Values every %2 ms",
      [icon(), { "type": "field_number", "name": "DELAY", "value": 200, "min": 1, "max": 10000, "precision": 1 }],
      "Shows S0-S15 in the Serial Monitor (115200), again and again (never stops). Use it to find the Min and Max values."),
    command("nano_lf_line_mode", "%1 Line Mode: %2",
      [icon(), { "type": "field_dropdown", "name": "MODE", "options": [["Black", "BLACK"], ["White", "WHITE"]] }],
      "Black = black line on white floor. White = white line on black floor."),
    sensorValues("nano_lf_set_min", "Set Min Values", 10, "Lowest value of each sensor (0-1023), seen on white."),
    sensorValues("nano_lf_set_max", "Set Max Values", 1000, "Highest value of each sensor (0-1023), seen on black."),

    command("nano_lf_auto_calibrate", "%1 Auto Calibrate Sensors: Speed %2 %", [icon(), num("SPEED")],
      "Put the robot on a straight line, line under the middle. It turns left and right by itself, learns the Min and Max of all sensors, goes back to the line and stops. Set the Line Mode first."),

    command("nano_lf_hand_calibrate", "%1 Calibrate by Hand (LED blinks until ready)", [icon()],
      "Turn the robot by hand left and right over the line, 2 - 3 times. The LED on the Arduino (D13) blinks and stops by itself when the sensors are ready. The wheels do not move. If the LED does not stop, turn wider and slower. Set the Line Mode first."),

    // --- switch SW1 (D2) ---
    command("nano_sw_blink_start", "%1 Blink Arduino LED until SW1 is pressed", [icon()],
      "The LED on the Arduino (D13) blinks. Press SW1 and let go: the program goes on after half a second."),
    command("nano_sw_wait_start", "%1 Wait for Start (press SW1)", [icon()],
      "Wait here until the switch SW1 (D2) is pressed, then wait half a second and go on."),
    {
      "type": "nano_sw_pressed",
      "message0": "%1 SW1 is pressed",
      "args0": [icon()],
      "output": "Boolean",
      "colour": COLOUR,
      "tooltip": "True while the switch SW1 (D2) is pressed.",
      "helpUrl": ""
    },

    // --- fan (D10) ---
    command("nano_fan_speed", "%1 Fan (EDF) %2 Speed %3 %",
      [icon(), { "type": "field_dropdown", "name": "TYPE", "options": [["MOSFET (J4)", "MOSFET"], ["ESC signal", "ESC"]] }, num("SPEED")],
      "Fan speed 0-100. Choose how the fan is connected: ESC signal = the ESC signal wire is on D10. MOSFET (J4) = the fan is on the connector J4. Speeds up slowly. The first time with an ESC it waits 3 seconds."),
    command("nano_fan_stop", "%1 Stop Fan", [icon()], "Stop the fan at once."),

    // --- motors ---
    command("nano_motor_move", "%1 Move %2 Speed %3 %",
      [icon(), {
        "type": "field_dropdown", "name": "DIR",
        "options": [["Forward", "forward"], ["Backward", "backward"], ["Turn Left", "turnLeft"],
          ["Turn Right", "turnRight"], ["Spin Left", "spinLeft"], ["Spin Right", "spinRight"]]
      }, num("SPEED")],
      "Move until another motor block. Turn = one wheel moves. Spin = the wheels move in opposite directions."),
    command("nano_motor_lr", "%1 Motor Left %2 % Right %3 %", [icon(), num("LEFT"), num("RIGHT")],
      "Speed of each side, -100 to 100 (minus = backward)."),
    command("nano_motor_stop", "%1 Stop Motors", [icon()], "Stop both motors with brake. The fan keeps running."),

    // --- RGB LEDs (D8) ---
    command("nano_led_color", "%1 LED %2 Color %3",
      [icon(), led(), {
        "type": "field_dropdown", "name": "COLOR",
        "options": [["Red", "255, 0, 0"], ["Green", "0, 255, 0"], ["Blue", "0, 0, 255"], ["Yellow", "255, 255, 0"],
          ["Orange", "255, 100, 0"], ["Purple", "160, 0, 255"], ["Cyan", "0, 255, 255"], ["White", "255, 255, 255"], ["Off", "0, 0, 0"]]
      }],
      "Set the colour of the 2 RGB LEDs on the sensor board."),
    command("nano_led_rgb", "%1 LED %2 Red %3 Green %4 Blue %5", [icon(), led(), num("R"), num("G"), num("B")],
      "Mix your own colour, 0-255 each."),

    // --- follow line ---
    command("nano_lf_follow", "%1 Follow Line %2 (Continuous): Speed %3 % Kp %4 Kd %5",
      [icon(), lineType(), num("SPEED"), num("KP"), num("KD")],
      "One step of line following. Put it inside a forever loop."),
    command("nano_lf_follow_time", "%1 Follow Line %2 for Time (Auto Stop): Speed %3 % Kp %4 Kd %5 Time %6 ms",
      [icon(), lineType(), num("SPEED"), num("KP"), num("KD"), num("TIME")],
      "Follow the line for the given time, then stop."),
    command("nano_lf_cross", "%1 Follow Line %2 until Cross (Auto Stop): Speed %3 % Kp %4 Kd %5",
      [icon(), lineType(), num("SPEED"), num("KP"), num("KD")],
      "Follow the line until S0, S1, S14 and S15 all see a line, then stop."),
    command("nano_lf_fork", "%1 Follow Line until Fork (Auto Stop): Speed %2 % Kp %3 Kd %4",
      [icon(), num("SPEED"), num("KP"), num("KD")],
      "Follow the line until S0 and S15 both see a line, then stop."),
    command("nano_lf_90", "%1 Follow Line until 90° %2 (Auto Stop): Speed %3 % Kp %4 Kd %5",
      [icon(), direction(), num("SPEED"), num("KP"), num("KD")],
      "Follow the line until the 2 outer sensors on that side see a line (Left = S0 S1, Right = S14 S15), then stop."),
    command("nano_lf_turn", "%1 Turn %2 to Line (Auto Stop): Speed %3 %",
      [icon(), direction(), num("SPEED")],
      "Spin until the middle sensors (S7, S8) find the next line, then stop. Gives up after 3 seconds."),
    {
      "type": "nano_lf_position",
      "message0": "%1 Get Position",
      "args0": [icon()],
      "output": "Number",
      "colour": COLOUR,
      "tooltip": "Line position: 0 = left (S0), 750 = middle, 1500 = right (S15).",
      "helpUrl": ""
    }
  ]);
})();
