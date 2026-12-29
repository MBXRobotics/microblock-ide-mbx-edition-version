// =====================================================
// MBX Arduino Kit (Uno R3) - C++ generators, Arduino Uno only
// No Arduino library is needed, so it also works without internet.
// Facts from the kit schematic (Schematic_AduinoKits, REV 1.0):
//  - 8 LEDs, 7-segment (common cathode, A - G, no dot), motor and relays: HIGH = on
//  - switches: 10k pull-up, pressed = LOW
//  - LDR: 3.3V - LDR - pin - 1k - GND, more light = bigger value (max. about 675)
//  - 8 RGB LEDs WS2812B in a chain, on 3.3V
//  - buzzer: passive, straight on the pin (tone)
//  - LCD: 1.54" 240x240 ST7789 with CS pin
// =====================================================
(function () {
  const LED_CPP = String.raw`
// ===== LED =====
void ledWrite(int pin, bool on) {
  pinMode(pin, OUTPUT);
  digitalWrite(pin, on);
}

void ledToggle(int pin) {
  pinMode(pin, OUTPUT);
  digitalWrite(pin, !digitalRead(pin));
}

void ledBrightness(int pin, int percent) {
  pinMode(pin, OUTPUT);
  analogWrite(pin, map(constrain(percent, 0, 100), 0, 100, 0, 255));
}
// ===== end of LED =====
`;

  const LEDS_CPP = String.raw`
// ===== 8 LEDs =====
byte ledPins[8] = {2, 3, 4, 5, 6, 7, 8, 9};     // LED1 - LED8

void ledNumber(int number, bool on) {           // number: 1 - 8
  if (number < 1 || number > 8) return;
  pinMode(ledPins[number - 1], OUTPUT);
  digitalWrite(ledPins[number - 1], on);
}

void ledPattern(byte lights) {                  // bit 0 = LED1 ... bit 7 = LED8
  for (int i = 0; i < 8; i++) ledNumber(i + 1, bitRead(lights, i));
}

void ledAll(bool on) { ledPattern(on ? 0xFF : 0); }

void ledSetup(byte p1, byte p2, byte p3, byte p4, byte p5, byte p6, byte p7, byte p8) {
  byte pins[8] = {p1, p2, p3, p4, p5, p6, p7, p8};
  for (int i = 0; i < 8; i++) ledPins[i] = pins[i];
  ledAll(false);
}
// ===== end of 8 LEDs =====
`;

  const RGB_CPP = String.raw`
// ===== 8 RGB LEDs (WS2812B) =====
byte rgbPin = 11;
byte rgbBright = 20;                            // percent
byte rgbData[24];                               // green, red, blue of each LED

// Send the colours to the LEDs (timing for a 16 MHz Uno, any pin)
void rgbShow() {
  pinMode(rgbPin, OUTPUT);
  digitalWrite(rgbPin, LOW);
  volatile byte *port = portOutputRegister(digitalPinToPort(rgbPin));
  byte mask = digitalPinToBitMask(rgbPin);
  byte colors[24];
  for (byte i = 0; i < 24; i++) colors[i] = (int)rgbData[i] * rgbBright / 100;
  delayMicroseconds(300);                       // start of a new message
  byte oldSREG = SREG;
  cli();
  byte high = *port | mask;
  byte low = *port & ~mask;
  for (byte i = 0; i < 24; i++) {
    byte b = colors[i];
    byte n = 8;
    asm volatile(
      "1: st %a[port], %[high] \n\t"            // high
      "nop \n\t" "nop \n\t" "nop \n\t"
      "sbrs %[b], 7 \n\t"
      "st %a[port], %[low] \n\t"                // bit 0: low after 0.4 us
      "lsl %[b] \n\t"
      "nop \n\t" "nop \n\t" "nop \n\t" "nop \n\t" "nop \n\t"
      "st %a[port], %[low] \n\t"                // bit 1: low after 0.8 us
      "nop \n\t" "nop \n\t" "nop \n\t" "nop \n\t"
      "dec %[n] \n\t"
      "brne 1b \n\t"
      : [b] "+r" (b), [n] "+r" (n)
      : [port] "e" (port), [high] "r" (high), [low] "r" (low)
      : "memory");
  }
  SREG = oldSREG;
}

void rgbSetColor(byte pin, int number, int r, int g, int b) {   // number: 0 - 7, colour: 0 - 255
  rgbPin = pin;
  if (number < 0 || number > 7) return;
  rgbData[number * 3] = constrain(g, 0, 255);
  rgbData[number * 3 + 1] = constrain(r, 0, 255);
  rgbData[number * 3 + 2] = constrain(b, 0, 255);
}

void rgbFill(byte pin, int r, int g, int b) {
  for (int i = 0; i < 8; i++) rgbSetColor(pin, i, r, g, b);
}

void rgbShowPin(byte pin) {
  rgbPin = pin;
  rgbShow();
}

void rgbClear(byte pin) {
  rgbFill(pin, 0, 0, 0);
  rgbShow();
}

void rgbBrightness(byte pin, int percent) {
  rgbPin = pin;
  rgbBright = constrain(percent, 0, 100);
}

void rgbRainbow(byte pin, int wait) {
  for (int step = 0; step < 256; step++) {
    for (int i = 0; i < 8; i++) {
      byte pos = i * 32 + step;                 // place on the colour wheel, 0 - 255
      byte up = (pos % 85) * 3, down = 255 - up;
      if (pos < 85) rgbSetColor(pin, i, down, up, 0);
      else if (pos < 170) rgbSetColor(pin, i, 0, down, up);
      else if (pos < 255) rgbSetColor(pin, i, up, 0, down);
      else rgbSetColor(pin, i, 255, 0, 0);
    }
    rgbShow();
    if (wait > 0) delay(wait);
  }
}
// ===== end of RGB LEDs =====
`;

  // Only for projects made with the old RGB blocks
  const RGB_OLD_CPP = String.raw`
void rgbLed(int number, int r, int g, int b) {  // number: 1 - 8
  rgbSetColor(rgbPin, number - 1, r, g, b);
  rgbShow();
}

void rgbAll(int r, int g, int b) {
  rgbFill(rgbPin, r, g, b);
  rgbShow();
}

void rgbSetup(byte pin, int percent) {
  rgbBrightness(pin, percent);
  rgbClear(pin);
}
`;

  const SEG_CPP = String.raw`
// ===== 7-Segment =====
byte segPins[7] = {2, 3, 4, 5, 6, 7, 8};        // A, B, C, D, E, F, G
const byte segDigits[10] = {                    // bit 0 = A ... bit 6 = G
  0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110,   // 0 - 4
  0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111    // 5 - 9
};

void segWrite(int segment, bool on) {           // 0 = A ... 6 = G
  pinMode(segPins[segment], OUTPUT);
  digitalWrite(segPins[segment], on);
}

void segShow(int number) {                      // 0 - 9, other numbers: nothing
  byte lights = (number >= 0 && number <= 9) ? segDigits[number] : 0;
  for (int i = 0; i < 7; i++) segWrite(i, bitRead(lights, i));
}

void segSetup(byte a, byte b, byte c, byte d, byte e, byte f, byte g) {
  byte pins[7] = {a, b, c, d, e, f, g};
  for (int i = 0; i < 7; i++) segPins[i] = pins[i];
  segShow(-1);
}
// ===== end of 7-Segment =====
`;

  const BUTTON_CPP = String.raw`
// ===== Switch =====
bool buttonPressed(int pin) {
  pinMode(pin, INPUT_PULLUP);
  return digitalRead(pin) == LOW;               // pressed = LOW
}

void waitButton(int pin) {                      // press and let go
  while (!buttonPressed(pin)) {}
  delay(30);
  while (buttonPressed(pin)) {}
  delay(30);
}
// ===== end of Switch =====
`;

  const LDR_CPP = String.raw`
// ===== Light sensor (LDR) =====
int lightPercent(int pin) {                     // the LDR uses 3.3V: 675 = 100 %
  return map(constrain(analogRead(pin), 0, 675), 0, 675, 0, 100);
}
// ===== end of Light sensor =====
`;

  const DHT_CPP = String.raw`
// ===== DHT22 =====
float dhtTemperature = NAN, dhtHumidity = NAN;  // NAN = no value yet

// Wait while the pin is at this level. Returns the time, 0 = too long
unsigned int dhtWait(volatile byte *port, byte mask, bool level) {
  unsigned int count = 1;
  while (((*port & mask) != 0) == level) {
    if (++count > 2000) return 0;
  }
  return count;
}

bool dhtRead(int pin) {
  byte data[5] = {0, 0, 0, 0, 0};
  volatile byte *port = portInputRegister(digitalPinToPort(pin));
  byte mask = digitalPinToBitMask(pin);
  digitalWrite(pin, LOW);                       // wake up the sensor
  pinMode(pin, OUTPUT);
  delay(2);
  pinMode(pin, INPUT_PULLUP);
  delayMicroseconds(10);
  if (!dhtWait(port, mask, HIGH)) return false; // the sensor answers: low, then high
  if (!dhtWait(port, mask, LOW)) return false;
  if (!dhtWait(port, mask, HIGH)) return false;
  for (int i = 0; i < 40; i++) {                // 40 bits: a long high = 1
    unsigned int lowTime = dhtWait(port, mask, LOW);
    unsigned int highTime = dhtWait(port, mask, HIGH);
    if (!lowTime || !highTime) return false;
    data[i / 8] <<= 1;
    if (highTime > lowTime) data[i / 8] |= 1;
  }
  if ((byte)(data[0] + data[1] + data[2] + data[3]) != data[4]) return false;
  dhtHumidity = (data[0] * 256 + data[1]) / 10.0;
  dhtTemperature = ((data[2] & 0x7F) * 256 + data[3]) / 10.0;
  if (data[2] & 0x80) dhtTemperature = -dhtTemperature;
  return true;
}

float dhtValue(int pin, bool humidity) {
  static int lastPin = -1;
  static unsigned long lastTime = 0;
  static byte fails = 0;
  if (pin != lastPin || millis() - lastTime >= 2000) {   // a new value every 2 seconds
    while (millis() < 1200) {}                           // the sensor needs 1 second to start
    if (pin != lastPin) fails = 3;
    if (dhtRead(pin)) fails = 0;
    else if (fails < 3) fails++;
    if (fails >= 3) dhtTemperature = dhtHumidity = NAN;  // no answer: forget the old value
    lastPin = pin;
    lastTime = millis();
  }
  return humidity ? dhtHumidity : dhtTemperature;
}
// ===== end of DHT22 =====
`;

  const DISTANCE_CPP = String.raw`
// ===== Ultrasonic =====
int distanceCM(int trig, int echo) {            // 999 = nothing seen
  pinMode(trig, OUTPUT);
  pinMode(echo, INPUT);
  digitalWrite(trig, LOW);
  delayMicroseconds(4);
  digitalWrite(trig, HIGH);
  delayMicroseconds(10);
  digitalWrite(trig, LOW);
  unsigned long us = pulseIn(echo, HIGH, 30000);
  return us == 0 ? 999 : us / 58;
}
// ===== end of Ultrasonic =====
`;

  const MOTOR_CPP = String.raw`
// ===== Motor =====
void motorSpeed(int pin, int percent) {
  pinMode(pin, OUTPUT);
  analogWrite(pin, map(constrain(percent, 0, 100), 0, 100, 0, 255));
}
// ===== end of Motor =====
`;

  const RELAY_CPP = String.raw`
// ===== Relay =====
void relayWrite(int pin, bool on) {
  pinMode(pin, OUTPUT);
  digitalWrite(pin, on);
}
// ===== end of Relay =====
`;

  const BUZZER_CPP = String.raw`
// ===== Buzzer =====
void buzzerPlay(int pin, unsigned int hertz, float seconds) {
  tone(pin, hertz);
  delay(seconds * 1000);
  noTone(pin);
  delay(20);                                    // short gap between two notes
}
// ===== end of Buzzer =====
`;

  const MBX_BUZZER_CPP = String.raw`
// ===== Buzzer (same as the MBX board) =====
int buzzerLevel = 100;                          // volume 0 - 100

void buzzerVolume(int level) {
  buzzerLevel = constrain(level, 0, 100);
}

void buzzerTone(int pin, long hertz, float seconds) {
  pinMode(pin, OUTPUT);
  unsigned long period = 1000000L / constrain(hertz, 1, 20000);  // microseconds
  unsigned long on = period * 0.34 * buzzerLevel / 100;          // a longer pulse is louder
  unsigned long time = max(seconds, 0) * 1000, start = millis();
  unsigned long next = micros();
  while (millis() - start < time) {
    if (on > 0) {
      digitalWrite(pin, HIGH);
      if (on < 16000) delayMicroseconds(on);
      else delay(on / 1000);
      digitalWrite(pin, LOW);
    }
    next += period;
    while ((long)(micros() - next) < 0) ;
  }
}

// "C5" -> 523 Hz, "F#4", "BB3", 0 = silence (SIL)
int noteHertz(String note) {
  const float low[] = {27.50, 30.87, 16.35, 18.35, 20.60, 21.83, 24.50};  // A B C D E F G
  if (note[0] < 'A' || note[0] > 'G') return 0;
  float hertz = low[note[0] - 'A'];
  int i = 1;
  if (note[1] == '#') { hertz *= 1.0595; i = 2; }
  if (note[1] == 'B') { hertz /= 1.0595; i = 2; }
  if (!isDigit(note[i])) return 0;
  return hertz * (1 << (note[i] - '0'));
}

// notes: "C5" or a song "C5 D5 E5 SIL G5", beats: 4, 2, 1, 0.5, 0.25
void buzzerNotes(int pin, String notes, float beats) {
  float seconds = beats * 0.5;
  notes.toUpperCase();
  notes.replace(',', ' ');
  int from = 0, length = notes.length();
  while (from < length) {
    int to = notes.indexOf(' ', from);
    if (to < 0) to = length;
    if (to > from) {
      int hertz = noteHertz(notes.substring(from, to));
      if (hertz > 0) {
        buzzerTone(pin, hertz, seconds - 0.02);
        delay(20);                              // short gap between two notes
      } else {
        delay(seconds * 1000);
      }
    }
    from = to + 1;
  }
}
// ===== end of Buzzer =====
`;

  // Text font: "classic" 5x7 font of the Adafruit GFX library, (c) Adafruit Industries, BSD license
  const LCD_CPP = String.raw`
// ===== LCD 1.54" 240 x 240 (ST7789) =====
// Letters 5 x 7 dots, from Adafruit GFX (c) Adafruit Industries, BSD license
const byte lcdFont[] PROGMEM = {
  0, 0, 0, 0, 0, 0, 0, 95, 0, 0, 0, 7, 0, 7, 0, 20, 127, 20, 127, 20, 36, 42, 127, 42, 18,
  35, 19, 8, 100, 98, 54, 73, 86, 32, 80, 0, 8, 7, 3, 0, 0, 28, 34, 65, 0, 0, 65, 34, 28, 0,
  42, 28, 127, 28, 42, 8, 8, 62, 8, 8, 0, 128, 112, 48, 0, 8, 8, 8, 8, 8, 0, 0, 96, 96, 0,
  32, 16, 8, 4, 2, 62, 81, 73, 69, 62, 0, 66, 127, 64, 0, 114, 73, 73, 73, 70, 33, 65, 73, 77, 51,
  24, 20, 18, 127, 16, 39, 69, 69, 69, 57, 60, 74, 73, 73, 49, 65, 33, 17, 9, 7, 54, 73, 73, 73, 54,
  70, 73, 73, 41, 30, 0, 0, 20, 0, 0, 0, 64, 52, 0, 0, 0, 8, 20, 34, 65, 20, 20, 20, 20, 20,
  0, 65, 34, 20, 8, 2, 1, 89, 9, 6, 62, 65, 93, 89, 78, 124, 18, 17, 18, 124, 127, 73, 73, 73, 54,
  62, 65, 65, 65, 34, 127, 65, 65, 65, 62, 127, 73, 73, 73, 65, 127, 9, 9, 9, 1, 62, 65, 65, 81, 115,
  127, 8, 8, 8, 127, 0, 65, 127, 65, 0, 32, 64, 65, 63, 1, 127, 8, 20, 34, 65, 127, 64, 64, 64, 64,
  127, 2, 28, 2, 127, 127, 4, 8, 16, 127, 62, 65, 65, 65, 62, 127, 9, 9, 9, 6, 62, 65, 81, 33, 94,
  127, 9, 25, 41, 70, 38, 73, 73, 73, 50, 3, 1, 127, 1, 3, 63, 64, 64, 64, 63, 31, 32, 64, 32, 31,
  63, 64, 56, 64, 63, 99, 20, 8, 20, 99, 3, 4, 120, 4, 3, 97, 89, 73, 77, 67, 0, 127, 65, 65, 65,
  2, 4, 8, 16, 32, 0, 65, 65, 65, 127, 4, 2, 1, 2, 4, 64, 64, 64, 64, 64, 0, 3, 7, 8, 0,
  32, 84, 84, 120, 64, 127, 40, 68, 68, 56, 56, 68, 68, 68, 40, 56, 68, 68, 40, 127, 56, 84, 84, 84, 24,
  0, 8, 126, 9, 2, 24, 164, 164, 156, 120, 127, 8, 4, 4, 120, 0, 68, 125, 64, 0, 32, 64, 64, 61, 0,
  127, 16, 40, 68, 0, 0, 65, 127, 64, 0, 124, 4, 120, 4, 120, 124, 8, 4, 4, 120, 56, 68, 68, 68, 56,
  252, 24, 36, 36, 24, 24, 36, 36, 24, 252, 124, 8, 4, 4, 8, 72, 84, 84, 84, 36, 4, 4, 63, 68, 36,
  60, 64, 64, 32, 124, 28, 32, 64, 32, 28, 60, 64, 48, 64, 60, 68, 40, 16, 40, 68, 76, 144, 144, 144, 124,
  68, 100, 84, 76, 68, 0, 8, 54, 65, 0, 0, 0, 119, 0, 0, 0, 65, 54, 8, 0, 2, 1, 2, 4, 2
};

void lcdSetup(byte sck, byte mosi, byte res, byte dc, byte cs, byte turn);

byte lcdSCK = 13, lcdMOSI = 11, lcdRES = 8, lcdDC = 9, lcdCS = 10;
byte lcdOffsetX = 0, lcdOffsetY = 0;
unsigned int lcdBack = 0;                       // colour of the background
bool lcdReady = false;
bool lcdFast = false;                           // true = SPI of the Uno, false = any pins

void lcdSend(byte data) {
  if (lcdFast) {
    SPDR = data;
    while (!(SPSR & _BV(SPIF))) {}
    return;
  }
  static byte oldSCK = 255, oldMOSI = 255;
  static volatile byte *clockPort, *dataPort;
  static byte clockMask, dataMask;
  if (oldSCK != lcdSCK || oldMOSI != lcdMOSI) { // look up the pins only once
    oldSCK = lcdSCK;
    oldMOSI = lcdMOSI;
    clockPort = portOutputRegister(digitalPinToPort(lcdSCK));
    dataPort = portOutputRegister(digitalPinToPort(lcdMOSI));
    clockMask = digitalPinToBitMask(lcdSCK);
    dataMask = digitalPinToBitMask(lcdMOSI);
  }
  for (byte bit = 0x80; bit; bit >>= 1) {
    if (data & bit) *dataPort |= dataMask;
    else *dataPort &= ~dataMask;
    *clockPort |= clockMask;
    *clockPort &= ~clockMask;
  }
}

void lcdBegin() {
  if (!lcdReady) lcdSetup(13, 11, 8, 9, 10, 0); // no setup block: use the pins of the kit
  digitalWrite(lcdSCK, LOW);
  digitalWrite(lcdMOSI, LOW);
  // The SPI of the Uno also takes pin 12, so do not use it when pin 12 is an output
  lcdFast = lcdSCK == 13 && lcdMOSI == 11 && lcdCS == 10 && !(DDRB & _BV(4));
  if (lcdFast) {
    SPCR = _BV(SPE) | _BV(MSTR);
    SPSR = _BV(SPI2X);
  }
  digitalWrite(lcdCS, LOW);
}

void lcdEnd() {
  digitalWrite(lcdCS, HIGH);
  if (lcdFast) SPCR = 0;                        // give the pins back
}

void lcdCommand(byte command) {
  digitalWrite(lcdDC, LOW);
  lcdSend(command);
  digitalWrite(lcdDC, HIGH);
}

void lcdOrder(byte command) {                   // one command alone
  lcdBegin();
  lcdCommand(command);
  lcdEnd();
}

void lcdWindow(int x, int y, int w, int h) {    // where the next dots go
  x += lcdOffsetX;
  y += lcdOffsetY;
  lcdCommand(0x2A);
  lcdSend(x >> 8); lcdSend(x); lcdSend((x + w - 1) >> 8); lcdSend(x + w - 1);
  lcdCommand(0x2B);
  lcdSend(y >> 8); lcdSend(y); lcdSend((y + h - 1) >> 8); lcdSend(y + h - 1);
  lcdCommand(0x2C);
}

void lcdBox(int x, int y, int w, int h, unsigned int color) {
  if (x < 0) { w += x; x = 0; }
  if (y < 0) { h += y; y = 0; }
  if (x > 239 || y > 239) return;
  w = min(w, 240 - x);
  h = min(h, 240 - y);
  if (w <= 0 || h <= 0) return;
  lcdBegin();
  lcdWindow(x, y, w, h);
  for (unsigned int n = (unsigned int)w * h; n; n--) {
    lcdSend(color >> 8);
    lcdSend(color);
  }
  lcdEnd();
}

void lcdFill(unsigned int color) {
  lcdBox(0, 0, 240, 240, color);
  lcdBack = color;                              // after lcdBox: the first use also runs lcdSetup
}

void lcdSetup(byte sck, byte mosi, byte res, byte dc, byte cs, byte turn) {
  const byte turns[4] = {0x00, 0x60, 0xC0, 0xA0};
  lcdSCK = sck; lcdMOSI = mosi; lcdRES = res; lcdDC = dc; lcdCS = cs;
  lcdOffsetX = turn == 3 ? 80 : 0;
  lcdOffsetY = turn == 2 ? 80 : 0;
  lcdReady = true;
  digitalWrite(cs, HIGH);
  pinMode(cs, OUTPUT);
  pinMode(sck, OUTPUT);
  pinMode(mosi, OUTPUT);
  pinMode(dc, OUTPUT);
  pinMode(res, OUTPUT);
  digitalWrite(res, HIGH);
  delay(10);
  digitalWrite(res, LOW);                       // reset
  delay(20);
  digitalWrite(res, HIGH);
  delay(150);
  lcdOrder(0x01);                               // software reset
  delay(150);
  lcdOrder(0x11);                               // wake up
  delay(120);
  lcdBegin();
  lcdCommand(0x3A); lcdSend(0x55);              // 65536 colours
  lcdCommand(0x36); lcdSend(turns[turn & 3]);   // turn the picture
  lcdCommand(0x21);                             // true colours on this LCD
  lcdCommand(0x13);
  lcdEnd();
  lcdFill(0);
  lcdOrder(0x29);                               // LCD on
  delay(20);
}

// ----- Text -----
void lcdLetter(int x, int y, byte letter, int size, unsigned int color) {
  if (x < 0 || y < 0 || x + 6 * size > 240 || y + 8 * size > 240) return;
  if (letter < 32 || letter > 126) letter = '?';
  byte dots[6] = {0, 0, 0, 0, 0, 0};
  for (byte i = 0; i < 5; i++) dots[i] = pgm_read_byte(lcdFont + (letter - 32) * 5 + i);
  lcdBegin();
  lcdWindow(x, y, 6 * size, 8 * size);
  for (byte row = 0; row < 8; row++) {
    for (byte again = 0; again < size; again++) {
      for (byte i = 0; i < 6; i++) {
        unsigned int c = bitRead(dots[i], row) ? color : lcdBack;
        for (byte s = 0; s < size; s++) {
          lcdSend(c >> 8);
          lcdSend(c);
        }
      }
    }
  }
  lcdEnd();
}

void lcdText(int x, int y, String text, int size, unsigned int color) {
  for (unsigned int i = 0; i < text.length(); i++) {
    lcdLetter(x, y, text[i], size, color);
    x += 6 * size;
  }
}

void lcdLine(int line, String text, unsigned int color) {   // line 1 - 8, 13 letters
  for (int i = 0; i < 13; i++) {
    lcdLetter(3 + i * 18, (line - 1) * 30 + 3, i < (int)text.length() ? text[i] : ' ', 3, color);
  }
}

String lcdValue(String text) { return text; }

String lcdValue(double number) {                // 25.00 -> 25, 25.30 -> 25.3
  if (isnan(number)) return "?";
  String text = String(number, 2);
  if (text.endsWith("0")) text.remove(text.length() - 1);
  if (text.endsWith(".0")) text.remove(text.length() - 2);
  return text;
}

// decimals: -1 = as needed, 0 = int, 1 or 2 = float
void lcdShowNum(double number, int decimals, int x, int y, int size, unsigned int color) {
  static int oldX[6], oldY[6];                  // the last 6 places with a number
  static byte oldWidth[6], next = 0;
  String text;
  if (decimals < 0 || isnan(number)) text = lcdValue(number);
  else if (decimals == 0) text = String((long)number);
  else text = String(number, decimals);
  int width = text.length() * size;
  byte place = 0;
  while (place < 6 && !(oldWidth[place] && oldX[place] == x && oldY[place] == y)) place++;
  if (place == 6) {                             // a new place
    place = next;
    next = (next + 1) % 6;
  } else if (oldWidth[place] > width) {         // 100 -> 99: clear the last digit
    lcdBox(x + 6 * width, y, 6 * (oldWidth[place] - width), 8 * size, lcdBack);
  }
  oldX[place] = x;
  oldY[place] = y;
  oldWidth[place] = min(width, 255);
  lcdText(x, y, text, size, color);
}

// ----- Pictures, 16 x 16 dots -----
void lcdShowIcon(const unsigned int *icon, int x, int y, int size, unsigned int color) {
  int left = max(x, 0), right = min(x + 16 * size, 240);      // the part on the LCD
  int top = max(y, 0), bottom = min(y + 16 * size, 240);
  if (left >= right || top >= bottom) return;
  lcdBegin();
  lcdWindow(left, top, right - left, bottom - top);
  for (int line = top; line < bottom; line++) {
    unsigned int dots = pgm_read_word(icon + (line - y) / size) << ((left - x) / size);
    byte wide = size - (left - x) % size;       // how much of this dot is left
    for (int i = left; i < right; i++) {
      unsigned int c = (dots & 0x8000) ? color : lcdBack;
      lcdSend(c >> 8);
      lcdSend(c);
      if (--wide == 0) {
        wide = size;
        dots <<= 1;
      }
    }
  }
  lcdEnd();
}

// ----- Shapes -----
void lcdDrawLine(int x, int y, int x2, int y2, unsigned int color) {
  int dx = abs(x2 - x), dy = -abs(y2 - y);
  int stepX = x < x2 ? 1 : -1, stepY = y < y2 ? 1 : -1;
  int error = dx + dy;
  while (true) {
    lcdBox(x, y, 1, 1, color);
    if (x == x2 && y == y2) break;
    int e2 = 2 * error;
    if (e2 >= dy) { error += dy; x += stepX; }
    if (e2 <= dx) { error += dx; y += stepY; }
  }
}

void lcdRect(bool filled, int x, int y, int w, int h, unsigned int color) {
  if (w <= 0 || h <= 0) return;
  if (filled) {
    lcdBox(x, y, w, h, color);
    return;
  }
  lcdBox(x, y, w, 1, color);
  lcdBox(x, y + h - 1, w, 1, color);
  lcdBox(x, y, 1, h, color);
  lcdBox(x + w - 1, y, 1, h, color);
}

void lcdCircle(bool filled, int x, int y, int radius, unsigned int color) {
  if (radius < 0) return;
  int dx = radius, dy = 0, error = 1 - radius;
  while (dx >= dy) {                            // 1/8 of the circle, drawn 8 times
    if (filled) {
      lcdBox(x - dx, y + dy, 2 * dx + 1, 1, color);
      lcdBox(x - dx, y - dy, 2 * dx + 1, 1, color);
      lcdBox(x - dy, y + dx, 2 * dy + 1, 1, color);
      lcdBox(x - dy, y - dx, 2 * dy + 1, 1, color);
    } else {
      for (int i = 0; i < 4; i++) {
        int sx = (i & 1) ? 1 : -1, sy = (i & 2) ? 1 : -1;
        lcdBox(x + sx * dx, y + sy * dy, 1, 1, color);
        lcdBox(x + sx * dy, y + sy * dx, 1, 1, color);
      }
    }
    dy++;
    if (error < 0) error += 2 * dy + 1;
    else { dx--; error += 2 * (dy - dx) + 1; }
  }
}
// ===== end of LCD =====
`;

  const JS = Blockly.JavaScript;

  // Variables / functions made by the user must not reuse these names
  JS.addReservedWords([
    "ledWrite", "ledToggle", "ledBrightness", "ledPins", "ledNumber", "ledPattern", "ledAll", "ledSetup",
    "rgbPin", "rgbBright", "rgbData", "rgbShow", "rgbSetColor", "rgbFill", "rgbShowPin", "rgbClear",
    "rgbBrightness", "rgbRainbow", "rgbLed", "rgbAll", "rgbSetup",
    "segPins", "segDigits", "segWrite", "segShow", "segSetup",
    "buttonPressed", "waitButton", "lightPercent",
    "dhtTemperature", "dhtHumidity", "dhtWait", "dhtRead", "dhtValue", "distanceCM",
    "motorSpeed", "relayWrite", "buzzerPlay",
    "buzzerLevel", "buzzerVolume", "buzzerTone", "noteHertz", "buzzerNotes",
    "lcdFont", "lcdSCK", "lcdMOSI", "lcdRES", "lcdDC", "lcdCS", "lcdOffsetX", "lcdOffsetY", "lcdBack",
    "lcdReady", "lcdFast", "lcdSend", "lcdBegin", "lcdEnd", "lcdCommand", "lcdOrder", "lcdWindow", "lcdBox",
    "lcdFill", "lcdSetup", "lcdLetter", "lcdText", "lcdLine", "lcdValue", "lcdShowNum", "lcdShowIcon", "lcdDrawLine", "lcdRect", "lcdCircle"
  ].join(","));

  const val = (block, name, empty = "0") => JS.valueToCode(block, name, JS.ORDER_NONE) || empty;
  const f = (block, name) => block.getFieldValue(name);
  // The colour comes from the colour bubble (uno_kit_colour), nothing else fits there
  const rgb = (block) => {
    const bubble = block.getInputTargetBlock("COLOR");
    const hex = bubble ? f(bubble, "COLOR") : "#ffffff";
    return [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16));
  };
  const rgb565 = (block) => {
    const [r, g, b] = rgb(block);
    return "0x" + (((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)).toString(16).toUpperCase().padStart(4, "0");
  };

  // ----- Drivers in their own files -----
  // Same idea as mbx_modules.js of the MBX board: the program of the student stays short,
  // it only has #include "kit_lcd.h". js/arduino.js writes the files next to sketch.ino.
  const iconCpp = Object.entries(Blockly.unoKitIcons).map(([name, rows]) => {
    const hex = rows.map(row => "0x" + parseInt(row.replace(/#/g, "1").replace(/\./g, "0"), 2).toString(16).toUpperCase().padStart(4, "0"));
    return `const unsigned int icon_${name}[16] PROGMEM = {\n  ${hex.slice(0, 8).join(", ")},\n  ${hex.slice(8).join(", ")}\n};\n`;
  }).join("\n");
  JS.addReservedWords(Object.keys(Blockly.unoKitIcons).map(name => "icon_" + name).join(","));

  const FILES = {
    led: ["kit_led.h", LED_CPP],
    leds: ["kit_8leds.h", LEDS_CPP],
    seg: ["kit_7segment.h", SEG_CPP],
    rgb: ["kit_rgb.h", RGB_CPP],
    rgb_old: ["kit_rgb_old.h", '#include "kit_rgb.h"\n' + RGB_OLD_CPP],
    lcd: ["kit_lcd.h", LCD_CPP],
    icons: ["kit_icons.h", "\n// Pictures for lcdShowIcon, 16 x 16 dots. Only the used ones go to the Uno.\n" + iconCpp],
    button: ["kit_switch.h", BUTTON_CPP],
    ldr: ["kit_ldr.h", LDR_CPP],
    dht: ["kit_dht22.h", DHT_CPP],
    distance: ["kit_ultrasonic.h", DISTANCE_CPP],
    motor: ["kit_motor.h", MOTOR_CPP],
    relay: ["kit_relay.h", RELAY_CPP],
    buzzer: ["kit_buzzer_old.h", BUZZER_CPP],
    mbx_buzzer: ["kit_buzzer.h", MBX_BUZZER_CPP],
  };
  Blockly.arduinoFiles = {};
  for (const [name, cpp] of Object.values(FILES)) {
    Blockly.arduinoFiles[name] = `// MBX Arduino Kit - made by microBlock IDE\n#pragma once\n#include <Arduino.h>\n${cpp}`;
  }

  // Add the #include line, always at the top of the program
  const include = (key) => {
    const line = `#include "${FILES[key][0]}"`;
    const { uno_kit_files = "", ...others } = JS.definitions_;
    if (uno_kit_files.includes(line)) return;
    for (const name in JS.definitions_) delete JS.definitions_[name];
    Object.assign(JS.definitions_, { uno_kit_files: uno_kit_files + line + "\n" }, others);
  };

  // One generator: includes the driver it needs, then returns the code of the block
  const command = (type, key, code) => {
    JS.forBlock[type] = function (block) {
      include(key);
      return code(block) + ";\n";
    };
  };
  const value = (type, key, code) => {
    JS.forBlock[type] = function (block) {
      if (key) include(key);
      return [code(block), JS.ORDER_ATOMIC];
    };
  };

  JS.forBlock["uno_kit_colour"] = (block) => [`"${f(block, "COLOR")}"`, JS.ORDER_ATOMIC];

  // ----- LED -----
  command("uno_kit_led", "led", b => `ledWrite(${f(b, "PIN")}, ${f(b, "STATE")})`);
  command("uno_kit_led_toggle", "led", b => `ledToggle(${f(b, "PIN")})`);
  command("uno_kit_led_bright", "led", b => `ledBrightness(${f(b, "PIN")}, ${val(b, "VALUE")})`);

  const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8];
  command("uno_kit_leds_setup", "leds", b => `ledSetup(${EIGHT.map(i => f(b, "P" + i)).join(", ")})`);
  command("uno_kit_leds_one", "leds", b => `ledNumber(${val(b, "NUM", "1")}, ${f(b, "STATE")})`);
  command("uno_kit_leds_all", "leds", b => `ledAll(${f(b, "STATE")})`);
  command("uno_kit_leds_pattern", "leds",
    b => `ledPattern(0b${EIGHT.map(i => f(b, "L" + i) === "TRUE" ? "1" : "0").reverse().join("")})`);

  command("uno_kit_rgbled_set_color", "rgb", b => `rgbSetColor(${f(b, "PIN")}, ${val(b, "NUM")}, ${rgb(b).join(", ")})`);
  command("uno_kit_rgbled_fill_color", "rgb", b => `rgbFill(${f(b, "PIN")}, ${rgb(b).join(", ")})`);
  command("uno_kit_rgbled_show", "rgb", b => `rgbShowPin(${f(b, "PIN")})`);
  command("uno_kit_rgbled_clear", "rgb", b => `rgbClear(${f(b, "PIN")})`);
  command("uno_kit_rgbled_rainbow", "rgb", b => `rgbRainbow(${f(b, "PIN")}, ${val(b, "WAIT", "30")})`);
  command("uno_kit_rgbled_brightness", "rgb", b => `rgbBrightness(${f(b, "PIN")}, ${val(b, "VALUE", "20")})`);

  // Old RGB blocks (not in the toolbox any more)
  const oldRgb = (type, code) => command(type, "rgb", b => {
    include("rgb_old");
    return code(b);
  });
  oldRgb("uno_kit_rgb_setup", b => `rgbSetup(${f(b, "PIN")}, ${val(b, "VALUE", "20")})`);
  oldRgb("uno_kit_rgb_one", b => `rgbLed(${val(b, "NUM", "1")}, ${rgb(b).join(", ")})`);
  oldRgb("uno_kit_rgb_all", b => `rgbAll(${rgb(b).join(", ")})`);
  oldRgb("uno_kit_rgb_mix", b => `rgbLed(${val(b, "NUM", "1")}, ${val(b, "R")}, ${val(b, "G")}, ${val(b, "B")})`);
  oldRgb("uno_kit_rgb_off", () => "rgbAll(0, 0, 0)");

  command("uno_kit_seg_setup", "seg", b => `segSetup(${["A", "B", "C", "D", "E", "F", "G"].map(s => f(b, s)).join(", ")})`);
  command("uno_kit_seg_number", "seg", b => `segShow(${val(b, "NUM")})`);
  command("uno_kit_seg_one", "seg", b => `segWrite(${f(b, "SEG")}, ${f(b, "STATE")})`);
  command("uno_kit_seg_clear", "seg", () => "segShow(-1)");

  // ----- LCD -----
  const lcd = (type, code) => command(type, "lcd", code);
  const text = (b) => `lcdValue(${val(b, "TEXT", 'String("")')})`;
  const xy = (b) => `${val(b, "X")}, ${val(b, "Y")}`;
  lcd("uno_kit_lcd_setup", b => `lcdSetup(${["SCK", "MOSI", "RES", "DC", "CS", "TURN"].map(n => f(b, n)).join(", ")})`);
  lcd("uno_kit_lcd_fill", b => `lcdFill(${rgb565(b)})`);
  lcd("uno_kit_lcd_line", b => `lcdLine(${val(b, "LINE", "1")}, ${text(b)}, ${rgb565(b)})`);
  lcd("uno_kit_lcd_text", b => `lcdText(${xy(b)}, ${text(b)}, ${f(b, "SIZE")}, ${rgb565(b)})`);
  lcd("uno_kit_lcd_shownum", b => `lcdShowNum(${val(b, "NUM")}, ${f(b, "TYPE")}, ${xy(b)}, ${f(b, "SIZE")}, ${rgb565(b)})`);
  lcd("uno_kit_lcd_showicon", b => {
    include("icons");
    return `lcdShowIcon(icon_${f(b, "ICON")}, ${xy(b)}, ${f(b, "SIZE")}, ${rgb565(b)})`;
  });
  lcd("uno_kit_lcd_pixel", b => `lcdBox(${xy(b)}, 1, 1, ${rgb565(b)})`);
  lcd("uno_kit_lcd_draw_line", b => `lcdDrawLine(${xy(b)}, ${val(b, "X2")}, ${val(b, "Y2")}, ${rgb565(b)})`);
  lcd("uno_kit_lcd_rect", b => `lcdRect(${f(b, "FILL")}, ${xy(b)}, ${val(b, "W")}, ${val(b, "H")}, ${rgb565(b)})`);
  lcd("uno_kit_lcd_circle", b => `lcdCircle(${f(b, "FILL")}, ${xy(b)}, ${val(b, "RADIUS")}, ${rgb565(b)})`);

  // ----- Sensors -----
  value("uno_kit_button", "button", b => `buttonPressed(${f(b, "PIN")})`);
  command("uno_kit_button_wait", "button", b => `waitButton(${f(b, "PIN")})`);
  value("uno_kit_vr", null, b => f(b, "UNIT") === "PERCENT"
    ? `map(analogRead(${f(b, "PIN")}), 0, 1023, 0, 100)` : `analogRead(${f(b, "PIN")})`);
  value("uno_kit_ldr", "ldr", b => f(b, "UNIT") === "PERCENT"
    ? `lightPercent(${f(b, "PIN")})` : `analogRead(${f(b, "PIN")})`);
  value("uno_kit_dht", "dht", b => `dhtValue(${f(b, "PIN")}, ${f(b, "WHAT")})`);
  value("uno_kit_distance", "distance", b => `distanceCM(${f(b, "TRIG")}, ${f(b, "ECHO")})`);

  // ----- Motor, relay, buzzer -----
  command("uno_kit_motor", "motor", b => `motorSpeed(${f(b, "PIN")}, ${val(b, "SPEED")})`);
  command("uno_kit_motor_stop", "motor", b => `motorSpeed(${f(b, "PIN")}, 0)`);
  command("uno_kit_relay", "relay", b => `relayWrite(${f(b, "PIN")}, ${f(b, "STATE")})`);
  command("uno_kit_buzzer_note", "buzzer", b => `buzzerPlay(${f(b, "PIN")}, ${f(b, "NOTE")}, ${val(b, "TIME")})`);
  command("uno_kit_buzzer_tone", "buzzer", b => `buzzerPlay(${f(b, "PIN")}, ${val(b, "FREQ")}, ${val(b, "TIME")})`);
  command("uno_kit_buzzer_on", "buzzer", b => `tone(${f(b, "PIN")}, ${val(b, "FREQ")})`);
  command("uno_kit_buzzer_off", "buzzer", b => `noTone(${f(b, "PIN")})`);

  // Buzzer blocks of the MBX board
  command("uno_kit_mbx_buzzer_tone", "mbx_buzzer", b => `buzzerTone(${f(b, "PIN")}, ${val(b, "freq", "1000")}, ${val(b, "duration", "1")})`);
  command("uno_kit_mbx_buzzer_notes", "mbx_buzzer", b => {
    const [beats, part] = f(b, "duration").split("/"); // "1 / 2" -> 0.5, in C++ 1 / 2 is 0
    return `buzzerNotes(${f(b, "PIN")}, ${val(b, "notes", '""')}, ${beats / (part || 1)})`;
  });
  command("uno_kit_mbx_buzzer_volume", "mbx_buzzer", b => `buzzerVolume(${val(b, "level", "100")})`);
  JS.forBlock["make_note"] = (block) => [JSON.stringify(f(block, "notes") || ""), JS.ORDER_ATOMIC];
})();
