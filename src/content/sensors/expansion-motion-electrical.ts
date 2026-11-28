import { ARDUINO_I2C, sensor } from "./_helpers";

/**
 * Catalogue expansion, batch 3 — distance, motion, current and colour.
 *
 * Same provenance rules: hand-transcribed datasheet values, no linked datasheet
 * yet, `verification: "estimated"`, no borrowed product photos.
 */

const DATASHEET_NOTE = {
  label: "Manufacturer datasheet (values transcribed by hand)",
  note: "Transcribed from the vendor datasheet; the datasheet URL is not linked yet, so the record is marked estimated rather than verified.",
};

export const EXPANSION_MOTION_SENSORS = [
  sensor({
    name: "VL53L1X Time-of-Flight Distance Sensor",
    slug: "vl53l1x",
    model: "VL53L1X",
    categorySlug: "distance-proximity",
    manufacturerSlug: "stmicroelectronics",
    description:
      "ST's long-range ToF sensor: 4 m in the dark, up to 50 Hz, millimetre resolution, and a programmable region of interest for multi-zone presence detection.",
    longDescription:
      "The VL53L1X is the bigger sibling of the VL53L0X. It keeps the invisible class-1 laser approach but adds a proper ranging sensor with adjustable timing budget, a 16×16 SPAD array that can be grouped into zones, and a detection threshold for presence sensing. Unlike ultrasound it does not care about the acoustic environment, but it does care about very dark, very shiny or very absorptive targets.",
    measures: ["Distance (mm)", "Target presence", "Ambient light level (rough)"],
    workingPrinciple:
      "A 940 nm VCSEL emits short pulses; photons reflected from the target return to a SPAD array, and the flight time gives distance directly. Histogram processing on-chip rejects interference, and the region of interest can be limited to a few zones so the sensor watches a door frame rather than the whole room.",
    internalTechnology: "940 nm VCSEL, SPAD array, on-chip histogram processing, I²C with a dedicated interrupt line.",
    specs: {
      voltage: "2.6 V – 3.5 V (breakouts add a 3.3/5 V regulator)",
      current: "≈20 mA average while ranging",
      range: "Up to 4 m (dark, long mode); ~1.3 m in bright sunlight",
      accuracy: "±5 % (typical, white target)",
      resolution: "1 mm reported, ~20 mm noise dependent on timing budget",
      responseTime: "20–1000 ms timing budget, up to 50 Hz",
      operatingTemperature: "−20 °C to 85 °C",
      protocol: ["I²C (0x29)", "XSHUT/GPIO1 control"],
    },
    specificationTable: [
      { label: "Maximum range", value: "4 m (dark), ~1.3 m (strong ambient light)" },
      { label: "Field of view", value: "27° (programmable ROI)" },
      { label: "Laser class", value: "Class 1, 940 nm invisible" },
      { label: "Timing budget", value: "20–1000 ms" },
      { label: "Supply", value: "2.6–3.5 V" },
      { label: "Package", value: "12-pin optical module 4.9 × 2.5 × 1.56 mm" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "3.3 V (breakout accepts 5 V)" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "XSHUT", fn: "Reset / address select", notes: "Hold low to disable — needed when using two sensors" },
      { pin: "GPIO1", fn: "Interrupt", notes: "Signals a new measurement" },
    ],
    pinoutNotes:
      "The cover glass (a small aperture under the metal shield) must stay clean; fingerprints and dust on it show up as range errors.",
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Both sensors in the VL53L1X family answer at 0x29, so use XSHUT to bring them up one at a time and reprogram an address when you need more than one.`,
    connectionTutorial:
      "1. Connect power, ground and I²C, plus GPIO1 if you want interrupt-driven reads.\n2. Initialise the driver and choose short, medium or long distance mode.\n3. Set a timing budget (50 ms is a good start).\n4. Read distance and the target status; discard ranges flagged as invalid.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <VL53L1X.h>

VL53L1X tof;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  tof.setBus(&Wire);
  tof.setTimeout(500);
  if (!tof.init()) { Serial.println("VL53L1X not found"); while (1) delay(10); }
  tof.setDistanceMode(VL53L1X::Long);
  tof.setMeasurementTimingBudget(50000);   // 50 ms
  tof.startContinuous(50);
}

void loop() {
  int mm = tof.read();
  Serial.printf("%d mm  status=%d\\n", mm, tof.ranging_data.range_status);
}`,
      },
    ],
    advantages: ["Millimetre resolution over metres", "Works in total darkness", "Programmable ROI for presence detection", "Immune to acoustic noise"],
    limitations: [
      "Ambient sunlight shortens the usable range",
      "Very dark or very shiny targets return weak signals",
      "Two sensors need address juggling via XSHUT",
    ],
    calibration: "No calibration required; use the offset and crosstalk calibration APIs if you mount it behind a cover glass.",
    commonProblems: [
      { problem: "Range readings flip between two values", solution: "Interference from another 940 nm emitter (a second ToF sensor) — stagger their timing or use XSHUT." },
      { problem: "Always reports 8190 mm", solution: "No return signal: target out of range, too absorbing, or the aperture is blocked." },
    ],
    useCases: {
      realWorld: ["People counting at a doorway"],
      industrial: ["Level and presence detection on conveyors"],
      homeAutomation: ["Touchless switches"],
      iotProjects: ["Parking-space sensors"],
    },
    applications: ["Robotics", "Presence detection", "Liquid level", "Drones"],
    alternatives: ["vl53l0x", "tf-luna", "hc-sr04"],
    relatedSensors: ["vl53l0x", "hc-sr04", "tf-luna"],
    tags: ["tof", "laser", "distance", "i2c", "st"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 56,
  }),

  sensor({
    name: "TF-Luna LiDAR Distance Sensor",
    slug: "tf-luna",
    model: "TF-Luna",
    categorySlug: "distance-proximity",
    manufacturerSlug: "benewake",
    description:
      "Single-point LiDAR module: 0.2–8 m indoors, 100 Hz, with UART and I²C outputs and a 2° beam that suits outdoor-ish ranging where ultrasound struggles.",
    longDescription:
      "The TF-Luna is the entry point to real LiDAR ranging. Its narrow 850 nm beam gives a much tighter spot than ultrasonic sensors, so it measures the thing in front of it rather than whatever the cone happens to hit. It supports 100 Hz updates over UART, and there are I²C firmware variants — check which protocol your unit ships with before wiring it.",
    measures: ["Distance (cm)", "Signal strength", "Temperature (internal)"],
    workingPrinciple:
      "A modulated 850 nm laser is aimed at the target; the receiver measures the phase/timing of the returned light to compute distance, using the signal strength to reject weak returns. Output is a framed serial packet with distance, strength and temperature.",
    internalTechnology: "850 nm laser diode, avalanche photodiode receiver, onboard distance processing MCU, UART/I²C.",
    specs: {
      voltage: "4.5 V – 5.5 V",
      current: "≈70 mA average (110 mA peak)",
      range: "0.2–8 m (90 % reflectivity), 0.2–2.5 m at 10 %",
      accuracy: "±6 cm (0.2–6 m)",
      resolution: "1 cm",
      responseTime: "10 ms frame period (100 Hz max)",
      operatingTemperature: "−10 °C to 60 °C",
      protocol: ["UART 115200 8N1", "I²C (firmware variant)"],
      outputType: ["Digital serial"],
    },
    specificationTable: [
      { label: "Range", value: "0.2–8 m" },
      { label: "Accuracy", value: "±6 cm" },
      { label: "Update rate", value: "up to 100 Hz" },
      { label: "Beam divergence", value: "≈2°" },
      { label: "Supply", value: "5 V, ~70 mA" },
      { label: "Interface", value: "UART (default) or I²C by firmware" },
    ],
    pinConfiguration: [
      { pin: "5V", fn: "Power", notes: "4.5–5.5 V, clean supply" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "TX", fn: "UART out", notes: "3.3 V logic" },
      { pin: "RX", fn: "UART in", notes: "3.3 V logic" },
    ],
    pinoutNotes:
      "The 4-pin connector is keyed; do not force it. Some units ship in I²C mode — the configuration software (TF-Luna GUI) flips the protocol.",
    wiringNotes:
      "Cross TX to RX. Power from a stable 5 V rail; on a breadboard with long wires the module browns out and stops sending frames. Aim at a matte surface for best results.",
    connectionTutorial:
      "1. Power the module and connect TX/RX at 115200 baud.\n2. Read 9-byte frames starting with 0x59 0x59.\n3. Combine the two distance bytes (low byte first), then the strength and temperature bytes.\n4. Check the strength value — below ~100 the range reading is unreliable.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <HardwareSerial.h>
HardwareSerial lidar(2);

void setup() {
  Serial.begin(115200);
  lidar.begin(115200, SERIAL_8N1, 16, 17);   // RX, TX
}

void loop() {
  if (lidar.available() >= 9) {
    uint8_t f[9];
    lidar.readBytes(f, 9);
    if (f[0] == 0x59 && f[1] == 0x59) {
      uint16_t dist = f[2] | (f[3] << 8);
      uint16_t strength = f[4] | (f[5] << 8);
      Serial.printf("%u cm  strength %u\\n", dist, strength);
    }
  }
}`,
      },
    ],
    advantages: ["Narrow beam — measures what you point it at", "100 Hz updates", "Longer usable range than cheap ultrasound"],
    limitations: [
      "Range collapses on dark or retro-reflective targets",
      "Bright sunlight degrades performance",
      "Needs a solid 5 V supply and 3.3 V level logic",
    ],
    calibration: "No user calibration; use the built-in signal-strength field to decide whether a reading is trustworthy.",
    commonProblems: [
      { problem: "No frames at all", solution: "TX/RX swapped, wrong baud rate, or the unit is in I²C mode." },
      { problem: "Distance jumps to maximum", solution: "Weak return — dark clothing, glass, or a target at a shallow angle." },
    ],
    useCases: {
      realWorld: ["People counting", "Drone altitude (short range)"],
      industrial: ["Conveyor object detection", "Tank level"],
      homeAutomation: ["Trash-bin fill level"],
      iotProjects: ["Robot obstacle sensing"],
    },
    applications: ["Robotics", "Level sensing", "Obstacle detection"],
    alternatives: ["vl53l1x", "hc-sr04", "jsn-sr04t"],
    relatedSensors: ["vl53l1x", "hc-sr04"],
    tags: ["lidar", "distance", "uart", "benewake"],
    safetyNotice: "Class 1 laser product; do not stare into the emitter through magnifying optics.",
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 48,
  }),

  sensor({
    name: "MPU9250 9-Axis IMU",
    slug: "mpu9250",
    model: "MPU9250",
    categorySlug: "motion-orientation",
    manufacturerSlug: "invensense",
    description:
      "Nine-axis inertial module: 3-axis accelerometer, gyroscope and magnetometer in one package, sharing an I²C/SPI bus through a documented register map.",
    longDescription:
      "The MPU9250 combines the MPU6500 6-axis IMU with an AK8963 magnetometer on the same die. It is the classic step up from the MPU6050 when heading is needed, though the magnetometer sits behind the MPU's auxiliary I²C bus and needs pass-through mode or direct mode to read. Sensor fusion is up to you — the chip has no quaternion output.",
    measures: ["Acceleration", "Angular rate", "Magnetic field", "Orientation (with fusion on the host)"],
    workingPrinciple:
      "MEMS proof masses respond to acceleration and rotation; capacitive sensing converts the motion to 16-bit digitised rates. A separate Hall/magnetoresistive structure measures the field on three axes. The host fuses the three streams (typically with a Madgwick or Kalman filter) into attitude.",
    internalTechnology: "Triple-axis MEMS accelerometer and gyroscope plus AK8963 magnetometer, 16-bit ADCs, DMP, I²C/SPI.",
    specs: {
      voltage: "2.4 V – 3.6 V (breakouts add a 3.3 V regulator and level shifting)",
      current: "≈3.7 mA with all sensors on",
      range: "±2/4/8/16 g, ±250–2000 °/s, ±4800 µT",
      accuracy: "Gyro sensitivity 131 LSB/(°/s) at ±250 °/s",
      resolution: "16-bit per axis",
      responseTime: "Sample rates up to 1 kHz (accel) / 8 kHz (gyro)",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x68/0x69)", "SPI"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Accelerometer ranges", value: "±2, ±4, ±8, ±16 g" },
      { label: "Gyroscope ranges", value: "±250, ±500, ±1000, ±2000 °/s" },
      { label: "Magnetometer range", value: "±4800 µT (AK8963)" },
      { label: "Supply", value: "2.4–3.6 V" },
      { label: "Interface", value: "I²C 400 kHz or SPI 1 MHz" },
      { label: "Package", value: "QFN-24 3 × 3 mm" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "3.3 V on breakouts (5 V tolerant boards exist)" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "INT", fn: "Interrupt", notes: "Data-ready / motion interrupt" },
      { pin: "FSYNC", fn: "Frame sync", notes: "Usually left unconnected" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Mount it rigidly — vibration between the board and the frame is read as real motion. Keep it away from magnets and high-current traces for the magnetometer to be usable.`,
    connectionTutorial:
      "1. Confirm WHO_AM_I (0x71 for MPU9250) over I²C.\n2. Set accelerometer and gyro ranges, then enable the sensors.\n3. To read the magnetometer, enable bypass mode (INT_PIN_CFG bit 1) so the AK8963 appears at 0x0C.\n4. Collect calibration offsets by rotating the board through all orientations.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <MPU9250_asukiaaa.h>

MPU9250_asukiaaa imu;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  imu.setWire(&Wire);
  imu.beginAccel();
  imu.beginGyro();
  imu.beginMag();
}

void loop() {
  imu.accelUpdate(); imu.gyroUpdate(); imu.magUpdate();
  Serial.printf("a=(%.2f, %.2f, %.2f) g  w=(%.1f, %.1f, %.1f) dps  m=(%.1f, %.1f, %.1f) uT\\n",
    imu.accelX(), imu.accelY(), imu.accelZ(),
    imu.gyroX(), imu.gyroY(), imu.gyroZ(),
    imu.magX(), imu.magY(), imu.magZ());
  delay(100);
}`,
      },
    ],
    advantages: ["Nine axes on one bus", "High sample rates for vibration work", "Well-supported by libraries"],
    limitations: [
      "No on-chip fusion — you must run your own filter",
      "The magnetometer is a separate die behind the IMU's auxiliary bus, which confuses beginners",
      "Genuine parts are counterfeited; cheap modules often contain clones with different WHO_AM_I values",
    ],
    calibration: "Accelerometer: six-face offset calibration. Gyro: bias capture at rest. Magnetometer: hard and soft iron calibration by rotating through all orientations.",
    commonProblems: [
      { problem: "WHO_AM_I returns 0x70 or 0x98", solution: "Clone or a different family member (MPU6500/AK8963 combinations) — adjust the driver or return the module." },
      { problem: "Heading drifts wildly", solution: "Magnetometer not calibrated for hard iron, or mounted near a speaker or motor." },
    ],
    useCases: {
      realWorld: ["Drone flight controllers"],
      industrial: ["Vibration monitoring", "Tilt alarms"],
      homeAutomation: ["Gesture remotes"],
      iotProjects: ["Dead-reckoning trackers"],
    },
    applications: ["Robotics", "Drones", "Wearables", "Antenna pointing"],
    alternatives: ["mpu6050", "bno055", "adxl345"],
    relatedSensors: ["mpu6050", "bno055", "adxl345"],
    tags: ["imu", "9-axis", "i2c", "spi", "magnetometer"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 52,
  }),

  sensor({
    name: "BNO055 9-Axis IMU with Sensor Fusion",
    slug: "bno055",
    model: "BNO055",
    categorySlug: "motion-orientation",
    manufacturerSlug: "bosch-sensortec",
    description:
      "Nine-axis module with a Cortex-M0 running Bosch's fusion firmware, so it outputs a ready-made quaternion, Euler angles or linear acceleration instead of raw axes.",
    longDescription:
      "The BNO055 is what you buy when you want orientation and not a filter-tuning project. The onboard Cortex-M0 fuses accelerometer, gyroscope and magnetometer into an absolute orientation, and reports a calibration status per sensor so you know when to trust the heading.",
    measures: ["Orientation (quaternion / Euler)", "Acceleration", "Angular rate", "Magnetic field", "Linear acceleration", "Gravity vector"],
    workingPrinciple:
      "Bosch's fusion firmware combines the three sensor streams using a Kalman-style estimator, compensating for gyro bias and magnetic distortion. The host simply reads the orientation registers; the internal fusion rate is 100 Hz by default.",
    internalTechnology: "Triple MEMS accelerometer, gyroscope and magnetometer with an integrated 32-bit Cortex-M0 fusion core.",
    specs: {
      voltage: "2.4 V – 3.6 V (breakouts add a 3.3 V regulator; 5 V boards exist)",
      current: "≈12 mA in fusion mode",
      range: "±2/4/8/16 g, ±125–2000 °/s, ±1300 µT",
      accuracy: "Heading ±1° after full calibration (typical)",
      resolution: "0.01° reported orientation",
      responseTime: "100 Hz fusion output (configurable)",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x28/0x29)", "UART (HID)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Orientation output", value: "Quaternion, Euler (0.01° resolution)" },
      { label: "Fusion rate", value: "100 Hz default" },
      { label: "Calibration", value: "Per-sensor status 0–3 reported in a register" },
      { label: "Supply", value: "2.4–3.6 V" },
      { label: "Interface", value: "I²C or UART" },
      { label: "Package", value: "LGA-28 5.2 × 3.8 mm" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "3.3 V (5 V on Adafruit-style boards)" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "RST", fn: "Reset", notes: "Optional" },
      { pin: "INT", fn: "Interrupt", notes: "Optional" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Calibrate away from motors and speakers — the magnetometer calibration is stored in the chip and is invalidated by a new magnetic environment.`,
    connectionTutorial:
      "1. Confirm the chip ID (0xA0 at register 0x00).\n2. Set the operation mode to NDOF (fusion with magnetometer).\n3. Read the calibration registers for system, gyro, accel and mag until all reach 3.\n4. Then read Euler or quaternion registers and ignore the first few seconds of output.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_BNO055.h>

Adafruit_BNO055 bno = Adafruit_BNO055(55, 0x28, &Wire);

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!bno.begin()) { Serial.println("BNO055 not found"); while (1) delay(10); }
  bno.setExtCrystalUse(true);
}

