// =====================================================
// Line Follower (16 sensors) - C++ generators, Arduino Nano only
//
// Adapted from EasyKids_PID.h (EasyKids3in1 library) for the
// MBX LineFollowing board + 16 Sensor Array:
//  - 16 x QRE1113 read through one 74HCT4067 (S0-S3 = A0-A3, Z = A4)
//  - black reads HIGH on this board (the EasyKids sensor reads LOW)
//  - 2 x TB6612: left = D3 (PWM) D5 D4, right = D11 (PWM) D6 D7
//  - S0 = far left, S15 = far right (seen from above, connector at the back)
// =====================================================
(function () {
  const LINE_FOLLOWER_CPP = `
// ===== Line Follower: 16 sensors =====
const int NumSensor = 16;
const int setPoint = (NumSensor - 1) * 100 / 2;   // 750 = line in the middle

int Sensor_Min[NumSensor] = {10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10};
int Sensor_Max[NumSensor] = {1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000};
int Sensor_Line[NumSensor];                       // 1 - 100, 100 = fully on the line
bool invertedLine = false;                        // false = black line, true = white line
int lastPosition = setPoint;
const int nearLine = 250;                         // 250 = 2.5 sensors to each side
const int wideLine = 6;                           // 6 sensors or more = crossing or corner
int lineSide = setPoint;                          // side to search when the line is lost
float previous_error = 0;
const float smoothTurn = 0.12;                    // 1 = steer at once, smaller = softer
float steering = 0;                               // steering now

// Runs once, the first time a Line Follower block is used
void lineFollowerSetup() {
  static bool ready = false;
  if (ready) return;
  ready = true;
  pinMode(A0, OUTPUT);   // 4067 S0
  pinMode(A1, OUTPUT);   // 4067 S1
  pinMode(A2, OUTPUT);   // 4067 S2
  pinMode(A3, OUTPUT);   // 4067 S3
  pinMode(A4, INPUT);    // 4067 Z
  pinMode(3, OUTPUT);    // PWM_L
  pinMode(5, OUTPUT);    // L_IN1
  pinMode(4, OUTPUT);    // L_IN2
  pinMode(11, OUTPUT);   // PWM_R
  pinMode(6, OUTPUT);    // R_IN1
  pinMode(7, OUTPUT);    // R_IN2
  // Faster analogRead (26 us), so all 16 sensors take about 2 ms
  ADCSRA = (ADCSRA & 0xF8) | 0x05;
}

// Read one sensor, 0 - 15
int analogSensor(int num) {
  lineFollowerSetup();
  digitalWrite(A0, num & 1);
  digitalWrite(A1, num & 2);
  digitalWrite(A2, num & 4);
  digitalWrite(A3, num & 8);
  delayMicroseconds(10);
  analogRead(A4);          // first reading after switching is not exact
  return analogRead(A4);
}

// ----- Motors, speed -100 to 100 -----
void motorPins(int pwm, int in1, int in2, int speedM) {
  speedM = constrain(speedM, -100, 100);
  digitalWrite(in1, speedM > 0);
  digitalWrite(in2, speedM < 0);
  analogWrite(pwm, map(abs(speedM), 0, 100, 0, 255));
}

void motorLeftRight(int leftSpeed, int rightSpeed) {
  lineFollowerSetup();
  motorPins(3, 5, 4, leftSpeed);
  motorPins(11, 6, 7, rightSpeed);
}

void forward(int speedM)   { motorLeftRight(speedM, speedM); }
void backward(int speedM)  { motorLeftRight(-speedM, -speedM); }
void turnLeft(int speedM)  { motorLeftRight(0, speedM); }
void turnRight(int speedM) { motorLeftRight(speedM, 0); }
void spinLeft(int speedM)  { motorLeftRight(-speedM, speedM); }
void spinRight(int speedM) { motorLeftRight(speedM, -speedM); }

// Stop with brake
void motorStopAll() {
  lineFollowerSetup();
  digitalWrite(5, HIGH);
  digitalWrite(4, HIGH);
  digitalWrite(6, HIGH);
  digitalWrite(7, HIGH);
  analogWrite(3, 255);
  analogWrite(11, 255);
}

// ----- Settings -----
void setSensorMin(int s0, int s1, int s2, int s3, int s4, int s5, int s6, int s7,
                  int s8, int s9, int s10, int s11, int s12, int s13, int s14, int s15) {
  int v[NumSensor] = {s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15};
  for (int i = 0; i < NumSensor; i++) Sensor_Min[i] = v[i];
}

void setSensorMax(int s0, int s1, int s2, int s3, int s4, int s5, int s6, int s7,
                  int s8, int s9, int s10, int s11, int s12, int s13, int s14, int s15) {
  int v[NumSensor] = {s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15};
  for (int i = 0; i < NumSensor; i++) Sensor_Max[i] = v[i];
}

void whiteLine() { invertedLine = true; }
void blackLine() { invertedLine = false; }

// ----- Line position -----
// Read all 16 sensors into Sensor_Line[]
void scanLine() {
  for (int i = 0; i < NumSensor; i++) {
    int value = 1;
    int raw = analogSensor(i);
    if (Sensor_Max[i] > Sensor_Min[i]) {
      raw = constrain(raw, Sensor_Min[i], Sensor_Max[i]);
      value = map(raw, Sensor_Min[i], Sensor_Max[i], 1, 100);
      if (invertedLine) value = 101 - value;
    }
    Sensor_Line[i] = value;
  }
}

bool onLine(int num) { return Sensor_Line[num] > 50; }

// 0 = line under S0 (left), 750 = middle, 1500 = under S15 (right)
int linePosition(bool dashed) {
  long avgNear = 0, sumNear = 0;                 // sensors near the last position
  long avg = 0, sum = 0;                         // all sensors
  int count = 0;
  for (int i = 0; i < NumSensor; i++) {
    if (!onLine(i)) continue;
    count++;
    avg += (long)Sensor_Line[i] * (i * 100);
    sum += Sensor_Line[i];
    if (abs(i * 100 - lastPosition) <= nearLine) {
      avgNear += (long)Sensor_Line[i] * (i * 100);
      sumNear += Sensor_Line[i];
    }
  }

  if (sum == 0) {
    if (dashed) lastPosition = setPoint;                    // gap: go straight
    else if (lineSide <= setPoint) lastPosition = 0;        // lost on the left
    else lastPosition = (NumSensor - 1) * 100;              // lost on the right
  } else if (count >= wideLine && sumNear > 0) {
    lineSide = avg / sum;          // crossing or corner: keep going, remember the side
  } else {
    // Look near the last position first, so another line at the side does not pull
    if (sumNear > 0) lastPosition = avgNear / sumNear;
    else lastPosition = avg / sum;
    lineSide = lastPosition;
  }
  return lastPosition;
}

int readline() {
  scanLine();
  return linePosition(false);
}

// ----- PID, one step -----
void trackStep(int min_speed, float iKP, float iKD, bool dashed) {
  float KP = iKP / 10;
  float KD = iKD / 10;
  scanLine();
  float errors = linePosition(dashed) - setPoint;         // + = line is on the right
  float output = (KP * errors) + (KD * (errors - previous_error));
  previous_error = errors;
  steering += (output - steering) * smoothTurn;           // no sudden jumps
  motorLeftRight(constrain(min_speed + steering, -100, 100),
                 constrain(min_speed - steering, -100, 100));
}

void trackLine(int speed, float iKP, float iKD)       { trackStep(speed, iKP, iKD, false); }
void trackDashedLine(int speed, float iKP, float iKD) { trackStep(speed, iKP, iKD, true); }

// ----- Follow for a time -----
void followTime(int speed, float iKP, float iKD, long setTime, bool dashed) {
  unsigned long timeSince = millis();
  while ((long)(millis() - timeSince) < setTime) trackStep(speed, iKP, iKD, dashed);
  motorStopAll();
}

void lineTime(int speed, float iKP, float iKD, long setTime)       { followTime(speed, iKP, iKD, setTime, false); }
void dashedLineTime(int speed, float iKP, float iKD, long setTime) { followTime(speed, iKP, iKD, setTime, true); }

// ----- Follow until ... -----
void followCross(int speed, float iKP, float iKD, bool dashed) {
  do {
    trackStep(speed, iKP, iKD, dashed);
  } while (!(onLine(0) && onLine(1) && onLine(NumSensor - 2) && onLine(NumSensor - 1)));
  motorStopAll();
}

void lineCross(int speed, float iKP, float iKD)       { followCross(speed, iKP, iKD, false); }
void dashedLineCross(int speed, float iKP, float iKD) { followCross(speed, iKP, iKD, true); }

void lineFork(int speed, float iKP, float iKD) {
  do {
    trackStep(speed, iKP, iKD, false);
  } while (!(onLine(0) && onLine(NumSensor - 1)));
  motorStopAll();
}

void line90Left(int speed, float iKP, float iKD) {
  do {
    trackStep(speed, iKP, iKD, false);
  } while (!(onLine(0) && onLine(1)));
  motorStopAll();
}

void line90Right(int speed, float iKP, float iKD) {
  do {
    trackStep(speed, iKP, iKD, false);
  } while (!(onLine(NumSensor - 1) && onLine(NumSensor - 2)));
  motorStopAll();
}

// ----- Turn until the 2 middle sensors find a line -----
bool middleOnLine() {
  scanLine();
  return onLine(NumSensor / 2 - 1) || onLine(NumSensor / 2);
}

void turnToLine() {
  const unsigned long giveUp = 3000;                      // ms, never spin forever
  unsigned long timeSince = millis();
  delay(70);
  while (middleOnLine() && millis() - timeSince < giveUp) {}    // leave the old line
  while (!middleOnLine() && millis() - timeSince < giveUp) {}   // find the new line
  motorStopAll();
  lastPosition = setPoint;
  lineSide = setPoint;
  previous_error = 0;
}

void lineTurnLeft(int speedM)  { spinLeft(speedM);  turnToLine(); }
void lineTurnRight(int speedM) { spinRight(speedM); turnToLine(); }

// ----- Auto calibrate -----
// Read all sensors and remember the lowest and highest values
void learnSensors() {
  for (int i = 0; i < NumSensor; i++) {
    int raw = analogSensor(i);
    if (raw < Sensor_Min[i]) Sensor_Min[i] = raw;
    if (raw > Sensor_Max[i]) Sensor_Max[i] = raw;
  }
}

// Learn until this sensor has seen the line and the floor (gives up after 3 seconds)
void learnUntil(int num) {
  int floorValue = analogSensor(num);
  unsigned long timeSince = millis();
  while (Sensor_Max[num] - Sensor_Min[num] < 150 && millis() - timeSince < 3000) learnSensors();
  // go on until the line has passed this sensor
  timeSince = millis();
  while (abs(analogSensor(num) - floorValue) > 75 && millis() - timeSince < 300) learnSensors();
}

// Put the robot with the line under the middle. It turns left, then right, so
// every sensor crosses the line, then goes back to the line and stops.
void autoCalibrate(int speedM) {
  for (int i = 0; i < NumSensor; i++) {
    Sensor_Min[i] = 1023;
    Sensor_Max[i] = 0;
  }
  spinLeft(speedM);
  learnUntil(NumSensor - 1);
  spinRight(speedM);
  learnUntil(0);
  motorStopAll();
  delay(200);

  Serial.begin(115200);
  for (int i = 0; i < NumSensor; i++) {
    Serial.print(F("S"));
    Serial.print(i);
    Serial.print(F(" min "));
    Serial.print(Sensor_Min[i]);
    Serial.print(F(" max "));
    Serial.print(Sensor_Max[i]);
    if (Sensor_Max[i] - Sensor_Min[i] < 100) {   // did not see the line: do not use it
      Sensor_Max[i] = Sensor_Min[i];
      Serial.print(F("  NOT USED"));
    }
    Serial.println();
  }

  spinLeft(speedM);                              // back to the line
  unsigned long timeSince = millis();
  while (!middleOnLine() && millis() - timeSince < 3000) {}
  motorStopAll();
  delay(200);
  for (int i = 0; i < 40; i++) {                 // small steps until the line is in the middle
    lastPosition = setPoint;
    int error = readline() - setPoint;
    if (abs(error) <= 150) break;
    if (error < 0) spinLeft(speedM);
    else spinRight(speedM);
    delay(20);
    motorStopAll();
    delay(80);
  }
  lastPosition = setPoint;
  lineSide = setPoint;
  previous_error = 0;
}

// ----- Show the sensor values in the Serial Monitor (never stops) -----
void readSensor(int wait) {
  Serial.begin(115200);
  while (1) {
    for (int i = 0; i < NumSensor; i++) {
      Serial.print(F("S"));
      Serial.print(i);
      Serial.print(F("="));
      Serial.print(analogSensor(i));
      Serial.print(F("  "));
    }
    Serial.println();
    delay(wait);
  }
}
// ===== end of Line Follower =====
`;

  // Adapted from EasyKids_Switch.h: button SW1 (KEY1) on D2, pressed = LOW
  const SWITCH_CPP = `
// ===== Switch SW1 (D2) =====
const int sw = 2;

// true while the switch is pressed
bool sw_Start() {
  pinMode(sw, INPUT_PULLUP);
  if (digitalRead(sw) == HIGH) return false;
  delay(5);                                      // still pressed? (ignores electric noise)
  return digitalRead(sw) == LOW;
}

// Wait until the switch is pressed (for at least "hold" ms) and released
void waitForStart(unsigned int hold = 50) {
  while (sw_Start()) {}    // let go of the last press first
  unsigned long timeSince = millis();
  while (millis() - timeSince < hold) {
    if (!sw_Start()) timeSince = millis();
  }
  while (sw_Start()) {}
  delay(500);              // time to take your hand away
}

// Blink the LED of the Arduino (D13) until the switch is pressed and released
void blinkUntilStart() {
  pinMode(LED_BUILTIN, OUTPUT);
  while (sw_Start()) {}                          // let go of the last press first
  while (!sw_Start()) digitalWrite(LED_BUILTIN, (millis() / 250) % 2);
  while (sw_Start()) {}
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);                                    // time to take your hand away
}
// ===== end of Switch =====
`;

  // Suction fan (EDF) on D10
  const FAN_CPP = `
// ===== Fan (EDF) on D10 =====
const int FAN_ESC = 1;       // D10 is the signal wire of an ESC (1000 - 2000 us, 50 Hz)
const int FAN_MOSFET = 2;    // D10 drives the MOSFET Q1, fan on J4 (PWM)
int fanType = 0;             // 0 = fan not used yet
int fanNow = 0;              // speed now, 0 - 100

void fanOutput(int speedF) {
  fanNow = speedF;
  if (fanType == FAN_ESC) OCR1B = (1000 + speedF * 10) * 2 - 1;     // 0.5 us per step
  else if (fanType == FAN_MOSFET) analogWrite(10, map(speedF, 0, 100, 0, 255));
}

void fanStop() { fanOutput(0); }

// Set the fan speed, 0 - 100. Speeds up slowly (about 1 second for 0 to 100).
// The first time with an ESC it waits 3 seconds, so the ESC can get ready.
void fanSpeed(int type, int speedF) {
  speedF = constrain(speedF, 0, 100);
  if (type != fanType) {
    digitalWrite(10, LOW);
    pinMode(10, OUTPUT);
    fanType = type;
    TCCR1A = 0;
    if (type == FAN_ESC) {
      TCCR1B = _BV(WGM13) | _BV(WGM12) | _BV(CS11);   // Timer1: 50 Hz
      ICR1 = 39999;
      TCNT1 = 0;
      fanOutput(0);
      TCCR1A = _BV(COM1B1) | _BV(WGM11);
      delay(3000);
    } else {
      TCCR1B = _BV(CS11) | _BV(CS10);                 // Timer1: normal PWM
      TCCR1A = _BV(WGM10);
      fanOutput(0);
    }
  }
  while (fanNow != speedF) {
    fanOutput(fanNow < speedF ? fanNow + 1 : fanNow - 1);
    delay(10);
  }
}
// ===== end of Fan =====
`;

  // 2 x WS2812 (LED1 = left, LED2 = right) on D8
  const RGB_CPP = `
// ===== RGB LEDs on D8 =====
const int LED_BRIGHTNESS = 50;   // of 255. Keep it low: the LEDs use the small 3V3 supply of the Nano
byte ledData[6];                 // green, red, blue for LED1 and LED2

// Send ledData to the LEDs (WS2812 timing for a 16 MHz Nano, D8 = PB0)
void ledShow() {
  pinMode(8, OUTPUT);
  byte oldSREG = SREG;
  cli();
  for (byte i = 0; i < 6; i++) {
    byte b = ledData[i];
    byte n = 8;
    asm volatile(
      "1: sbi %[port], 0 \\n\\t"                      // high
      "nop \\n\\t" "nop \\n\\t" "nop \\n\\t"
      "sbrs %[b], 7 \\n\\t"
      "cbi %[port], 0 \\n\\t"                         // bit 0: low after 0.4 us
      "lsl %[b] \\n\\t"
      "nop \\n\\t" "nop \\n\\t" "nop \\n\\t" "nop \\n\\t" "nop \\n\\t"
      "cbi %[port], 0 \\n\\t"                         // bit 1: low after 0.8 us
      "nop \\n\\t" "nop \\n\\t" "nop \\n\\t" "nop \\n\\t"
      "dec %[n] \\n\\t"
      "brne 1b \\n\\t"
      : [b] "+r" (b), [n] "+r" (n)
      : [port] "I" (_SFR_IO_ADDR(PORTB)));
  }
  SREG = oldSREG;
  delayMicroseconds(300);        // the LEDs show the new colour
}

// which: 0 = left (LED1), 1 = right (LED2), 2 = both.  r, g, b: 0 - 255
void ledSetColorRGB(int which, int r, int g, int b) {
  for (int i = 0; i < 2; i++) {
    if (which == 2 || which == i) {
      ledData[i * 3]     = (long)constrain(g, 0, 255) * LED_BRIGHTNESS / 255;
      ledData[i * 3 + 1] = (long)constrain(r, 0, 255) * LED_BRIGHTNESS / 255;
      ledData[i * 3 + 2] = (long)constrain(b, 0, 255) * LED_BRIGHTNESS / 255;
    }
  }
  ledShow();
}
// ===== end of RGB =====
`;

  // Variables / functions made by the user must not reuse these names
  Blockly.JavaScript.addReservedWords([
    "NumSensor", "setPoint", "Sensor_Min", "Sensor_Max", "Sensor_Line", "invertedLine",
    "lastPosition", "previous_error", "lineFollowerSetup", "analogSensor", "motorPins",
    "motorLeftRight", "spinLeft", "spinRight", "motorStopAll", "setSensorMin", "setSensorMax",
    "whiteLine", "blackLine", "scanLine", "onLine", "linePosition", "readline", "trackStep",
    "trackLine", "trackDashedLine", "followTime", "lineTime", "dashedLineTime", "followCross",
    "lineCross", "dashedLineCross", "lineFork", "line90Left", "line90Right", "middleOnLine",
    "turnToLine", "lineTurnLeft", "lineTurnRight", "readSensor",
    "sw", "sw_Start", "waitForStart", "blinkUntilStart",
    "nearLine", "wideLine", "lineSide", "smoothTurn", "steering", "goodSensor", "goodSensors", "handCalibrate", "learnSensors", "learnUntil", "autoCalibrate",
    "forward", "backward", "turnLeft", "turnRight",
    "FAN_ESC", "FAN_MOSFET", "fanType", "fanNow", "fanOutput", "fanStop", "fanSpeed",
    "LED_BRIGHTNESS", "ledData", "ledShow", "ledSetColorRGB"
  ].join(","));

  const JS = Blockly.JavaScript;
  const need = () => { JS.definitions_["nano_line_follower"] = LINE_FOLLOWER_CPP; };
  const val = (block, name) => JS.valueToCode(block, name, JS.ORDER_NONE) || "0";
  const speedKpKd = (block) => ["SPEED", "KP", "KD"].map(n => val(block, n)).join(", ");
  const dashed = (block) => block.getFieldValue("LINE") === "DASHED";
  const sensorList = (block) => Array.from({ length: 16 }, (_, i) => block.getFieldValue("V" + i)).join(", ");

  JS["nano_lf_read_sensor"] = function (block) {
    need();
    return `readSensor(${block.getFieldValue("DELAY")});\n`;
  };

  JS["nano_lf_line_mode"] = function (block) {
    need();
    return block.getFieldValue("MODE") === "WHITE" ? "whiteLine();\n" : "blackLine();\n";
  };

  JS["nano_lf_set_min"] = function (block) {
    need();
    return `setSensorMin(${sensorList(block)});\n`;
  };

  JS["nano_lf_set_max"] = function (block) {
    need();
    return `setSensorMax(${sensorList(block)});\n`;
  };

  JS["nano_lf_follow"] = function (block) {
    need();
    return `${dashed(block) ? "trackDashedLine" : "trackLine"}(${speedKpKd(block)});\n`;
  };

  JS["nano_lf_follow_time"] = function (block) {
    need();
    return `${dashed(block) ? "dashedLineTime" : "lineTime"}(${speedKpKd(block)}, ${val(block, "TIME")});\n`;
  };

  JS["nano_lf_cross"] = function (block) {
    need();
    return `${dashed(block) ? "dashedLineCross" : "lineCross"}(${speedKpKd(block)});\n`;
  };

  JS["nano_lf_fork"] = function (block) {
    need();
    return `lineFork(${speedKpKd(block)});\n`;
  };

  JS["nano_lf_90"] = function (block) {
    need();
    return `${block.getFieldValue("DIR") === "RIGHT" ? "line90Right" : "line90Left"}(${speedKpKd(block)});\n`;
  };

  JS["nano_lf_turn"] = function (block) {
    need();
    return `${block.getFieldValue("DIR") === "RIGHT" ? "lineTurnRight" : "lineTurnLeft"}(${val(block, "SPEED")});\n`;
  };

  JS["nano_sw_wait_start"] = function () {
    JS.definitions_["nano_switch"] = SWITCH_CPP;
    return "waitForStart();\n";
  };

  JS["nano_sw_blink_start"] = function () {
    JS.definitions_["nano_switch"] = SWITCH_CPP;
    return "blinkUntilStart();\n";
  };

  const HAND_CALIBRATE_CPP = `// ===== Calibrate by hand =====
bool goodSensor(int num) { return Sensor_Max[num] - Sensor_Min[num] >= 100; }

int goodSensors() {        // how many sensors have seen the line and the floor
  int good = 0;
  for (int i = 0; i < NumSensor; i++) {
    if (goodSensor(i)) good++;
  }
  return good;
}

// Turn the robot by hand left and right over the line, 2 - 3 times. The LED of the
// Arduino (D13) blinks, and stops by itself when the sensors are ready. The wheels
// stay off. Up to 4 bad sensors are left out (needs 2 more passes over the line).
void handCalibrate() {
  motorLeftRight(0, 0);
  pinMode(LED_BUILTIN, OUTPUT);
  for (int i = 0; i < NumSensor; i++) {
    Sensor_Min[i] = 1023;
    Sensor_Max[i] = 0;
  }
  int side = 0;            // the end where the line was seen last: -1 left, 1 right
  int passes = 0;
  int good = 0;
  while (passes < (good == NumSensor ? 3 : 5)) {
    digitalWrite(LED_BUILTIN, (millis() / 250) % 2);
    learnSensors();
    good = goodSensors();
    if (good < NumSensor - 4) continue;
    if (sw_Start()) break;                       // SW1 = finish now
    scanLine();
    int count = 0;
    int now = side;
    for (int i = 0; i < NumSensor; i++) {
      if (!goodSensor(i) || !onLine(i)) continue;
      count++;
      if (i < 3) now = -1;                       // line under the 3 sensors on the left
      else if (i >= NumSensor - 3) now = 1;      // ... or on the right
    }
    if (count == 0 || count >= wideLine) continue;
    if (now != side) {
      side = now;
      passes++;
    }
  }
  for (int i = 0; i < NumSensor; i++) {
    if (!goodSensor(i)) Sensor_Max[i] = Sensor_Min[i];   // not used
  }
  digitalWrite(LED_BUILTIN, LOW);
  while (sw_Start()) {}
  lastPosition = setPoint;
  lineSide = setPoint;
  previous_error = 0;
}
// ===== end of Calibrate by hand =====
`;

  JS["nano_lf_hand_calibrate"] = function () {
    need();
    JS.definitions_["nano_switch"] = SWITCH_CPP;
    JS.definitions_["nano_hand_calibrate"] = HAND_CALIBRATE_CPP;
    return "handCalibrate();\n";
  };

  JS["nano_lf_auto_calibrate"] = function (block) {
    need();
    return `autoCalibrate(${val(block, "SPEED")});\n`;
  };

  JS["nano_sw_pressed"] = function () {
    JS.definitions_["nano_switch"] = SWITCH_CPP;
    return ["sw_Start()", JS.ORDER_ATOMIC];
  };

  JS["nano_fan_speed"] = function (block) {
    JS.definitions_["nano_fan"] = FAN_CPP;
    const type = block.getFieldValue("TYPE") === "MOSFET" ? "FAN_MOSFET" : "FAN_ESC";
    return `fanSpeed(${type}, ${val(block, "SPEED")});\n`;
  };

  JS["nano_fan_stop"] = function () {
    JS.definitions_["nano_fan"] = FAN_CPP;
    return "fanStop();\n";
  };

  JS["nano_motor_move"] = function (block) {
    need();
    return `${block.getFieldValue("DIR")}(${val(block, "SPEED")});\n`;
  };

  JS["nano_motor_lr"] = function (block) {
    need();
    return `motorLeftRight(${val(block, "LEFT")}, ${val(block, "RIGHT")});\n`;
  };

  JS["nano_motor_stop"] = function () {
    need();
    return "motorStopAll();\n";
  };

  JS["nano_led_color"] = function (block) {
    JS.definitions_["nano_rgb"] = RGB_CPP;
    return `ledSetColorRGB(${block.getFieldValue("LED")}, ${block.getFieldValue("COLOR")});\n`;
  };

  JS["nano_led_rgb"] = function (block) {
    JS.definitions_["nano_rgb"] = RGB_CPP;
    return `ledSetColorRGB(${block.getFieldValue("LED")}, ${val(block, "R")}, ${val(block, "G")}, ${val(block, "B")});\n`;
  };

  JS["nano_lf_position"] = function (block) {
    need();
    return ["readline()", JS.ORDER_ATOMIC];
  };
})();
