// =====================================================
// MBX Arduino Kit (Uno R3) - blocks, Arduino Uno only
// The modules of the kit are not wired to the Uno: the students
// connect them with jumper wires, so every block has its own pins.
// =====================================================
(function () {
  const R = (typeof rootPath !== "undefined") ? rootPath : "";
  const LED = "#D81B60", RGB = "#c22121", LCD = "#1565C0", SENSOR = "#2E7D32", OUT = "#E65100";
  const ICONS = { [LED]: "kit-led", [LCD]: "kit-lcd", [SENSOR]: "kit-sensor", [OUT]: "kit-output" };

  const icon = (colour) => ({
    "type": "field_image",
    "src": colour === RGB ? `${R}/boards/easy-kids-robot-kit/images/rgb.png` : `${R}/boards/arduino-uno/images/${ICONS[colour]}.svg`,
    "width": 18, "height": 18, "alt": "*"
  });
  const drop = (name, options) => ({ "type": "field_dropdown", "name": name, "options": options });
  const same = (list) => list.map(a => [a, a]);
  // Pins 0 and 1 are left out: they are used by the USB cable (upload, Serial)
  const DIGITAL = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "A0", "A1", "A2", "A3", "A4", "A5"];
  const pin = (name = "PIN") => drop(name, same(DIGITAL));
  const pwmPin = (name = "PIN") => drop(name, ["3", "5", "6", "9", "10", "11"].map(a => ["~" + a, a]));
  const analogPin = (name = "PIN") => drop(name, same(["A0", "A1", "A2", "A3", "A4", "A5"]));
  const onOff = () => drop("STATE", [["ON", "HIGH"], ["OFF", "LOW"]]);
  const num = (name) => ({ "type": "input_value", "name": name, "check": "Number" });
  const any = (name) => ({ "type": "input_value", "name": name });
  const colour = () => ({ "type": "input_value", "name": "COLOR", "check": "Colour" });
  const fill = () => drop("FILL", [["filled", "true"], ["outline", "false"]]);

  // Menu of small pictures, made from kit_icons.js
  const iconMenu = () => drop("ICON", Object.entries(Blockly.unoKitIcons).map(([name, rows]) => {
    let dots = "";
    rows.forEach((row, y) => row.replace(/#+/g, (run, x) => { dots += `M${x} ${y}h${run.length}v1h-${run.length}z`; }));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#fff" d="${dots}"/></svg>`;
    return [{ "src": "data:image/svg+xml," + encodeURIComponent(svg), "width": 32, "height": 32, "alt": name }, name];
  }));

  const command = (col, type, message, args, tooltip) => ({
    type, tooltip,
    "message0": "%1 " + message,
    "args0": [icon(col)].concat(args),
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "colour": col,
    "helpUrl": ""
  });
  const value = (col, type, message, args, output, tooltip) => ({
    type, tooltip, output,
    "message0": "%1 " + message,
    "args0": [icon(col)].concat(args),
    "inputsInline": true,
    "colour": col,
    "helpUrl": ""
  });

  Blockly.defineBlocksWithJsonArray([
    // Colour bubble inside the RGB LED and LCD blocks
    {
      "type": "uno_kit_colour",
      "message0": "%1",
      "args0": [{ "type": "field_colour", "name": "COLOR", "colour": "#ffffff" }],
      "output": "Colour",
      "colour": LCD,
      "tooltip": "Click to choose a colour.",
      "helpUrl": ""
    },

    // ================= LED =================
    command(LED, "uno_kit_led", "LED pin %2 %3", [pin(), onOff()],
      "Turn one LED on or off."),
    command(LED, "uno_kit_led_toggle", "Toggle LED pin %2", [pin()],
      "ON becomes OFF, OFF becomes ON."),
    command(LED, "uno_kit_led_bright", "LED pin %2 brightness %3 %", [pwmPin(), num("VALUE")],
      "Brightness 0 - 100. Only the pins with ~ can do this. Pins 3 and 11 do not work while the buzzer plays."),

    // --- 8 LEDs ---
    command(LED, "uno_kit_leds_setup", "8 LEDs setup: LED1 %2 LED2 %3 LED3 %4 LED4 %5 LED5 %6 LED6 %7 LED7 %8 LED8 %9",
      [1, 2, 3, 4, 5, 6, 7, 8].map(i => pin("P" + i)),
      "Put it in 'on start'. Choose the Uno pin of each LED."),
    command(LED, "uno_kit_leds_one", "LED number %2 %3", [num("NUM"), onOff()],
      "LED number 1 - 8. You can use a variable, for example in a count loop."),
    command(LED, "uno_kit_leds_all", "All 8 LEDs %2", [onOff()], "Turn all 8 LEDs on or off."),
    command(LED, "uno_kit_leds_pattern", "LEDs 1 %2 2 %3 3 %4 4 %5 5 %6 6 %7 7 %8 8 %9",
      [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ "type": "field_checkbox", "name": "L" + i, "checked": i % 2 === 1 })),
      "Tick = the LED is on."),

    // --- RGB LEDs, same blocks as on the MBX board ---
    command(RGB, "uno_kit_rgbled_set_color", "RGBLED %2 number %3 set color %4", [pin(), num("NUM"), colour()],
      "Choose the pin of the wire. RGB LED number 0 - 7. The LEDs change when you use 'show'."),
    command(RGB, "uno_kit_rgbled_fill_color", "RGBLED %2 fill color %3", [pin(), colour()],
      "All 8 RGB LEDs in one colour. The LEDs change when you use 'show'."),
    command(RGB, "uno_kit_rgbled_show", "RGBLED %2 show", [pin()], "Send the colours to the RGB LEDs."),
    command(RGB, "uno_kit_rgbled_clear", "RGBLED %2 clear", [pin()], "Turn all RGB LEDs off at once."),
    command(RGB, "uno_kit_rgbled_rainbow", "RGBLED %2 rainbow with wait %3 ms", [pin(), num("WAIT")],
      "One full rainbow: 256 steps. 30 ms = about 8 seconds. Smaller = faster."),
    command(RGB, "uno_kit_rgbled_brightness", "RGBLED %2 set brightness %3 %", [pin(), num("VALUE")],
      "0 - 100 %. Keep it low (20 %): the 8 RGB LEDs use the small 3.3V supply of the Uno."),

    // --- old RGB blocks: not in the toolbox any more, kept so that saved projects still open ---
    command(LED, "uno_kit_rgb_setup", "RGB LEDs setup: pin %2 brightness %3 %", [pin(), num("VALUE")],
      "Put it in 'on start'. Keep the brightness low (20 %): the 8 RGB LEDs use the small 3.3V supply of the Uno."),
    command(LED, "uno_kit_rgb_one", "RGB LED number %2 colour %3", [num("NUM"), colour()],
      "RGB LED number 1 - 8."),
    command(LED, "uno_kit_rgb_all", "All RGB LEDs colour %2", [colour()], "All 8 RGB LEDs in one colour."),
    command(LED, "uno_kit_rgb_mix", "RGB LED number %2 Red %3 Green %4 Blue %5", [num("NUM"), num("R"), num("G"), num("B")],
      "Mix your own colour, 0 - 255 each."),
    command(LED, "uno_kit_rgb_off", "All RGB LEDs OFF", [], "Turn all RGB LEDs off."),

    // --- 7-segment ---
    command(LED, "uno_kit_seg_setup", "7-Segment setup: A %2 B %3 C %4 D %5 E %6 F %7 G %8",
      ["A", "B", "C", "D", "E", "F", "G"].map(pin),
      "Put it in 'on start'. Choose the Uno pin of each segment A - G."),
    command(LED, "uno_kit_seg_number", "7-Segment show number %2", [num("NUM")], "Shows one digit, 0 - 9. Other numbers show nothing."),
    command(LED, "uno_kit_seg_one", "7-Segment segment %2 %3",
      [drop("SEG", ["A", "B", "C", "D", "E", "F", "G"].map((a, i) => [a, String(i)])), onOff()],
      "Turn one segment on or off. Make your own letters."),
    command(LED, "uno_kit_seg_clear", "7-Segment clear", [], "All segments off."),

    // ================= LCD =================
    command(LCD, "uno_kit_lcd_setup", "LCD setup: SCK %2 MOSI %3 RES %4 DC %5 CS %6 turn %7",
      [pin("SCK"), pin("MOSI"), pin("RES"), pin("DC"), pin("CS"),
        drop("TURN", [["0°", "0"], ["90°", "1"], ["180°", "2"], ["270°", "3"]])],
      "1.54 inch LCD, 240 x 240 dots (ST7789). Put it in 'on start'. SCK 13, MOSI 11 and CS 10 are fast. Other pins also work, but the LCD draws slower."),
    command(LCD, "uno_kit_lcd_fill", "LCD fill screen %2", [colour()],
      "Clears the LCD with one colour. This is also the background colour of the text."),
    command(LCD, "uno_kit_lcd_line", "LCD line %2 show %3 colour %4", [num("LINE"), any("TEXT"), colour()],
      "Big text on line 1 - 8, up to 13 letters. The old text of the line is cleared: good for sensor values. English letters and numbers only."),
    command(LCD, "uno_kit_lcd_text", "LCD text %2 x %3 y %4 size %5 colour %6",
      [any("TEXT"), num("X"), num("Y"), drop("SIZE", same(["1", "2", "3", "4", "5", "6", "8", "10"])), colour()],
      "x = 0 left - 239 right, y = 0 top - 239 bottom. One letter is 6 x 8 dots, times the size. English letters and numbers only."),
    command(LCD, "uno_kit_lcd_shownum", "LCD ShowNum %2 as %3 x %4 y %5 size %6 colour %7",
      [num("NUM"), drop("TYPE", [["auto", "-1"], ["int (25)", "0"], ["float (25.3)", "1"], ["float (25.37)", "2"]]),
        num("X"), num("Y"), drop("SIZE", same(["1", "2", "3", "4", "5", "6", "8", "10"])), colour()],
      "Shows a number, a variable or a sensor value. auto: 25 or 25.37, as needed. int: no decimals. float: 1 or 2 decimals. The old number at the same x, y is cleared."),
    command(LCD, "uno_kit_lcd_showicon", "LCD ShowIcon %2 x %3 y %4 size %5 colour %6",
      [iconMenu(), num("X"), num("Y"), drop("SIZE", same(["1", "2", "3", "4", "5", "6", "8", "10", "12", "15"])), colour()],
      "Shows a picture. x, y = the top left corner. One picture is 16 x 16 dots, times the size. Size 15 = the whole LCD."),
    command(LCD, "uno_kit_lcd_pixel", "LCD dot x %2 y %3 colour %4", [num("X"), num("Y"), colour()], "One dot."),
    command(LCD, "uno_kit_lcd_draw_line", "LCD draw line from x %2 y %3 to x %4 y %5 colour %6",
      [num("X"), num("Y"), num("X2"), num("Y2"), colour()], "A line between two points."),
    command(LCD, "uno_kit_lcd_rect", "LCD rectangle %2 x %3 y %4 width %5 height %6 colour %7",
      [fill(), num("X"), num("Y"), num("W"), num("H"), colour()], "x, y = the top left corner."),
    command(LCD, "uno_kit_lcd_circle", "LCD circle %2 x %3 y %4 radius %5 colour %6",
      [fill(), num("X"), num("Y"), num("RADIUS"), colour()], "x, y = the middle of the circle."),

    // ================= Sensors =================
    // "Number" first: a variable made from this block must become a number (see generators_variables.js)
    value(SENSOR, "uno_kit_button", "Switch pin %2 is pressed", [pin()], ["Number", "Boolean"],
      "True while the switch (SW1 or SW2) is pressed."),
    command(SENSOR, "uno_kit_button_wait", "Wait until switch pin %2 is pressed", [pin()],
      "Waits here until the switch is pressed and let go."),
    value(SENSOR, "uno_kit_vr", "Knob VR pin %2 %3", [analogPin(), drop("UNIT", [["number 0 - 1023", "RAW"], ["percent 0 - 100", "PERCENT"]])], "Number",
      "Reads the knob VR1 or VR2."),
    value(SENSOR, "uno_kit_ldr", "Light sensor LDR pin %2 %3", [analogPin(), drop("UNIT", [["number 0 - 1023", "RAW"], ["percent 0 - 100", "PERCENT"]])], "Number",
      "More light = bigger number. The LDR of the kit uses 3.3V, so the value goes up to about 675, not 1023. 675 = 100 %."),
    value(SENSOR, "uno_kit_dht", "DHT22 pin %2 %3", [pin(), drop("WHAT", [["temperature (°C)", "false"], ["humidity (%)", "true"]])], "Number",
      "Temperature or humidity. The DHT22 gives a new value every 2 seconds. NAN or ? means the sensor does not answer: check the wire."),
    value(SENSOR, "uno_kit_distance", "Ultrasonic distance (cm) Trig %2 Echo %3", [pin("TRIG"), pin("ECHO")], "Number",
      "Distance in cm, about 2 - 400. 999 = nothing seen, or a wire is loose."),

    // ================= Motor, relay, buzzer =================
    command(OUT, "uno_kit_motor", "Motor (FAN) pin %2 speed %3 %", [pwmPin(), num("SPEED")],
      "Speed 0 - 100. It turns in one direction only."),
    command(OUT, "uno_kit_motor_stop", "Stop motor pin %2", [pwmPin()], "Stop the motor."),
    command(OUT, "uno_kit_relay", "Relay pin %2 %3", [pin(), onOff()],
      "ON: COM is connected to NO. OFF: COM is connected to NC."),
    // Old buzzer blocks: not in the menu any more, kept so that saved projects still open
    command(OUT, "uno_kit_buzzer_note", "Buzzer pin %2 play note %3 for %4 seconds",
      [pin(), drop("NOTE", [
        ["C4 Do", "262"], ["D4 Re", "294"], ["E4 Mi", "330"], ["F4 Fa", "349"], ["G4 Sol", "392"], ["A4 La", "440"], ["B4 Ti", "494"],
        ["C5 Do", "523"], ["D5 Re", "587"], ["E5 Mi", "659"], ["F5 Fa", "698"], ["G5 Sol", "784"], ["A5 La", "880"], ["B5 Ti", "988"], ["C6 Do", "1047"]
      ]), num("TIME")],
      "Plays one note, then goes on."),
    command(OUT, "uno_kit_buzzer_tone", "Buzzer pin %2 play %3 Hz for %4 seconds", [pin(), num("FREQ"), num("TIME")],
      "Plays any sound, 31 Hz and higher, then goes on. The buzzer is loudest near 2700 Hz."),
    command(OUT, "uno_kit_buzzer_on", "Buzzer pin %2 sound ON %3 Hz", [pin(), num("FREQ")],
      "The sound goes on until 'sound OFF'. The program does not wait."),
    command(OUT, "uno_kit_buzzer_off", "Buzzer pin %2 sound OFF", [pin()], "Stop the sound."),
  ]);

  // ================= Buzzer, same blocks as the MBX board =================
  // Made from easy-kids-robot-kit/blocks/blocks_buzzer.js + the icon + a pin menu
  // (the MBX board always uses GPIO16, on the kit the students choose the pin)
  const mbxBuzzer = (mbxType, withPin, tooltip) => {
    const mbx = Blockly.Blocks[mbxType];
    Blockly.Blocks["uno_kit_mbx_" + mbxType] = {
      init: function () {
        mbx.init.call(this);
        const input = this.inputList[0];
        if (withPin) { // "buzzer tone ..." -> "buzzer [A5] tone ..."
          const label = input.fieldRow[0];
          label.setValue(label.getText().replace(/^buzzer /, ""));
          input.insertFieldAt(0, new Blockly.FieldDropdown(same(DIGITAL)), "PIN");
          input.insertFieldAt(0, "buzzer");
        }
        input.insertFieldAt(0, new Blockly.FieldImage(`${R}/images/icon/IO.png`, 18, 18, "*"));
        this.setTooltip(tooltip);
      }
    };
  };
  mbxBuzzer("buzzer_tone", true, "Plays any sound, then goes on. A higher frequency = a higher sound.");
  mbxBuzzer("buzzer_notes", true, "Plays one note or a song, then goes on. Click the note to choose.");
  mbxBuzzer("buzzer_volume", false, "Volume 0 - 100, for the next sounds. Without this block it is 100.");
})();
