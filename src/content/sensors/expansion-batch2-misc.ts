import { ARDUINO_I2C, sensor } from "./_helpers";

/**
 * Catalogue expansion, batch 5 — distance, presence, rotation, power, light,
 * sound and water chemistry.
 *
 * Provenance as elsewhere in this folder: hand-transcribed datasheet values,
 * `verification: "estimated"`, no linked datasheet, no borrowed product photos.
 */

const NOTE = {
  label: "Manufacturer datasheet (values transcribed by hand)",
  note: "Transcribed from the vendor datasheet; the datasheet URL is not linked yet, so the record is marked estimated rather than verified.",
};

export const EXPANSION_BATCH2_MISC_SENSORS = [
  sensor({
    name: "VL6180X Proximity & Ambient Light Sensor",
    slug: "vl6180x",
    model: "VL6180X",
    categorySlug: "distance-proximity",
    manufacturerSlug: "stmicroelectronics",
    description:
      "Short-range ToF proximity sensor with an integrated ambient-light sensor: 0–20 cm of accurate distance plus a lux reading on one I²C address.",
    measures: ["Distance (0–20 cm)", "Ambient light"],
    workingPrinciple:
      "A 940 nm VCSEL fires short pulses and a SPAD receiver measures the return time; the same package integrates a separate ALS channel. It is the automotive-grade version of ST's first-generation ToF family.",
    specs: {
      voltage: "2.6 V – 3.0 V",
      current: "≈1.7 mA average",
      range: "0–20 cm (up to 60 cm in ideal conditions)",
      accuracy: "±5 % typical",
      resolution: "1 mm",
      responseTime: "Up to 100 Hz",
      operatingTemperature: "−10 °C to 60 °C",
      protocol: ["I²C (0x29)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Range", value: "≈2–200 mm typical" },
      { label: "Ambient light", value: "16-bit ALS channel" },
      { label: "Laser", value: "Class 1, 940 nm" },
      { label: "Supply", value: "2.6–3.0 V" },
      { label: "I²C address", value: "0x29" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "2.8 V (breakouts regulate 3–5 V)" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA / SCL", fn: "I²C", notes: "Pull-ups" },
      { pin: "GPIO1", fn: "Interrupt", notes: "Measurement ready" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Cover glass affects the reading: run the offset calibration if you mount it behind a window.`,
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: Adafruit VL6180X. The part tops out around 200 mm in bright light, so do not expect the 400 mm datasheet figure indoors.",
        code: `#include <Wire.h>
#include <Adafruit_VL6180X.h>

Adafruit_VL6180X vl = Adafruit_VL6180X();

void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!vl.begin()) {
    Serial.println("VL6180X not found at 0x29");
    while (true) delay(1000);
  }
}

void loop() {
  uint8_t range = vl.readRange();               // mm, 0-255 on this part
  Serial.print(range); Serial.print(" mm  ambient ");
  Serial.println(vl.readAmbientLight());
  delay(100);
}`,
      },
    ],
    internalTechnology: "A 940 nm VCSEL emitter and a single-photon avalanche diode array with time-to-digital conversion, plus an ambient-light sensor, in one 12-pin package.",
    commonProblems: [
      { problem: "Range is far shorter than the datasheet figure", solution: "Cover glass must be optically clear and separated from the aperture: fingerprints, dark tinted glass and a recessed window all cut the usable range." },
      { problem: "Ambient light skews the measurement", solution: "Enable and read the ambient-light channel, then use the vendor's recommended ranging configuration for the light level you are in." },
    ],
    useCases: {
      realWorld: ["Hand-detection in kiosks", "Liquid-level sensing"],
      iotProjects: ["Proximity switch", "Short-range rangefinder"],
    },
    advantages: ["Distance and light in one part", "Good for close-range gesture and presence", "Class 1 laser"],
    limitations: ["Only ~20 cm of usable range", "Ambient light strongly reduces range", "Fussy power supply requirements"],
    calibration: "Offset and crosstalk calibration are supported; run them if there is glass in the optical path.",
    applications: ["Hide-behind displays", "Door presence detection", "Hand-sanitiser dispensers"],
    alternatives: ["vl53l0x", "vl53l1x", "apds-9960"],
    relatedSensors: ["vl53l1x", "apds-9960"],
    tags: ["toF", "proximity", "i2c", "ambient-light"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 30,
  }),

  sensor({
    name: "RCWL-0516 Microwave Motion Sensor",
    slug: "rcwl-0516",
    model: "RCWL-0516",
    categorySlug: "motion-orientation",
    manufacturerSlug: "generic",
    description:
      "Doppler radar motion detector that sees through walls and does not need line of sight: 5–7 m of detection, a 3.3 V digital output, and no lens like a PIR.",
    measures: ["Motion presence (Doppler shift)"],
    workingPrinciple:
      "A ~3.2 GHz oscillator radiates continuously; a target moving towards or away from the antenna shifts the reflected frequency. The module mixes the echo with its own transmit signal and amplifies the low-frequency beat into a digital motion output.",
    specs: {
      voltage: "4 V – 28 V DC supply (3.3 V control logic)",
      current: "≈2.8 mA",
      range: "5–7 m detection, 360° through non-metal surfaces",
      accuracy: "Not applicable — presence only",
      resolution: "Not applicable",
      responseTime: "≈2 s output hold, adjustable by capacitor",
      operatingTemperature: "−20 °C to 80 °C",
      protocol: [],
      outputType: ["Digital (3.3 V)"],
    },
    specificationTable: [
      { label: "Detection range", value: "5–7 m" },
      { label: "Frequency", value: "≈3.18 GHz CW Doppler" },
      { label: "Supply", value: "4–28 V, 2.8 mA" },
      { label: "Output", value: "3.3 V TTL, 2 s pulse" },
      { label: "Size", value: "36 × 17 mm board" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "4–28 V — 5 V recommended" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "OUT", fn: "Motion output", notes: "3.3 V logic, active high" },
      { pin: "CDS", fn: "Light-sensor input", notes: "Pull high to disable in daylight" },
    ],
    wiringNotes:
      "Mount it flat against the surface you want to watch through, and keep the antenna clear of metal. Supply noise on VIN triggers false detections — add a 100 µF capacitor.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The module needs 4-28 V on VIN and produces a 3.3 V output pulse. Keep the antenna side clear of metal.",
        code: `const uint8_t RADAR_OUT = 2;   // module OUT pin (3.3 V logic)
const uint8_t LED_PIN   = LED_BUILTIN;

void setup() {
  pinMode(RADAR_OUT, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  int motion = digitalRead(RADAR_OUT);
  digitalWrite(LED_PIN, motion ? HIGH : LOW);
  if (motion) Serial.println("motion");
  delay(100);                  // the module holds its output for 2-3 s
}`,
      },
    ],
    internalTechnology: "A 3.2 GHz Doppler radar front end: dielectric resonator oscillator, mixer and intermediate-frequency amplifier on one die, with a comparator and timing logic on the module.",
    commonProblems: [
      { problem: "Constant false triggers", solution: "Reduce sensitivity or shield the antenna side: metal and water nearby reflect the beam back and look like movement." },
      { problem: "Output stays low after motion stops", solution: "The output is a retriggerable pulse with a fixed hold time, not a latched state. Expect a few seconds of continuation after the target stops." },
    ],
    useCases: {
      realWorld: ["Outdoor light triggering", "Room occupancy hints"],
      homeAutomation: ["Automatic lighting", "Intrusion hints"],
      iotProjects: ["Radar motion switch", "Presence counter"],
    },
    advantages: ["Detects through plastic and wood", "No lens or window needed", "Very cheap and low power"],
    limitations: [
      "Detects moving fans, water and even swaying cables",
      "Range and sensitivity vary a lot between units",
      "No distance or direction information",
    ],
    calibration: "Adjust the hold time by changing the timing capacitor; there is no sensitivity trim.",
    applications: ["Lights that follow people", "Intruder alarm demos", "Presence-triggered displays"],
    alternatives: ["hc-sr501", "ld2410"],
    relatedSensors: ["hc-sr501", "ld2410"],
    tags: ["radar", "doppler", "motion", "presence"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 35,
  }),

  sensor({
    name: "LD2410 24 GHz mmWave Presence Sensor",
    slug: "ld2410",
    model: "LD2410",
    categorySlug: "motion-orientation",
    manufacturerSlug: "generic",
    description:
      "FMCW radar module that detects both moving and stationary people, so a room stays 'occupied' while someone sits still reading.",
    measures: ["Presence", "Motion vs stationary state", "Distance to target", "Energy levels per gate"],
    workingPrinciple:
      "A 24 GHz FMCW radar sweeps frequency and measures range from the beat frequency; micro-Doppler information separates a moving target from a still one whose breathing modulates the echo. The onboard MCU exposes detection and per-gate energy over UART.",
    specs: {
      voltage: "5 V supply (3.3 V UART logic)",
      current: "≈75 mA",
      range: "≈6 m motion, ≈4 m stationary (vendor figures)",
      accuracy: "Distance to ~0.15 m gates",
      resolution: "Range gates of ≈0.75 m (configurable)",
      responseTime: "Configurable 0–10 s hold time",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["UART 256000 8N1 (configurable)"],
      outputType: ["Digital serial", "Presence pin"],
    },
    specificationTable: [
      { label: "Frequency", value: "24 GHz ISM FMCW" },
      { label: "Detection", value: "Motion ≈6 m, stationary ≈4 m" },
      { label: "UART", value: "256000 baud default" },
      { label: "Supply", value: "5 V, ≈75 mA" },
      { label: "Config", value: "Per-gate sensitivity and hold time" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "OUT", fn: "Presence output", notes: "High while occupied" },
      { pin: "RX / TX", fn: "UART", notes: "3.3 V logic" },
    ],
    wiringNotes:
      "Radar does not like being next to a switching power supply or a metal enclosure. Mount it on a plastic surface facing the room, and expect to tune sensitivity per installation.",
    codeExamples: [
      {
        board: "Protocol sequence",
        language: "text",
        notes:
          "Shown as a frame reference: 256000 baud is beyond most Arduino UARTs, so an ESP32 or a proper UART bridge is the practical choice.",
        code: `LD2410 UART, default 256000 8N1

frame:  FD FC FB FA  len_lo len_hi  cmd data...  04 03 02 01
report frame (cmd 0x02) data:
  0xAA target state   0x00 none, 0x01 moving, 0x02 static, 0x03 both
  moving distance     uint16, cm
  moving energy       uint8
  static distance     uint16, cm
  static energy       uint8
  detection distance  uint16, cm

enter config mode:  FD FC FB FA 04 00 FF 00 01 00 04 03 02 01
read parameters:    cmd 0x08
write gate settings: cmd 0x60, 9 gates x (sensitivity, motion, static)`,
      },
    ],
    internalTechnology: "A 24 GHz FMCW radar with on-chip FFT and target classification, exposing per-gate energy and presence/motion states over UART.",
    commonProblems: [
      { problem: "The ceiling fan is detected as a person", solution: "Tune per-gate sensitivity and zero out the fan's gate with the vendor app over UART; the default profile assumes an empty room." },
      { problem: "No frames arrive on UART", solution: "The default baud rate is 256000, which most Arduino UARTs cannot generate cleanly. Use an ESP32 UART or reconfigure the module to a lower rate first." },
    ],
    useCases: {
      realWorld: ["Meeting-room presence", "Elderly-care monitoring"],
      homeAutomation: ["Lighting that stays on while someone sits still", "HVAC occupancy"],
      iotProjects: ["Presence-aware dashboard", "No-motion alarms"],
    },
    advantages: ["Detects people who are not moving", "Gives a rough distance", "Works through plastic enclosures"],
    limitations: [
      "Sensitive to ceiling fans and moving curtains",
      "Needs per-room tuning of gate sensitivity",
      "UART configuration is required for anything beyond default behaviour",
    ],
    calibration: "Use the vendor app over UART to set per-gate sensitivity and hold time for the specific room.",
    applications: ["Room occupancy for HVAC and lighting", "Smart home presence", "Security systems"],
    alternatives: ["rcwl-0516", "hc-sr501", "vl53l1x"],
    relatedSensors: ["rcwl-0516", "hc-sr501"],
    tags: ["mmwave", "presence", "radar", "uart"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 43,
  }),

  sensor({
    name: "GP2Y0A41SK0F IR Distance Sensor",
    slug: "gp2y0a41sk0f",
    model: "GP2Y0A41SK0F",
    categorySlug: "distance-proximity",
    manufacturerSlug: "sharp",
    description:
      "Short-range infrared distance sensor: 4–30 cm, analog output, and no ultrasonic click — handy for robots that need to sense a wall right in front of them.",
    measures: ["Distance (4–30 cm)"],
    workingPrinciple:
      "An IR LED illuminates the target and a position-sensitive detector measures the angle of the returning spot (triangulation). The angle maps to distance, so the output is a non-linear voltage that falls as the target moves away.",
    specs: {
      voltage: "4.5 V – 5.5 V",
      current: "≈12 mA",
      range: "4–30 cm",
      accuracy: "±5 % (best in the middle of the range)",
      resolution: "Analog, limited by the ADC",
      responseTime: "≈49 ms measurement cycle",
      operatingTemperature: "−10 °C to 60 °C",
      protocol: [],
      outputType: ["Analog voltage"],
    },
    specificationTable: [
      { label: "Range", value: "4–30 cm" },
      { label: "Output", value: "Analog, ~3.1 V at 4 cm falling to ~0.4 V at 30 cm" },
      { label: "Update rate", value: "≈20 Hz" },
      { label: "Supply", value: "5 V" },
      { label: "Connector", value: "3-pin JST" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "VO", fn: "Analog output", notes: "Non-linear, needs a lookup" },
    ],
    wiringNotes:
      "The output is 5 V and the curve is non-linear: fit voltage→distance with a lookup table or the vendor polynomial. Reflective surfaces and dark fabrics both bias the reading.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The 0A41 variant is short range by design; the voltage also becomes non-monotonic outside 4-30 cm.",
        code: `const uint8_t SENSOR_PIN = A0;

void setup() {
  Serial.begin(115200);
}

void loop() {
  uint32_t sum = 0;
  for (uint8_t i = 0; i < 16; i++) { sum += analogRead(SENSOR_PIN); delay(2); }
  float volts = (sum / 16.0) * (5.0 / 1023.0);

  // anything outside 4-30 cm is not valid on this variant
  if (volts < 0.25 || volts > 3.2) Serial.println("out of range");
  else { Serial.print(volts, 3); Serial.println(" V"); }
  delay(100);
}`,
      },
    ],
    internalTechnology: "The 4–30 cm member of Sharp's triangulation family: IR emitter, position-sensitive detector and an output stage whose voltage rises as the target gets closer.",
    commonProblems: [
      { problem: "Never sees anything beyond 30 cm", solution: "That is the specification, not a fault: the 0A41 variant is deliberately short-range. Use the 0A21 or a ToF sensor for longer distances." },
      { problem: "Output exceeds the ADC reference close up", solution: "The output can reach ≈3.1 V at 4 cm. On a 3.3 V board that is fine, but check that your divider or ADC reference tolerates it." },
    ],
    useCases: {
      realWorld: ["Short-range robot bumpers", "Paper-feed detection"],
      iotProjects: ["Close-range obstacle stop", "Edge detection on a rover"],
    },
    advantages: ["No acoustic interference", "Fast enough for obstacle avoidance", "Compact and cheap"],
    limitations: ["Only 4–30 cm", "Non-linear analog output", "Colour and reflectivity change the curve"],
    calibration: "Build a 5-point lookup table against a ruler; per-surface calibration is the only way to get decent numbers.",
    applications: ["Robot obstacle avoidance", "Edge detection", "Short-range presence"],
    alternatives: ["vl53l0x", "hc-sr04", "gp2y0a21yk0f"],
    relatedSensors: ["vl53l0x", "hc-sr04"],
    tags: ["ir", "distance", "analog", "sharp"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 27,
  }),

  sensor({
    name: "AS5600 Magnetic Rotary Encoder",
    slug: "as5600",
    model: "AS5600",
    categorySlug: "magnetic-position",
    manufacturerSlug: "ams-osram",
    description:
      "Contactless 12-bit absolute angle sensor: a diametric magnet on the shaft and an I²C or PWM readout give 0–360° with no wearing parts.",
    measures: ["Absolute shaft angle (0–360°)", "Angular velocity (derived)"],
    workingPrinciple:
      "Four Hall elements measure the field of a magnet placed above the die; the vector angle is computed on-chip to 12-bit resolution. Because the magnet never touches the sensor, there is no mechanical wear, but the magnet must be centred within about a millimetre.",
    specs: {
      voltage: "3.3 V – 5 V",
      current: "≈6.5 mA",
      range: "0–360°",
      accuracy: "±0.5° (with a well-placed magnet)",
      resolution: "12-bit (0.0879°)",
      responseTime: "Configurable output rate, up to ~1 kHz",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C (0x36)", "Analog", "PWM"],
      outputType: ["Digital", "Analog", "PWM"],
    },
    specificationTable: [
      { label: "Resolution", value: "12-bit (4096 positions)" },
      { label: "Accuracy", value: "±0.5° with a centred magnet" },
      { label: "Interfaces", value: "I²C, PWM and analog outputs" },
      { label: "Supply", value: "3.3–5 V" },
      { label: "Magnet", value: "Diametric, 6 mm, 1–3 mm air gap" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "3.3–5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA / SCL", fn: "I²C", notes: "Pull-ups" },
      { pin: "OUT", fn: "Analog / PWM", notes: "Optional output" },
      { pin: "DIR", fn: "Direction", notes: "GND = clockwise increasing" },
    ],
    wiringNotes:
      "Magnet alignment dominates accuracy: it should be centred on the package, parallel to the die, with a 1–3 mm gap. Off-centre or tilted magnets produce a sinusoidal error you cannot fix in software.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Raw angle is 12-bit across a full turn. Program ZPOS/MPOS once so the useful arc does not cross the 4095-to-0 wrap.",
        code: `#include <Wire.h>

const uint8_t AS5600_ADDR = 0x36;

uint16_t readRawAngle() {
  Wire.beginTransmission(AS5600_ADDR);
  Wire.write(0x0C);                      // RAW ANGLE register, high byte
  Wire.endTransmission(false);
  Wire.requestFrom(AS5600_ADDR, (uint8_t)2);
  uint16_t value = (Wire.read() << 8) | Wire.read();
  return value & 0x0FFF;                 // 12-bit
}

void setup() {
  Wire.begin();
  Serial.begin(115200);
}

void loop() {
  Serial.print(readRawAngle() * 360.0 / 4096.0, 1);
  Serial.println(" deg");
  delay(50);
}`,
      },
    ],
    internalTechnology: "Hall elements arranged around a diametric magnet, feeding a 12-bit interpolating ADC and an on-chip CORDIC engine that computes the angle directly.",
    commonProblems: [
      { problem: "Angle jumps at the wrap point", solution: "Handle the 4095→0 transition in software, or program the chip's zero position (ZPOS) and range (MPOS) registers so the useful arc does not cross the wrap." },
      { problem: "Angle error looks sinusoidal", solution: "The magnet must be centred within about 1 mm and sit 1–3 mm above the die. Off-axis placement produces exactly this error pattern." },
    ],
    useCases: {
      realWorld: ["Rotary knob interfaces", "Valve position feedback"],
      industrial: ["Motor shaft angle", "Robot joint feedback"],
      iotProjects: ["Contactless potentiometer", "Gimbal angle sensing"],
    },
    advantages: ["No wear — contactless", "Absolute position at power-up", "Three output formats"],
    limitations: ["Requires careful magnet alignment", "External magnetic fields shift the reading", "12-bit resolution is the ceiling"],
    calibration: "Program the zero position in the ZPOS register; per-installation calibration removes mounting offset.",
    applications: ["Robot joints", "Knobs and dials", "Valve position feedback"],
    alternatives: ["a3144", "qmc5883l"],
    relatedSensors: ["a3144", "qmc5883l"],
    tags: ["encoder", "magnetic", "angle", "i2c"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 39,
  }),

  sensor({
    name: "ACS758 Hall-Effect Current Sensor",
    slug: "acs758",
    model: "ACS758xCB",
    categorySlug: "electrical-energy",
    manufacturerSlug: "allegro-microsystems",
    description:
      "Isolated high-current sensor in the 50–200 A class: a thick copper conductor and a Hall element, with 100 µΩ of insertion resistance and a 3 kV isolation rating.",
    measures: ["DC or AC current (bidirectional variants)", "Isolation between power and logic"],
    workingPrinciple:
      "Load current flows through an integrated copper bar; the magnetic field it creates is sensed by a Hall element and amplified into a voltage centred on VCC/2 for bidirectional parts. Because the sensing element is isolated from the conductor, it is safe to connect the output to a low-voltage MCU.",
    specs: {
      voltage: "3.0 V – 5.5 V",
      current: "≈10 mA quiescent",
      range: "±50 A, ±100 A or ±150/200 A depending on variant",
      accuracy: "±1.5 % at 25 °C",
      resolution: "Analog — typically 20 mV/A to 40 mV/A",
      responseTime: "≈3 µs",
      operatingTemperature: "−40 °C to 150 °C",
      protocol: [],
      outputType: ["Analog voltage"],
    },
    specificationTable: [
      { label: "Current range", value: "±50 / ±100 / ±150 / ±200 A variants" },
      { label: "Isolation", value: "≈3 kV RMS" },
      { label: "Insertion resistance", value: "100 µΩ" },
      { label: "Supply", value: "3.0–5.5 V" },
      { label: "Bandwidth", value: "≈120 kHz" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "3.3 or 5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "VIOUT", fn: "Analog output", notes: "VCC/2 at zero current" },
      { pin: "IP+ / IP−", fn: "Load path", notes: "Solder the thick pads; not a breadboard part" },
    ],
    wiringNotes:
      "The current path is a solid copper bar: use proper terminals and never try to run tens of amps through jumper wires. Keep the high-current side physically separated from the logic side of the board.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Subtracting a measured zero offset matters more than the nominal VCC/2 value; the sensitivity differs between the 50/100/150/200 A variants.",
        code: `const uint8_t ACS_PIN = A0;
const float SENSITIVITY_MV_PER_A = 40.0;   // 40 mV/A for the 50 A variant
const float VCC = 5.0;
float zero = 0;

void setup() {
  Serial.begin(115200);
  float sum = 0;
  for (int i = 0; i < 200; i++) { sum += analogRead(ACS_PIN); delay(2); }
  zero = sum / 200.0;                       // measure the real quiescent point
}

void loop() {
  float sum = 0;
  for (int i = 0; i < 64; i++) { sum += analogRead(ACS_PIN); delay(1); }
  float volts = (sum / 64.0) * (VCC / 1023.0);
  float amps = (volts - zero * (VCC / 1023.0)) / (SENSITIVITY_MV_PER_A / 1000.0);

  Serial.print(amps, 2); Serial.println(" A");
  delay(250);
}`,
      },
    ],
    internalTechnology: "A Hall element with a magnetic concentrator and a factory-trimmed amplifier; the high-current path is isolated from the signal side of the package.",
    commonProblems: [
      { problem: "Reading is not zero with no current flowing", solution: "The quiescent output is VCC/2 with a few percent tolerance. Measure and subtract a zero offset at start-up and keep VCC stable." },
      { problem: "Noisy readings next to a motor driver", solution: "Average several samples synchronously with the PWM period, and add the output filter capacitor the datasheet recommends." },
    ],
    useCases: {
      realWorld: ["Solar charge monitoring", "Battery current measurement"],
      industrial: ["Motor current trending", "Power-supply load checks"],
      iotProjects: ["DC energy meter", "Fuse-blow detection"],
    },
    advantages: ["Measures hundreds of amps with isolation", "Very low insertion loss", "Fast enough for PWM current control"],
    limitations: ["Requires soldering to high-current pads", "±1.5 % accuracy includes thermal drift", "Costs far more than a shunt"],
    calibration: "Zero reading at no current, then scale using the specific variant's mV/A figure from its datasheet.",
    applications: ["Battery monitors", "Motor drivers", "Solar charge controllers"],
    alternatives: ["acs712", "ina226", "sct-013-000"],
    relatedSensors: ["acs712", "ina226"],
    tags: ["current", "hall", "isolated", "high-current"],
    safetyNotice: "Mains and battery currents at this level are dangerous. Isolate, fuse and use proper terminals.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 32,
  }),

  sensor({
    name: "SCT-013-000 Split-Core Current Transformer",
    slug: "sct-013-000",
    model: "SCT-013-000",
    categorySlug: "electrical-energy",
    manufacturerSlug: "generic",
    description:
      "Clamp-on current transformer: clip it around a live mains cable to measure up to 100 A without cutting anything — the standard part for DIY energy monitors.",
    measures: ["AC current (via the magnetic field of a cable)"],
    workingPrinciple:
      "The split core is a toroidal transformer: the cable acts as the primary (one turn) and the coil as the secondary, producing a small AC current proportional to the load. A burden resistor turns that current into a voltage the ADC can sample, and the RMS is computed in software.",
    specs: {
      voltage: "Output is a current, not a voltage source",
      current: "0–100 A AC primary, 50 mA secondary at 100 A",
      range: "0–100 A AC (50/60 Hz)",
      accuracy: "≈±1 % with a suitable burden resistor",
      resolution: "Limited by the burden resistor and ADC",
      responseTime: "One mains cycle minimum for an RMS calculation",
      operatingTemperature: "−25 °C to 70 °C",
      protocol: [],
      outputType: ["Analog (AC current → voltage across a burden)"],
    },
    specificationTable: [
      { label: "Primary current", value: "0–100 A AC" },
      { label: "Turns ratio", value: "100 A : 50 mA (2000:1)" },
      { label: "Burden resistor", value: "Typically 22–33 Ω for 3.3 V ADCs" },
      { label: "Cable diameter", value: "≈13 mm" },
      { label: "Output plug", value: "3.5 mm jack (tip and sleeve)" },
    ],
    pinConfiguration: [
      { pin: "Tip / Sleeve", fn: "Coil ends", notes: "Both are floating — no polarity to mains" },
      { pin: "Burden", fn: "External resistor", notes: "Across the coil, sets the voltage" },
    ],
    wiringNotes:
      "Never leave the secondary open while current flows: the voltage can rise to a dangerous level. Wire the burden resistor first, then add a DC bias network because the output is a bipolar AC signal around 0 V.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: EmonLib. The burden resistor and the calibration constant go together - the bare CT has no internal burden.",
        code: `#include <EmonLib.h>

EnergyMonitor emon;

void setup() {
  Serial.begin(115200);
  // CT on A1, burden 33 ohm, calibration 111.1 for the 100 A SCT-013-000
  emon.current(1, 111.1);
}

void loop() {
  double irms = emon.calcIrms(1480);   // ~1480 samples per mains cycle pair
  Serial.print(irms, 2); Serial.print(" A  ");
  Serial.print(irms * 230.0, 0); Serial.println(" VA");
  delay(2000);
}`,
      },
    ],
    internalTechnology: "A split-core current transformer with a 1000:1 turns ratio and no built-in burden resistor, so the output is a current source that must be terminated.",
    commonProblems: [
      { problem: "Output saturates as soon as the load draws current", solution: "The bare CT needs a burden resistor (≈33 Ω for a 3.3 V ADC) and a mid-rail bias on the analog input." },
      { problem: "Half the waveform is negative", solution: "The output is AC centred on zero. Bias the input at VCC/2 and compute RMS over a whole number of mains cycles." },
    ],
    useCases: {
      realWorld: ["Household energy monitoring", "Sub-metering a workshop"],
      industrial: ["Machine-level energy use"],
      iotProjects: ["Whole-home energy logger", "Appliance disaggregation"],
    },
    advantages: ["No cutting, no contact with mains conductors", "Cheap and accurate enough for energy monitoring", "Works on 50 and 60 Hz"],
    limitations: ["RMS calculation needs a full cycle", "Phase shift must be corrected for real power", "Only useful for AC"],
    calibration: "Measure a known resistive load (a kettle is ideal) and scale the RMS result to match.",
    applications: ["Home energy monitors", "Load disaggregation", "Sub-metering"],
    alternatives: ["pzem-004t", "zmpt101b", "acs758"],
    relatedSensors: ["pzem-004t", "zmpt101b"],
    tags: ["current", "ac", "ct", "energy", "non-invasive"],
    safetyNotice:
      "Clamped around mains wiring. The coil itself is isolated but the installation is not — never open a consumer unit unless you are competent to do so.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 37,
  }),

  sensor({
    name: "ZMPT101B AC Voltage Sensor",
    slug: "zmpt101b",
    model: "ZMPT101B",
    categorySlug: "electrical-energy",
    manufacturerSlug: "generic",
    description:
      "Mains voltage sense module: a small transformer plus an op-amp stage turns 0–250 V AC into a safely isolated 0–5 V signal centred at 2.5 V.",
    measures: ["AC mains voltage (RMS, computed in software)"],
    workingPrinciple:
      "The ZMPT101B transformer steps 230 V down to a few volts with galvanic isolation; a trimmer sets the gain and a bias network lifts the waveform to mid-supply so a unipolar ADC can sample it. RMS or true-power maths happens on the MCU.",
    specs: {
      voltage: "110–250 V AC input, 5 V supply",
      current: "≈2 mA",
      range: "0–250 V AC",
      accuracy: "≈±1 % after calibration",
      resolution: "Depends on the ADC (12-bit typical)",
      responseTime: "One mains cycle for RMS",
      operatingTemperature: "−20 °C to 70 °C",
      protocol: [],
      outputType: ["Analog voltage (biased AC waveform)"],
    },
    specificationTable: [
      { label: "Input", value: "110–250 V AC" },
      { label: "Output", value: "0–5 V centred at 2.5 V" },
      { label: "Isolation", value: "Transformer-isolated" },
      { label: "Supply", value: "5 V" },
      { label: "Adjustment", value: "Multi-turn gain trimmer" },
    ],
    pinConfiguration: [
      { pin: "AC in", fn: "Mains input", notes: "Screw terminal, live and neutral" },
      { pin: "VCC", fn: "5 V", notes: "Logic supply" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "OUT", fn: "Analog output", notes: "Biased sine, to ADC (divider for 3.3 V)" },
    ],
    wiringNotes:
      "The output swings above 3.3 V: divide it before an ESP32 ADC. The null/zero point drifts with temperature, so re-zero during calibration rather than trusting the trimmer forever.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The module scales mains to a small AC signal; the ADC-side RMS must be multiplied by the divider ratio you calibrate once against a known voltage.",
        code: `const uint8_t ZMPT_PIN = A0;
const float ADC_REF = 5.0;
float offset = 512.0;

void setup() {
  Serial.begin(115200);
  float sum = 0;
  for (int i = 0; i < 500; i++) { sum += analogRead(ZMPT_PIN); delay(1); }
  offset = sum / 500.0;                 // mid-rail bias measured at no input
}

void loop() {
  double sumSq = 0;
  uint16_t n = 1000;
  for (uint16_t i = 0; i < n; i++) {
    float v = (analogRead(ZMPT_PIN) - offset) * (ADC_REF / 1023.0);
    sumSq += v * v;
    delayMicroseconds(200);
  }
  float rms = sqrt(sumSq / n);
  Serial.print(rms, 3); Serial.println(" V at the ADC input");
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A small isolation transformer followed by an op-amp with a mid-rail bias and a trim potentiometer, giving a scaled copy of the mains waveform.",
    commonProblems: [
      { problem: "Reading drifts when the trim pot is touched", solution: "The potentiometer sets the gain. Calibrate it once against a known AC voltage and stop adjusting it; compute true RMS over complete cycles." },
      { problem: "Reading is unstable at low voltage", solution: "The op-amp offset and the ADC reference both matter. Calibrate the zero point with no input and use the same ADC reference every time." },
    ],
    useCases: {
      realWorld: ["Mains voltage logging", "Brownout detection"],
      industrial: ["Supply quality trending"],
      iotProjects: ["Voltage sag alarm", "Appliance signature capture"],
    },
    advantages: ["Isolated sensing of mains voltage", "Cheap module", "Works with any ADC"],
    limitations: ["Output exceeds 3.3 V without a divider", "Zero-point drift affects low-voltage accuracy", "Requires careful calibration"],
    calibration: "Feed a known voltage (or read a multimeter) and adjust the trimmer until the computed RMS matches.",
    applications: ["Energy monitors", "Mains voltage logging", "UPS and generator monitoring"],
    alternatives: ["sct-013-000", "pzem-004t"],
    relatedSensors: ["sct-013-000", "pzem-004t"],
    tags: ["voltage", "ac", "mains", "energy"],
    safetyNotice: "Direct mains connection. Use proper isolation, fuse the input and never work on it live.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 33,
  }),

  sensor({
    name: "INA3221 Triple-Channel Power Monitor",
    slug: "ina3221",
    model: "INA3221",
    categorySlug: "electrical-energy",
    manufacturerSlug: "texas-instruments",
    description:
      "Three current-sense channels with a shared 0–26 V bus measurement, so one chip can profile a multi-rail board instead of three separate monitors.",
    measures: ["Three shunt currents", "Three bus voltages", "Power per channel"],
    workingPrinciple:
      "Each channel has its own differential shunt amplifier and 13-bit ADC; a fourth measurement path covers bus voltage. Averaging and conversion times are programmable per chip, and each channel has programmable warning limits.",
    specs: {
      voltage: "2.7 V – 5.5 V supply; 0–26 V bus",
      current: "≈350 µA",
      range: "Shunt ±163.84 mV full scale; bus 0–26 V",
      accuracy: "±0.25 % gain error",
      resolution: "13-bit ADC",
      responseTime: "140 µs per conversion, averaging up to 1024 samples",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C (0x40–0x4F)"],
      outputType: ["Digital", "Alert"],
    },
    specificationTable: [
      { label: "Channels", value: "3 current + shared bus voltage" },
      { label: "Bus voltage", value: "0–26 V" },
      { label: "ADC", value: "13-bit, programmable averaging" },
      { label: "Supply", value: "2.7–5.5 V" },
      { label: "I²C address", value: "0x40 default" },
    ],
    pinConfiguration: [
      { pin: "IN1+/IN1− … IN3+/IN3−", fn: "Shunt inputs", notes: "Kelvin-wire each shunt" },
      { pin: "VDD", fn: "Supply", notes: "2.7–5.5 V" },
      { pin: "SDA / SCL", fn: "I²C", notes: "Pull-ups" },
      { pin: "GND", fn: "Ground", notes: "—" },
    ],
    wiringNotes:
      "All three channels share a ground reference: they must monitor rails that return to the same ground. Each shunt needs its own pair of sense traces.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Register map: 0x00 config, 0x01/0x02 channel 1 shunt and bus, 0x03/0x04 channel 2, 0x05/0x06 channel 3. Only enabled channels update.",
        code: `#include <Wire.h>

const uint8_t INA_ADDR = 0x40;
const float R_SHUNT = 0.1;            // ohm, check the board

int16_t readReg(uint8_t reg) {
  Wire.beginTransmission(INA_ADDR);
  Wire.write(reg);
  Wire.endTransmission(false);
  Wire.requestFrom(INA_ADDR, (uint8_t)2);
  uint16_t raw = (Wire.read() << 8) | Wire.read();
  return (int16_t)raw >> 3;           // 13-bit, left aligned
}

void setup() {
  Wire.begin();
  Serial.begin(115200);
}

void loop() {
  float shunt1_uV = readReg(0x01) * 40.0;      // 40 uV per LSB
  float bus1_V    = readReg(0x02) * 0.008;     // 8 mV per LSB

  Serial.print(bus1_V, 3); Serial.print(" V  ");
  Serial.print(shunt1_uV / 1000.0 / R_SHUNT, 3); Serial.println(" A");
  delay(500);
}`,
      },
    ],
    internalTechnology: "Three bidirectional shunt-monitor channels, each with a 15-bit ADC and a power accumulator, plus programmable alerts on one die.",
    commonProblems: [
      { problem: "Current reads about half of what a clamp meter shows", solution: "The shunt value in the code must match the resistor fitted (0.1 Ω on most breakouts), and the PGA range limits how large a shunt drop can be measured." },
      { problem: "One channel always reads zero", solution: "Channels are enabled individually in the configuration register; check that, and confirm that channel's shunt is actually in the current path." },
    ],
    useCases: {
      realWorld: ["Solar battery monitoring", "Multi-rail power budgets"],
      industrial: ["Rack power monitoring"],
      iotProjects: ["Three-rail power meter", "Battery discharge logger"],
    },
    advantages: ["Three rails in one chip", "Programmable warning limits", "Compact for multi-rail boards"],
    limitations: ["Shunts must share a ground", "13-bit is coarser than the INA226's 16-bit", "Needs an external shunt per channel"],
    calibration: "Set calibration registers per channel from the actual shunt values; that is what makes the readings true.",
    applications: ["Raspberry Pi power profiling", "Multi-rail boards", "Solar charge monitoring"],
    alternatives: ["ina226", "ina219", "acs712"],
    relatedSensors: ["ina226", "ina219"],
    tags: ["current", "power", "i2c", "multi-channel"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 30,
  }),

  sensor({
    name: "TSL2591 High Dynamic Range Lux Sensor",
    slug: "tsl2591",
    model: "TSL2591",
    categorySlug: "light-optical",
    manufacturerSlug: "ams-osram",
    description:
      "Ambient light sensor spanning 188 µlux to 88 000 lux — from a dark box to direct sun — with separate full-spectrum and IR channels for a true lux calculation.",
    measures: ["Illuminance (lux)", "Visible light", "Infrared"],
    workingPrinciple:
      "Two photodiode channels (visible+IR and IR-only) integrate light into 16-bit counters. Subtracting IR from the combined channel gives a light value closer to the human eye, and gain plus integration time extend the dynamic range across six orders of magnitude.",
    specs: {
      voltage: "3.3 V – 5 V (breakouts regulate)",
      current: "≈0.4 mA active",
      range: "188 µlux – 88 000 lux",
      accuracy: "±15 % (after calibration)",
      resolution: "16-bit per channel",
      responseTime: "Integration 100 ms – 600 ms",
      operatingTemperature: "−30 °C to 80 °C",
      protocol: ["I²C (0x29)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Range", value: "188 µlux – 88 000 lux" },
      { label: "Channels", value: "Full spectrum + IR" },
      { label: "Integration time", value: "100–600 ms" },
      { label: "Gain", value: "×1, ×25, ×428, ×9876" },
      { label: "Supply", value: "3.3–5 V" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "3.3–5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA / SCL", fn: "I²C", notes: "Pull-ups" },
      { pin: "INT", fn: "Interrupt", notes: "Threshold based" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Choose gain and integration so the counts sit mid-scale; saturated channels cannot be corrected afterwards.`,
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: Adafruit TSL2591. Overload is reported as a zero light value, which is the library's saturation signal.",
        code: `#include <Wire.h>
#include <Adafruit_TSL2591.h>

Adafruit_TSL2591 tsl = Adafruit_TSL2591(2591);

void setup() {
  Serial.begin(115200);
  if (!tsl.begin()) {
    Serial.println("TSL2591 not found");
    while (true) delay(1000);
  }
  tsl.setGain(TSL2591_GAIN_MED);
  tsl.setTiming(TSL2591_INTEGRATIONTIME_300MS);
}

void loop() {
  sensors_event_t event;
  tsl.getEvent(&event);
  if (event.light) {
    Serial.print(event.light, 1); Serial.println(" lux");
  } else {
    Serial.println("sensor overloaded - lower the gain");
  }
  delay(1000);
}`,
      },
    ],
    internalTechnology: "Two photodiodes (visible plus IR, and IR only) with programmable gain and integration time, feeding a 16-bit ADC with interrupt logic.",
    commonProblems: [
      { problem: "Both channels saturate at 0xFFFF", solution: "Reduce the gain or the integration time. The lux calculation needs both channels and the gain multiplier, so a clipped channel makes the result meaningless." },
      { problem: "Lux figures are far too high", solution: "The lux formula depends on the channel ratio; a long integration time in bright light clips the visible channel first and inflates the result." },
    ],
    useCases: {
      realWorld: ["Daylight harvesting", "Grow-light measurement"],
      agriculture: ["Greenhouse light levels"],
      iotProjects: ["Automatic blind control", "Light logger"],
    },
    advantages: ["Enormous dynamic range in one part", "IR channel allows a real lux computation", "Simple I²C interface"],
    limitations: ["±15 % absolute accuracy — better for trends than certification", "Needs gain juggling across the day", "3.3 V logic"],
    calibration: "Factory calibrated for lux; for absolute work, compare against a reference lux meter and apply a fixed factor.",
    applications: ["Greenhouse light integration", "Display brightness", "Daylight harvesting"],
    alternatives: ["bh1750", "veml7700", "ldr"],
    relatedSensors: ["veml7700", "bh1750"],
    tags: ["light", "lux", "i2c", "hdr"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 31,
  }),

  sensor({
    name: "VEML6070 UV-A Sensor",
    slug: "veml6070",
    model: "VEML6070",
    categorySlug: "light-optical",
    manufacturerSlug: "vishay",
    description:
      "Digital UV-A sensor that reports the 315–400 nm band as a 16-bit count — useful for sun-exposure and UV-index aggregation, not for UV-B.",
    measures: ["UV-A intensity (counts)", "Relative UV index (derived)"],
    workingPrinciple:
      "A UV-sensitive photodiode with a visible/IR blocking filter feeds a 16-bit integrating ADC. Two I²C addresses (0x38 command, 0x39 data) are used because the chip predates combined read/write addressing.",
    specs: {
      voltage: "2.7 V – 5.5 V",
      current: "≈120 µA",
      range: "UV-A band 315–400 nm",
      accuracy: "Relative; needs a reference for absolute values",
      resolution: "16-bit",
      responseTime: "Integration 62.5 ms – 1.25 s (RSET dependant)",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x38 write, 0x39 read)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Spectral band", value: "UV-A 315–400 nm" },
      { label: "ADC", value: "16-bit integrating" },
      { label: "Supply", value: "2.7–5.5 V" },
      { label: "Addresses", value: "0x38 (command) / 0x39 (data)" },
      { label: "Package", value: "4-pin 2.35 × 1.8 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "2.7–5.5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA / SCL", fn: "I²C", notes: "Pull-ups; the two-address scheme confuses some scanners" },
    ],
    wiringNotes:
      "Quartz or UV-transparent window required: ordinary glass blocks most UV-A below 350 nm, and polycarbonate blocks nearly all of it.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: Adafruit VEML6070. The counts are not a UV index: apply the datasheet's sensitivity figure and the integration time you selected.",
        code: `#include <Wire.h>
#include <Adafruit_VEML6070.h>

Adafruit_VEML6070 uv = Adafruit_VEML6070();

void setup() {
  Serial.begin(115200);
  uv.begin(VEML6070_1_T);        // 1x integration time, RSET on the board
}

void loop() {
  Serial.print("UV counts: ");
  Serial.println(uv.readUV());
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A UV-sensitive photodiode with an integrated UV filter and a 16-bit ADC, configured over I²C with an external set resistor.",
    commonProblems: [
      { problem: "Readings change when the integration-time pin is moved", solution: "The IT pin and RSET together set sensitivity and integration time. Change them as a pair, or the counts have no meaning." },
      { problem: "The device always returns zero", solution: "It powers up in shutdown. Write the configuration register (0x70) to select the integration time before reading the data registers." },
    ],
    useCases: {
      realWorld: ["UV index logging", "Materials weathering tests"],
      agriculture: ["Crop UV exposure"],
      iotProjects: ["UV index display", "Sunburn timer"],
    },
    advantages: ["Simple digital UV-A measurement", "Low power", "Wide supply range"],
    limitations: ["UV-A only — no UV-B, so the full UV index needs another sensor", "Counts require a calibration factor", "Odd dual-address I²C"],
    calibration: "Correlate counts against a reference UV meter or a local UV-index feed to derive your scale factor.",
    applications: ["Sun exposure logging", "UV index displays", "Material ageing tests"],
    alternatives: ["bh1750", "tsl2591"],
    relatedSensors: ["tsl2591", "bh1750"],
    tags: ["uv", "light", "i2c", "safety"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 22,
  }),

  sensor({
    name: "APDS-9960 Gesture & Proximity Sensor",
    slug: "apds-9960",
    model: "APDS-9960",
    categorySlug: "light-optical",
    manufacturerSlug: "ams-osram",
    description:
      "Four-in-one optical sensor: RGB colour, ambient light, proximity and four-direction gesture detection, all over one I²C address.",
    measures: ["Gesture direction (up/down/left/right)", "Proximity (0–10 cm)", "RGB colour", "Ambient light"],
    workingPrinciple:
      "Four directional photodiodes measure IR reflections from a hand moving across the sensor; the on-chip gesture engine tracks the sequence of differential readings. Separate channels handle RGB/clear light and proximity, with an IR LED driver integrated on-die.",
    specs: {
      voltage: "2.4 V – 3.6 V",
      current: "≈1 mA typical",
      range: "Proximity 0–10 cm, gestures 5–15 cm",
      accuracy: "Gesture recognition is pattern-based, not calibrated",
      resolution: "16-bit per colour channel",
      responseTime: "Gesture engine runs at ~100 Hz",
      operatingTemperature: "−30 °C to 85 °C",
      protocol: ["I²C (0x39)"],
      outputType: ["Digital", "Interrupt"],
    },
    specificationTable: [
      { label: "Functions", value: "Gesture, proximity, RGB, ambient light" },
      { label: "Proximity range", value: "≈0–10 cm" },
      { label: "Supply", value: "2.4–3.6 V" },
      { label: "I²C address", value: "0x39" },
      { label: "Package", value: "8-pin 3.94 × 2.36 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "3.3 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA / SCL", fn: "I²C", notes: "Pull-ups" },
      { pin: "INT", fn: "Interrupt", notes: "Gesture or threshold event" },
    ],
    wiringNotes:
      "The sensor needs an IR-transparent cover window and a light barrier between emitter and receiver; put it behind opaque glass and it simply will not see gestures.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: Adafruit APDS9960. Colour sensing and gesture sensing compete for the same ADC, so enable one at a time.",
        code: `#include <Wire.h>
#include <Adafruit_APDS9960.h>

Adafruit_APDS9960 apds;

void setup() {
  Serial.begin(115200);
  if (!apds.begin()) {
    Serial.println("APDS-9960 not found");
    while (true) delay(1000);
  }
  apds.enableColor(true);
  delay(700);                    // let the ALS settle
}

void loop() {
  uint16_t r, g, b, c;
  if (apds.colorDataReady()) {
    apds.getColorData(&r, &g, &b, &c);
    Serial.print(c); Serial.print(" clear  ");
    Serial.print(r); Serial.print(" R  ");
    Serial.print(g); Serial.print(" G  ");
    Serial.print(b); Serial.println(" B");
  }
  delay(100);
}`,
      },
    ],
    internalTechnology: "Four filtered photodiodes for RGBC, an IR LED, and a four-direction photodiode array for gesture detection, with a FIFO and interrupt engine on one die.",
    commonProblems: [
      { problem: "Gestures never fire", solution: "The LED current, gesture gain and proximity threshold all need tuning, and the hand has to pass within about 10 cm of the aperture." },
      { problem: "Colour values drift while idle", solution: "Wait ≈700 ms after power-up for the ALS to stabilise, and disable the ADC between readings so the die does not self-heat." },
    ],
    useCases: {
      realWorld: ["Touchless controls", "Ambient-light adaptation"],
      homeAutomation: ["Gesture-controlled lighting"],
      iotProjects: ["Colour sorter", "Gesture remote"],
    },
    advantages: ["Gesture, proximity and colour in one part", "On-chip gesture engine", "Well supported by libraries"],
    limitations: ["Gesture accuracy is fussy about mounting and ambient IR", "2.4–3.6 V only", "Sunlight saturates the proximity channel"],
    calibration: "Tune the proximity threshold and gesture gain registers per enclosure; there is no factory calibration for gestures.",
    applications: ["Touchless controls", "Phone proximity (original use)", "Colour-aware lighting"],
    alternatives: ["vl6180x", "tcs34725"],
    relatedSensors: ["vl6180x", "tcs34725"],
    tags: ["gesture", "proximity", "rgb", "i2c"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 28,
  }),

  sensor({
    name: "MAX9814 Microphone Amplifier with AGC",
    slug: "max9814",
    model: "MAX9814",
    categorySlug: "sound-vibration",
    manufacturerSlug: "maxim",
    description:
      "Electret microphone module with automatic gain control and a 60 dB range: the usual way to add a usable analog audio level to an MCU.",
    measures: ["Sound pressure level (relative)", "Audio waveform"],
    workingPrinciple:
      "A built-in electret capsule feeds an amplifier whose gain adapts to the signal envelope (AGC) so quiet rooms and loud events both fit the ADC. Gain ceiling, attack and release times are set by external components.",
    specs: {
      voltage: "2.7 V – 5.5 V",
      current: "≈3 mA",
      range: "≈60 dB of AGC range",
      accuracy: "Relative measurement; needs SPL calibration for dB values",
      resolution: "Analog, limited by the ADC",
      responseTime: "AGC attack 10 ms / release configurable (default 100:1)",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: [],
      outputType: ["Analog voltage (biased)"],
    },
    specificationTable: [
      { label: "Gain range", value: "40, 50 or 60 dB (pin selectable)" },
      { label: "AGC hold time", value: "Set by an external capacitor" },
      { label: "Supply", value: "2.7–5.5 V" },
      { label: "Output", value: "Biased analog audio, ~1.25 V DC offset" },
      { label: "Module", value: "MAX9814 breakout with mic capsule" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "3.3–5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "OUT", fn: "Analog audio", notes: "Biased — AC-couple before a 3.3 V ADC" },
      { pin: "GAIN", fn: "Gain select", notes: "VDD/GND/float = 40/50/60 dB" },
    ],
    wiringNotes:
      "The output sits around 1.25 V and swings with audio: AC-couple with a 10 µF capacitor if your ADC cannot handle the offset. Keep the mic away from the board's switching regulator.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The output is biased at roughly 1.25 V: measure peak-to-peak instead of the absolute level, and AC-couple it if you feed an amplifier.",
        code: `const uint8_t MIC_PIN = A0;
const int BIAS = 512;              // ~1.25 V on a 5 V board

void setup() {
  Serial.begin(115200);
}

void loop() {
  int minVal = 1023, maxVal = 0;
  uint32_t start = millis();
  while (millis() - start < 50) {           // 50 ms window
    int v = analogRead(MIC_PIN);
    if (v < minVal) minVal = v;
    if (v > maxVal) maxVal = v;
  }
  int peakToPeak = maxVal - minVal;
  Serial.print("peak-to-peak "); Serial.print(peakToPeak);
  Serial.println(peakToPeak > 400 ? "  loud" : "");
  delay(50);
}`,
      },
    ],
    internalTechnology: "An electret capsule with an internal pre-amplifier, automatic gain control and an output amplifier; the gain strap pins select 40, 50 or 60 dB.",
    commonProblems: [
      { problem: "Audio clips on loud sounds", solution: "Set the gain strap and AGC hold time for the expected level. The output is biased, not rail-to-rail, so clipping arrives earlier than you expect." },
      { problem: "The ADC only sees noise", solution: "The output is biased at roughly 1.25 V. AC-couple it and measure peak-to-peak amplitude rather than the DC level." },
    ],
    useCases: {
      realWorld: ["Noise-level monitoring", "Glass-break detection"],
      industrial: ["Machine sound trending"],
      iotProjects: ["Clap switch", "Sound-level meter"],
    },
    advantages: ["Automatic gain means usable levels at any volume", "Cheap and easy to wire", "Good enough for sound-triggered projects"],
    limitations: ["AGC makes absolute SPL measurement impossible", "Omnidirectional capsule picks up everything", "No digital output"],
    calibration: "For dB values, compare against a sound-level meter at a fixed distance and store the offset — with AGC on, only relative changes are meaningful.",
    applications: ["Clap and sound triggers", "Noise-level logging (relative)", "Voice recording prototypes"],
    alternatives: ["ky-038"],
    relatedSensors: ["ky-038"],
    tags: ["audio", "microphone", "analog", "agc"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 26,
  }),

  sensor({
    name: "SW-420 Vibration Switch",
    slug: "sw-420",
    model: "SW-420",
    categorySlug: "sound-vibration",
    manufacturerSlug: "generic",
    description:
      "Mechanical vibration switch on a comparator board: a spring contact closes on shock or tilt, giving a digital output instead of an analog level.",
    measures: ["Vibration / shock events", "Tilt (coarse)"],
    workingPrinciple:
      "A conductive spring sits inside a cylinder; when the module is shaken the spring touches the wall and completes the circuit. The LM393 comparator cleans that bouncy contact into a digital pulse.",
    specs: {
      voltage: "3.3 V – 5 V",
      current: "≈15 mA",
      range: "Detects shocks above the potentiometer threshold",
      accuracy: "Not applicable — event detection",
      resolution: "Not applicable",
      responseTime: "Milliseconds; contact bounce is normal",
      operatingTemperature: "−10 °C to 60 °C",
      protocol: [],
      outputType: ["Digital", "Analog (module dependent)"],
    },
    specificationTable: [
      { label: "Type", value: "Normally-open spring contact" },
      { label: "Supply", value: "3.3–5 V" },
      { label: "Output", value: "Digital DO, active low" },
      { label: "Sensitivity", value: "Potentiometer on the module" },
      { label: "Bounce", value: "Expected — debounce in software" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "3.3–5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "DO", fn: "Digital output", notes: "Active low on vibration" },
      { pin: "AO", fn: "Analog output", notes: "Module dependent, often unused" },
    ],
    wiringNotes:
      "Treat it as a button: use an interrupt pin with a pull-up and debounce in software. Mount it rigidly to the surface you want to monitor.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The module output is a comparator driven by a spring switch: debounce in software, and mount the board rigidly.",
        code: `const uint8_t VIBRATION_OUT = 2;

volatile uint16_t events = 0;
unsigned long lastEvent = 0;

void onVibration() {
  if (millis() - lastEvent > 50) {   // debounce the mechanical switch
    events++;
    lastEvent = millis();
  }
}

void setup() {
  pinMode(VIBRATION_OUT, INPUT);
  attachInterrupt(digitalPinToInterrupt(VIBRATION_OUT), onVibration, FALLING);
  Serial.begin(115200);
}

void loop() {
  Serial.print("events: "); Serial.println(events);
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A spring-and-ball vibration switch in series with a comparator and an adjustable threshold, all on a small breakout board.",
    commonProblems: [
      { problem: "It triggers continuously", solution: "Turn the sensitivity down and mount the module rigidly: a loose mount is itself a vibration source." },
      { problem: "It never triggers", solution: "The switch is mechanical and responds to acceleration. Gentle taps on a soft surface will not register; test with a firm knock on the same rigid object." },
    ],
    useCases: {
      realWorld: ["Tamper detection", "Machine vibration hints"],
      industrial: ["Pump and fan vibration alarms"],
      iotProjects: ["Door-knock sensor", "Earthquake demo"],
    },
    advantages: ["Extremely cheap", "Zero-power while idle", "Simple digital interface"],
    limitations: ["No magnitude information", "Contact bounce and false triggers", "Mechanical wear limits life"],
    calibration: "Set the module potentiometer so a light tap does not trigger but a real event does.",
    applications: ["Tamper detection", "Door-impact alarms", "Machine vibration hints"],
    alternatives: ["adxl345", "ky-038"],
    relatedSensors: ["adxl345"],
    tags: ["vibration", "switch", "digital", "tamper"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 24,
  }),

sensor({
    name: "GP2Y0A21YK0F IR Distance Sensor",
    slug: "gp2y0a21yk0f",
    model: "GP2Y0A21YK0F",
    categorySlug: "distance-proximity",
    manufacturerSlug: "sharp",
    description:
      "The classic 10–80 cm Sharp infrared rangefinder: analog output, no interference with other sensors, and a curve you will need to calibrate.",
    measures: ["Distance (10–80 cm)"],
    workingPrinciple:
      "IR light from the emitter reflects off the target and lands on a position-sensitive detector; the spot's angle varies with distance through triangulation. The output voltage therefore falls as the target gets further away, non-linearly.",
    specs: {
      voltage: "4.5 V – 5.5 V",
      current: "≈40 mA",
      range: "10–80 cm",
      accuracy: "±5 % (middle of range)",
      resolution: "Analog, ADC limited",
      responseTime: "≈39 ms measurement cycle",
      operatingTemperature: "−10 °C to 60 °C",
      protocol: [],
      outputType: ["Analog voltage"],
    },
    specificationTable: [
      { label: "Range", value: "10–80 cm" },
      { label: "Output", value: "≈3.1 V at 10 cm → ≈0.4 V at 80 cm" },
      { label: "Update rate", value: "≈25 Hz" },
      { label: "Supply", value: "5 V, ≈40 mA" },
      { label: "Connector", value: "3-pin JST" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "VO", fn: "Analog output", notes: "Non-linear voltage" },
    ],
    wiringNotes:
      "The output can exceed 3.3 V at close range: divide it or use a 3.3 V-tolerant ADC. The datasheet recommends averaging several readings and ignoring the first after power-up.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The output is a curve, not a linear voltage. Print the voltage first, then fit the datasheet polynomial against measured distances rather than trusting a copied formula.",
        code: `const uint8_t SENSOR_PIN = A0;

void setup() {
  Serial.begin(115200);
}

void loop() {
  // average to smooth the 50 Hz ripple from indoor lighting
  uint32_t sum = 0;
  for (uint8_t i = 0; i < 16; i++) { sum += analogRead(SENSOR_PIN); delay(2); }
  float volts = (sum / 16.0) * (5.0 / 1023.0);

  Serial.print(volts, 3);
  Serial.println(" V  (convert with the datasheet curve for your unit)");
  delay(100);
}`,
      },
    ],
    internalTechnology: "An IR LED emitter, a position-sensitive photodiode and a signal-processing IC that converts the spot position into a distance-dependent voltage.",
    commonProblems: [
      { problem: "Reading flickers between near and far values", solution: "The voltage-to-distance curve is not monotonic at the extremes: clamp to the documented 10–80 cm window and discard out-of-range samples." },
      { problem: "Readings change with the target colour", solution: "Dark or matte surfaces reflect less light. Calibrate against the surfaces actually in use and apply a median filter over several samples." },
    ],
    useCases: {
      realWorld: ["Tank level detection", "Robot obstacle avoidance"],
      iotProjects: ["Line-following with distance checks", "Non-contact level gauge"],
    },
    advantages: ["Reliable, well-documented curve", "No acoustic crosstalk", "Cheap and available everywhere"],
    limitations: ["Non-linear output", "Sensitive to target colour and sunlight", "50 Hz ripple from indoor lighting"],
    calibration: "Use the datasheet polynomial (voltage → distance) and refine with a ruler in your actual mounting.",
    applications: ["Obstacle avoidance", "Liquid level in a tank", "Presence detection"],
    alternatives: ["gp2y0a41sk0f", "vl53l0x", "hc-sr04"],
    relatedSensors: ["gp2y0a41sk0f", "hc-sr04"],
    tags: ["ir", "distance", "analog", "sharp"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 29,
  }),

  sensor({
    name: "MQ-9 CO & Flammable Gas Sensor",
    slug: "mq-9",
    model: "MQ-9",
    categorySlug: "safety-detection",
    manufacturerSlug: "winsen",
    description:
      "Carbon-monoxide and flammable-gas metal-oxide sensor with a high/low temperature cycle, widely sold as a cheap CO detector — which it is not certified to be.",
    measures: ["Relative CO concentration", "Relative combustible gas"],
    workingPrinciple:
      "The heater alternates between a low temperature (CO detection) and a high temperature (cleaning/combustible detection) cycle. Resistance changes in each phase are read as two analog levels; without the cycle the sensor drifts and cross-sensitises badly.",
    specs: {
      voltage: "5 V heater, 3.3–5 V logic",
      current: "≈150 mA",
      range: "10–1000 ppm CO (datasheet claim)",
      accuracy: "Not specified — strongly humidity dependent",
      resolution: "Analog only",
      responseTime: "≈60 s to 90 % of reading",
      operatingTemperature: "−10 °C to 50 °C",
      protocol: [],
      outputType: ["Analog voltage", "Digital threshold"],
    },
    specificationTable: [
      { label: "Target gases", value: "CO, methane, LPG (cross-sensitive)" },
      { label: "Heater cycle", value: "≈60 s low / 90 s high" },
      { label: "Range", value: "≈10–1000 ppm CO" },
      { label: "Warm-up", value: "24–48 h burn-in" },
      { label: "Module", value: "MQ-9 breakout with comparator" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "AO", fn: "Analog output", notes: "To ADC (divide for 3.3 V)" },
      { pin: "DO", fn: "Digital threshold", notes: "Potentiometer set" },
    ],
    wiringNotes:
      "Implement the heater cycle in software: leaving the heater permanently low gives readings that drift and react to everything but CO.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "This is a demonstration of the cycle, not a detector. A certified CO alarm is the only acceptable protection.",
        code: `const uint8_t MQ_PIN = A0;
const uint8_t HEATER_PIN = 7;
float r0 = 0;

float readRs() {
  float volts = analogRead(MQ_PIN) * (5.0 / 1023.0);
  return 10.0 * (5.0 - volts) / volts;
}

void setup() {
  Serial.begin(115200);
  pinMode(HEATER_PIN, OUTPUT);
  delay(30000);
  for (int i = 0; i < 100; i++) { r0 += readRs(); delay(50); }
  r0 /= 100.0;
}

void loop() {
  digitalWrite(HEATER_PIN, LOW);       // CO-sensitive phase
  delay(60000);
  Serial.print("CO phase Rs/R0 = "); Serial.println(readRs() / r0, 3);
  digitalWrite(HEATER_PIN, HIGH);      // cleaning phase
  delay(90000);
}`,
      },
    ],
    internalTechnology: "A tin-dioxide layer whose heater alternates between a CO-sensitive low temperature and a self-cleaning high temperature, read as two analog levels.",
    commonProblems: [
      { problem: "Reading reacts to everything except CO", solution: "Cross-sensitivity to methane and LPG is the norm. Implement the heater cycle first, then treat the output as a relative index, not ppm." },
      { problem: "Constant high output after weeks of use", solution: "The element ages and its baseline rises. Re-run the clean-air calibration periodically, and replace the sensor if the baseline keeps climbing." },
    ],
    useCases: {
      realWorld: ["Combustion experiment monitoring"],
      iotProjects: ["CO trend demonstration", "Gas alarm teaching build"],
    },
    advantages: ["Cheap CO indication", "Also responds to combustible gas", "Simple analog interface"],
    limitations: ["Not selective and not certified", "Needs the two-temperature cycle", "Humidity severely affects the baseline"],
    calibration: "Clean-air zero plus a rough span curve; a real CO calibration needs bottled gas and a chamber.",
    applications: ["Learning projects", "Garage air-quality hints"],
    alternatives: ["mq-4", "mq-8", "mq-7"],
    relatedSensors: ["mq-4", "mq-8"],
    tags: ["gas", "co", "combustible", "mox", "safety"],
    safetyNotice:
      "Never use as a carbon-monoxide alarm. CO is odourless and lethal; a certified mains or battery CO alarm is the only acceptable protection.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 30,
  }),

  sensor({
    name: "Gravity Analog pH Sensor (SEN0161)",
    slug: "gravity-ph-sensor",
    model: "SEN0161",
    categorySlug: "water-quality",
    manufacturerSlug: "dfrobot",
    description:
      "Analog water pH kit: a glass electrode probe and a signal board that produces 0–3 V for pH 0–14, aimed at hydroponics and pool monitoring.",
    measures: ["Water / solution pH (0–14)"],
    workingPrinciple:
      "A glass membrane develops a voltage proportional to the hydrogen-ion activity (Nernst equation, ≈59 mV per pH unit at 25 °C). The board's high-impedance amplifier buffers that tiny signal into something an ADC can read.",
    specs: {
      voltage: "3.3 V – 5.5 V",
      current: "≈5–10 mA",
      range: "pH 0–14",
      accuracy: "±0.1 pH after two-point calibration",
      resolution: "Limited by the ADC (~0.02 pH with a 12-bit ADC)",
      responseTime: "≈1 s in stirred solution, minutes to stabilise from dry storage",
      operatingTemperature: "0 °C to 60 °C (probe limit)",
      protocol: [],
      outputType: ["Analog voltage"],
    },
    specificationTable: [
      { label: "Range", value: "pH 0–14" },
      { label: "Output", value: "0–3 V at 5 V supply" },
      { label: "Electrode", value: "Glass bulb, BNC connector" },
      { label: "Calibration", value: "Two-point (pH 4.00 and 7.00 buffers)" },
      { label: "Probe life", value: "6–18 months with proper storage" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "PO", fn: "Analog output", notes: "0–3 V, to ADC" },
      { pin: "BNC", fn: "Probe connector", notes: "Keep dry and clean" },
    ],
    wiringNotes:
      "The probe must not be stored dry — keep the bulb in pH 4 storage solution or KCl. Power the board from a clean 5 V rail; noise on the analog supply shows up directly in pH.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: DFRobot_PH. Calibrate with pH 4.00 and 7.00 buffers using the library's calibration mode, and feed the real water temperature.",
        code: `#include <DFRobot_PH.h>
#include <EEPROM.h>

DFRobot_PH ph;
float temperature = 25.0;

void setup() {
  Serial.begin(115200);
  ph.begin();
}

void loop() {
  float voltage = analogRead(A0) * (5.0 / 1024.0);   // board output to ADC
  float value = ph.readPH(voltage, temperature);     // temperature compensation

  Serial.print("pH "); Serial.println(value, 2);

  // keep the probe wet: dry storage destroys the glass bulb
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A glass pH electrode whose high-impedance output is buffered by an op-amp board before reaching an ADC; the electrode voltage is linear in pH.",
    commonProblems: [
      { problem: "The reading drifts and needs calibration weekly", solution: "Glass electrodes age. Store the probe in KCl solution, calibrate with pH 4.00 and 7.00 buffers, and expect slow drift as the bulb dehydrates." },
      { problem: "Reading is stable but off by a constant", solution: "Run the two-point calibration to fix offset and slope. A probe that dried out needs hours of soaking before it reads correctly again." },
    ],
    useCases: {
      realWorld: ["Hydroponic nutrient control", "Aquarium monitoring"],
      agriculture: ["Soil and water pH in irrigation"],
      industrial: ["Effluent pH trending"],
      iotProjects: ["Hydroponics controller", "Water-quality node"],
    },
    advantages: ["Real glass-electrode pH measurement", "Standard BNC probe, replaceable", "Well documented by DFRobot"],
    limitations: [
      "Probe ages and must be replaced periodically",
      "Two-point calibration is mandatory",
      "Not suitable for pure water (low conductivity) or high-temperature solutions",
    ],
    calibration: "Soak in pH 7.00 buffer, set the offset; then pH 4.00 buffer and set the slope. Recalibrate monthly.",
    applications: ["Hydroponics", "Pool and spa monitoring", "Aquarium controllers"],
    relatedSensors: ["soil-ph-sensor", "tds-sensor", "turbidity-sensor"],
    alternatives: ["soil-ph-sensor", "tds-sensor"],
    tags: ["ph", "water", "analog", "hydroponics"],
    safetyNotice: "The probe contains a small amount of potassium chloride solution; avoid ingestion and keep it away from food preparation.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 40,
  }),
];
