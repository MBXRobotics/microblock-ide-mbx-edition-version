// =====================================================
// MBX RabbitGo servos (schematic 2026-12-20)
// PCA9685 at I2C 0x40, 50 Hz.
// Servo 1..4 = PWM0..PWM3 (header U12), servo 5 = PWM4 (J1)
// Works the same way as the MBXRabbitGo Arduino library.
// =====================================================
function ensureServoAPI() {
  if (!Blockly || !Blockly.Python) return;
  ensurePCA9685API(); // from generators_motor.js -> mbx_pca.py

  Blockly.Python.definitions_["mbx_servo_api"] =
`# ===== MBX Servo API (PCA9685 at 0x40) =====
from mbx_pca import PCA9685

SERVO_ADDR = 0x40
SERVO_FREQ = 50
SERVO_COUNT = 5
SERVO_MIN_US = 500
SERVO_MAX_US = 2500

_servo_pca = None

def _servo_chip():
    global _servo_pca
    if _servo_pca is None:
        _servo_pca = PCA9685(SERVO_ADDR, SERVO_FREQ)
    return _servo_pca

def servo_write(ch, angle):
    # ch 1..5, angle 0..180
    try:
        ch = int(ch)
    except:
        ch = 1
    if ch < 1 or ch > SERVO_COUNT:
        return
    try:
        a = int(float(angle))
    except:
        a = 90
    a = max(0, min(180, a))
    us = SERVO_MIN_US + (SERVO_MAX_US - SERVO_MIN_US) * a // 180
    _servo_chip().write_us(ch - 1, us)

def servo_detach(ch=1):
    # stop pulses (servo goes limp)
    try:
        ch = int(ch)
    except:
        return
    if 1 <= ch <= SERVO_COUNT:
        _servo_chip().set_pwm(ch - 1, 0, 4096)
`;
  // upload this driver as its own file (keeps main.py small)
  if (typeof mbxToModule === "function") mbxToModule('mbx_servo_api', 'mbx_servo', []);
}

// ----------------- BLOCK GENERATOR -----------------
// Block: external_servo   field "ch" = SV1..SV5 (old projects have no field -> SV1)
Blockly.Python["external_servo"] = function (block) {
  ensureServoAPI();
  const chRaw = block.getFieldValue("ch") || "SV1";
  const chNum = ("" + chRaw).replace(/^SV/i, "") || "1";
  const angle = Blockly.Python.valueToCode(block, "angle", Blockly.Python.ORDER_ATOMIC) || "90";
  return `servo_write(${chNum}, ${angle})\n`;
};