void loop() {
  sensors_event_t event;
  bno.getEvent(&event);
  uint8_t sys, gyro, accel, mag;
  bno.getCalibration(&sys, &gyro, &accel, &mag);
  Serial.printf("yaw %.1f pitch %.1f roll %.1f  cal %u%u%u%u\\n",
    event.orientation.x, event.orientation.y, event.orientation.z, sys, gyro, accel, mag);
  delay(200);
}`,
      },
    ],
    advantages: ["Orientation out of the box — no filter tuning", "Per-sensor calibration status", "Handles magnetic distortion better than a hand-rolled filter"],
    limitations: [
      "More expensive than a raw IMU",
      "Fusion quality still depends on magnetic environment",
      "Firmware version differences and clones (BNO080) require different drivers",
    ],
    calibration: "Rotate the board slowly through all orientations until all four calibration counters read 3. The result is stored on-chip until power is removed.",
    commonProblems: [
      { problem: "System calibration never reaches 3", solution: "The magnetic environment is disturbed; move away from metal, motors and magnets and repeat the rotation." },
      { problem: "Heading jumps 180°", solution: "Magnetometer calibration lost or the module is near a strong field; recalibrate." },
    ],
    useCases: {
      realWorld: ["Camera gimbals", "Robot heading"],
      industrial: ["Antenna and solar tracker pointing"],
      homeAutomation: ["Smart door position"],
      iotProjects: ["Motion capture prototypes"],
    },
    applications: ["Robotics", "Drones", "VR controllers", "Stabilisation"],
    alternatives: ["mpu9250", "mpu6050"],
    relatedSensors: ["mpu9250", "mpu6050"],
    tags: ["imu", "fusion", "orientation", "i2c", "bosch"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 49,
  }),

  sensor({
    name: "INA226 Current & Power Monitor",
    slug: "ina226",
    model: "INA226",
    categorySlug: "electrical-energy",
    manufacturerSlug: "texas-instruments",
    description:
      "High-side current, voltage and power monitor: 0–36 V bus, 16-bit resolution, ±0.1 % gain error, with programmable alert thresholds over I²C.",
    longDescription:
      "The INA226 measures bus voltage and the drop across an external shunt resistor, then computes current and power in hardware. Compared with the INA219 it has better accuracy, a warning output and a wider choice of shunt values, which makes it the usual choice for solar, battery and DC-load monitoring above a few hundred milliamps.",
    measures: ["Bus voltage", "Current (via shunt)", "Power", "Energy (accumulated in software)"],
    workingPrinciple:
      "A differential amplifier measures the voltage across the shunt; a second channel measures the bus voltage to ground. Both are converted by a 16-bit ADC with configurable averaging, and the chip multiplies current × voltage into a power register. Calibration registers set the shunt value and scale the results.",
    internalTechnology: "Zero-drift current-sense amplifier, 16-bit ADC, power calculation logic, I²C with alert output.",
    specs: {
      voltage: "2.7 V – 5.5 V supply; 0–36 V bus measurement",
      current: "≈330 µA supply; measurable current set by the shunt",
      range: "Bus 0–36 V; shunt ±81.92 mV full scale",
      accuracy: "±0.1 % gain error, ±10 µV offset",
      resolution: "16-bit ADC, 1.25 mV bus LSB at default settings",
      responseTime: "Conversion 140 µs–8.244 ms depending on averaging",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C (0x40–0x4F)"],
      outputType: ["Digital", "Alert output"],
    },
    specificationTable: [
      { label: "Bus voltage range", value: "0–36 V" },
      { label: "Full-scale shunt voltage", value: "±81.92 mV" },
      { label: "Gain error", value: "±0.1 %" },
      { label: "Supply", value: "2.7–5.5 V" },
      { label: "I²C address", value: "0x40 default, 16 addresses" },
      { label: "Package", value: "VSSOP-10 / WSON-10" },
    ],
    pinConfiguration: [
      { pin: "IN+ / IN−", fn: "Shunt sense inputs", notes: "Kelvin-connect to the shunt" },
      { pin: "VBUS", fn: "Bus voltage", notes: "0–36 V, measure at the load side" },
      { pin: "VDD", fn: "Supply", notes: "2.7–5.5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA/SCL", fn: "I²C", notes: "Pull-ups to VDD (3.3 V)" },
      { pin: "ALERT", fn: "Alert", notes: "Open-drain, programmable thresholds" },
    ],
    wiringNotes:
      "Keep the two shunt sense traces a twisted pair right up to the resistor pads; any extra trace resistance lands directly in the current reading. The high side of the shunt sits at bus potential, so never touch it while powered.",
    connectionTutorial:
      "1. Choose a shunt: 81.92 mV / expected maximum current.\n2. Program the calibration register with the shunt value and current LSB.\n3. Read shunt voltage, bus voltage, current and power registers.\n4. Set the alert register if you want a hardware over-current warning.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_INA226.h>

Adafruit_INA226 ina;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!ina.begin(0x40, &Wire)) { Serial.println("INA226 not found"); while (1) delay(10); }
  ina.setShunt(0.002, 10.0);         // 2 mOhm shunt, 10 A max
  ina.setAveragingMode(INA226_128_SAMPLES);
  ina.setConversionTime(INA226_1100_us);
}

void loop() {
  Serial.printf("%.2f V  %.3f A  %.2f W\\n", ina.getBusVoltage(), ina.getCurrent(), ina.getPower());
  delay(500);
}`,
      },
    ],
    advantages: ["Same chip measures voltage, current and power", "Better accuracy than the INA219", "Sixteen selectable I²C addresses", "Hardware alert output"],
    limitations: ["Needs an appropriate shunt resistor and Kelvin wiring", "0–36 V bus limit — no mains or 48 V systems", "Digital-only: no analog output for a scope"],
    calibration: "Set the calibration register for your shunt value; that single number determines the accuracy of every current and power reading.",
    commonProblems: [
      { problem: "Current reads negative", solution: "IN+ and IN− swapped — the shunt polarity sets the sign." },
      { problem: "Readings noisy at low current", solution: "Increase averaging and use a larger shunt; also check the shunt's power rating." },
    ],
    useCases: {
      realWorld: ["Solar charge monitoring"],
      industrial: ["DC load profiling"],
      homeAutomation: ["Energy dashboards"],
      iotProjects: ["Battery-powered device power budget"],
    },
    applications: ["Solar and battery systems", "Power supplies", "Energy logging"],
    alternatives: ["ina219", "acs712", "pzem-004t"],
    relatedSensors: ["ina219", "acs712", "pzem-004t"],
    tags: ["current", "power", "i2c", "shunt", "texas-instruments"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 45,
  }),

  sensor({
    name: "TCS34725 RGB Colour Sensor",
    slug: "tcs34725",
    model: "TCS34725",
    categorySlug: "light-optical",
    manufacturerSlug: "ams-osram",
    description:
      "Digital RGB + clear-light sensor with an IR-blocking filter, 16-bit per channel, and enough gain range to read both a dim room and a bright surface.",
    longDescription:
      "The TCS34725 reports red, green, blue and clear-channel counts, so you can compute colour temperature, detect a coloured object or classify a surface without a camera. The integrated IR filter matters: without it, incandescent light and sunlight skew every colour reading towards red.",
    measures: ["Red, green, blue intensity", "Clear (unfiltered) light", "Colour temperature (derived)"],
    workingPrinciple:
      "Four filtered photodiode arrays (R, G, B and clear) integrate light over a programmable time into 16-bit counters. The integrating ADC rejects 50/60 Hz flicker when the integration time spans a mains cycle, and the gain stage extends the usable range.",
    internalTechnology: "Four-channel filtered photodiode array with 16-bit integrating ADC and IR-blocking filter, I²C.",
    specs: {
      voltage: "2.7 V – 3.6 V (breakouts often include a 3.3 V regulator and level shifter)",
      current: "≈235 µA active",
      range: "Programmable gain ×1–×60, integration 2.4–614 ms",
      accuracy: "Colour accuracy after white-balance calibration",
      resolution: "16-bit per channel",
      responseTime: "Integration time 2.4–614 ms",
      operatingTemperature: "−30 °C to 70 °C",
      protocol: ["I²C (0x29)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Channels", value: "R, G, B, Clear (16-bit each)" },
      { label: "Integration time", value: "2.4–614 ms" },
      { label: "Gain", value: "×1, ×4, ×16, ×60" },
      { label: "Supply", value: "2.7–3.6 V" },
      { label: "I²C address", value: "0x29 (fixed)" },
      { label: "Package", value: "6-pin 2 × 2.4 mm" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "3.3 V (5 V on regulated breakouts)" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "INT", fn: "Interrupt", notes: "Threshold-based, optional" },
      { pin: "LED", fn: "Illuminator LED", notes: "Breakouts include a white LED" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Mount it behind a diffuser if you are measuring ambient colour; a direct view of the surface is better for object classification.`,
    connectionTutorial:
      "1. Power the module and confirm the device ID (0x44 in the ID register).\n2. Set gain and integration time.\n3. Read the clear channel first; if it saturates, drop the gain or shorten integration.\n4. Compute colour ratios from R/G/B and apply white balance against a known white reference.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_TCS34725.h>

Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!tcs.begin()) { Serial.println("TCS34725 not found"); while (1) delay(10); }
}

void loop() {
  uint16_t r, g, b, c;
  tcs.getRawData(&r, &g, &b, &c);
  Serial.printf("R %u G %u B %u C %u\\n", r, g, b, c);
  delay(1000);
}`,
      },
    ],
    advantages: ["Real colour channels, not just brightness", "IR filter removes a common error source", "Very wide dynamic range with gain and integration control"],
    limitations: ["3.3 V logic and supply", "Needs white balancing for meaningful colour", "Cheap breakouts vary in LED and diffuser quality"],
    calibration: "White-balance against a white reference under the same illumination; store the per-channel gains.",
    commonProblems: [
      { problem: "All channels at 65535", solution: "Saturated — lower the gain or shorten the integration time." },
      { problem: "Colour shifts indoors", solution: "No white balance, or the illuminator LED is not the same colour as ambient light." },
    ],
    useCases: {
      realWorld: ["Colour sorting on a conveyor"],
      industrial: ["Print and textile inspection"],
      homeAutomation: ["Ambient colour lighting"],
      iotProjects: ["Colour picker"],
    },
    applications: ["Colour detection", "Display calibration", "Sorting machines"],
    alternatives: ["veml7700", "bh1750"],
    relatedSensors: ["veml7700", "bh1750"],
    tags: ["colour", "rgb", "i2c", "optical", "ams"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 32,
  }),
];
