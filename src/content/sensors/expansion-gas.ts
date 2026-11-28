import { ARDUINO_I2C, sensor } from "./_helpers";

/**
 * Catalogue expansion, batch 2 — gas and air quality.
 *
 * Same provenance rules as batch 1: hand-transcribed datasheet values, no linked
 * datasheet yet, `verification: "estimated"`, no borrowed photos. Metal-oxide
 * sensors carry an explicit safety notice — none of these is a certified gas
 * alarm and a CO reading from an MQ-7 must never be used as a life-safety signal.
 */

const DATASHEET_NOTE = {
  label: "Manufacturer datasheet (values transcribed by hand)",
  note: "Transcribed from the vendor datasheet; the datasheet URL is not linked yet, so the record is marked estimated rather than verified.",
};

export const EXPANSION_GAS_SENSORS = [
  sensor({
    name: "SGP30 Indoor Air Quality Sensor",
    slug: "sgp30",
    model: "SGP30",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "sensirion",
    description:
      "Digital multi-pixel gas sensor that reports equivalent CO₂ and total VOC over I²C, with on-die humidity compensation and a baseline that improves over days of use.",
    longDescription:
      "The SGP30 is Sensirion's indoor-air-quality workhorse: four metal-oxide sensing elements on one die, a humidity-compensated output pair (eCO₂ in ppm, TVOC in ppb) and a baseline stored by the host. The numbers are indexes for trend detection, not measurements of a specific gas — Sensirion says so explicitly, and so does this entry.",
    measures: ["Equivalent CO₂ (eCO₂)", "Total VOC (TVOC)", "Raw ethanol and H₂ signals"],
    workingPrinciple:
      "Alternating heater pulses sweep four MOx sensing layers; the resistance pattern is classified on-chip into an eCO₂ estimate and a TVOC estimate, adjusted by the humidity and temperature the host supplies. The algorithm's baseline must be persisted and restored, otherwise accuracy degrades after every power cycle.",
    internalTechnology: "Four-element MOx sensor array with on-chip signal processing, I²C, dynamic baseline algorithm.",
    specs: {
      voltage: "1.62–1.98 V core, 3.3 V typical breakout",
      current: "≈48 mA average during measurement",
      range: "400–60 000 ppm eCO₂, 0–60 000 ppb TVOC",
      accuracy: "Not a calibrated measurement — relative trend indicator",
      resolution: "1 ppm eCO₂, 1 ppb TVOC",
      responseTime: "≈15 s initialisation, then 1 Hz updates",
      operatingTemperature: "−40 °C to 85 °C (board), 0–50 °C recommended",
      protocol: ["I²C (0x58)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "eCO₂ output range", value: "400–60 000 ppm" },
      { label: "TVOC output range", value: "0–60 000 ppb" },
      { label: "Initialisation", value: "15 s, 1 Hz sampling" },
      { label: "Supply", value: "1.8 V core; breakouts regulate 3.3 V in" },
      { label: "I²C address", value: "0x58 (fixed)" },
      { label: "Baseline", value: "Save/restore every hour for long-term stability" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "1.62–1.98 V at the die" },
      { pin: "VDDH", fn: "IO supply", notes: "1.8–3.6 V" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "GND", fn: "Ground", notes: "—" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Breakouts include a regulator and level shifting, so 3.3 V and 5 V boards both work. Feed real humidity and temperature into the compensation command — leaving it at the default 50 % RH skews readings in humid rooms.`,
    connectionTutorial:
      "1. Power the breakout and wait 15 s after begin().\n2. Call the humidity compensation command with measured T/RH every second.\n3. Read eCO₂ and TVOC at 1 Hz — not faster.\n4. Persist the baseline every hour and restore it after reboot.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_SGP30.h>

Adafruit_SGP30 sgp;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!sgp.begin()) { Serial.println("SGP30 not found"); while (1) delay(10); }
}

void loop() {
  if (sgp.IAQmeasure()) {
    Serial.printf("eCO2 %u ppm  TVOC %u ppb\\n", sgp.eCO2, sgp.TVOC);
  }
  delay(1000);
}`,
      },
    ],
    advantages: ["Two useful indicators (eCO₂, TVOC) from one part", "On-chip humidity compensation", "Established, well-documented library support"],
    limitations: [
      "Not a calibrated CO₂ measurement — a real NDIR sensor is needed for that",
      "Needs a persisted baseline to stay accurate over weeks",
      "MOx sensors are poisoned by silicones and react to cleaning solvents",
    ],
    calibration: "Run the provided baseline routine in clean outdoor-quality air for 12 hours, or let the dynamic baseline settle over ~5 days.",
    commonProblems: [
      { problem: "eCO₂ stuck at 400 ppm", solution: "The algorithm has not accumulated history yet; keep it powered for several days or restore a saved baseline." },
      { problem: "Permanent high TVOC", solution: "A solvent or silicone nearby has contaminated the sensing layer — replace the sensor." },
    ],
    useCases: {
      realWorld: ["Classroom air-quality dashboards"],
      industrial: ["Office ventilation control"],
      homeAutomation: ["Air purifier triggers"],
      iotProjects: ["Indoor AQI display"],
    },
    applications: ["Indoor air quality", "Ventilation demand control", "Air purifiers"],
    alternatives: ["sgp40", "ccs811", "scd41"],
    relatedSensors: ["sgp40", "ccs811", "scd41"],
    tags: ["voc", "co2", "i2c", "air-quality", "mox"],
    safetyNotice:
      "eCO₂ and TVOC are derived indexes, not measurements of a specific gas. Do not use this sensor for safety, alarm or ventilation-code compliance.",
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 58,
  }),

  sensor({
    name: "SGP40 VOC Sensor",
    slug: "sgp40",
    model: "SGP40",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "sensirion",
    description:
      "Single-chip VOC sensor with a raw signal and Sensirion's VOC Index output: a 0–500 scale where 100 means the air is as it has been recently.",
    longDescription:
      "The SGP40 replaced the SGP30 with a lower-power die that returns a raw resistance signal; the VOC Index algorithm runs on Sensirion's gas-index algorithm or in a host library. It has no eCO₂ output and no baseline to persist, which makes it simpler for battery devices.",
    measures: ["VOC Index (0–500)", "Raw VOC signal"],
    workingPrinciple:
      "A heated MOx layer changes resistance as reducing gases adsorb on it. The chip digitises that resistance, applies humidity compensation from the T/RH the host supplies, and outputs a raw tick. The VOC Index is computed by comparing the current raw value with a rolling distribution of recent values.",
    internalTechnology: "Single MOx sensing element with humidity-compensated signal conditioning, I²C.",
    specs: {
      voltage: "1.7–3.6 V",
      current: "≈2.6 mA measuring",
      range: "VOC Index 0–500 (raw 0–65 535 ticks)",
      accuracy: "Relative index, not an absolute concentration",
      resolution: "16-bit raw signal",
      responseTime: "1 s sampling, index smoothed over hours",
      operatingTemperature: "−10 °C to 50 °C recommended",
      protocol: ["I²C (0x59)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "VOC Index range", value: "0–500 (100 = baseline air)" },
      { label: "Supply voltage", value: "1.7–3.6 V" },
      { label: "Current", value: "≈2.6 mA during measurement" },
      { label: "I²C address", value: "0x59 (fixed)" },
      { label: "Humidity compensation", value: "Host supplies T and RH per measurement" },
      { label: "Package", value: "DFN-6 2.44 × 2.44 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "1.7–3.6 V" },
      { pin: "VDDH", fn: "IO supply", notes: "1.7–3.6 V" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "GND", fn: "Ground", notes: "—" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. 3.6 V maximum — never from 5 V without a regulator.`,
    connectionTutorial:
      "1. Power from 3V3 and wait 10 ms after reset.\n2. Send the measure-raw command with temperature and humidity in the fixed-point encoding.\n3. Feed the raw value into the VOC Index algorithm running on the host.\n4. Expect the index to sit near 100 until something actually changes the air.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <SensirionI2CSgp40.h>
#include <VOCGasIndexAlgorithm.h>

SensirionI2CSgp40 sgp;
VOCGasIndexAlgorithm vocAlgorithm;
uint16_t sraw;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  sgp.begin(Wire);
  sgp.measureRawSignal(25.0f, 50.0f, sraw);   // prime the heater
}

void loop() {
  sgp.measureRawSignal(25.0f, 50.0f, sraw);
  Serial.printf("raw %u  VOC index %d\\n", sraw, vocAlgorithm.process(sraw));
  delay(1000);
}`,
      },
    ],
    advantages: ["No baseline storage needed", "Low current for a MOx sensor", "Humidity compensated in hardware"],
    limitations: ["No eCO₂ channel", "Index is relative — two units side by side will not agree exactly", "Needs T/RH input to be meaningful"],
    calibration: "None in the classical sense: the index self-references. Give it 1–2 hours of stable air after installation.",
    commonProblems: [
      { problem: "Index pinned at 500", solution: "Something is outgassing right next to it (glue, solder flux, 3D-printed enclosure) — cure or ventilate the assembly." },
    ],
    useCases: {
      realWorld: ["Demand-controlled ventilation"],
      industrial: ["Solvent leak trending"],
      homeAutomation: ["Air purifier fan speed"],
      iotProjects: ["Battery air-quality tag"],
    },
    applications: ["Indoor air quality", "Appliance odour sensing", "HVAC"],
    alternatives: ["sgp30", "ccs811"],
    relatedSensors: ["sgp30", "ccs811"],
    tags: ["voc", "i2c", "air-quality", "mox", "low-power"],
    safetyNotice: "A relative trend indicator only. It cannot identify a gas or replace a certified detector.",
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 46,
  }),

  sensor({
    name: "MH-Z19B NDIR CO₂ Sensor",
    slug: "mh-z19b",
    model: "MH-Z19B",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "winsen",
    description:
      "True NDIR carbon-dioxide module: 0–5000 ppm with ±(50 ppm + 5 %) accuracy, read over UART or PWM, no calibration chemistry to wear out.",
    longDescription:
      "Unlike MOx sensors that guess at CO₂ from VOC patterns, the MH-Z19B measures the 4.26 µm IR absorption band directly with a lamp and detector. That makes it the budget choice for real CO₂ numbers — classrooms, offices, grow rooms — with the caveat that it needs a 24-hour fresh-air calibration occasionally and its UART protocol has several undocumented variants.",
    measures: ["CO₂ concentration (ppm)", "Temperature (rough, internal)"],
    workingPrinciple:
      "An IR lamp pulses through a sample chamber; a detector measures absorption at the CO₂ band, referenced against a second wavelength to compensate for lamp ageing and dust. The module converts that ratio to ppm and exposes it on a 9600 baud UART or as a PWM duty cycle.",
    internalTechnology: "NDIR optical bench with gold-coated chamber, IR source and dual-channel detector, onboard MCU with UART/PWM.",
    specs: {
      voltage: "4.5 V – 5.5 V",
      current: "<20 mA average, ~150 mA peak",
      range: "0–5000 ppm (0–2000 and 0–10 000 variants exist)",
      accuracy: "±(50 ppm + 5 % of reading)",
      resolution: "1 ppm",
      responseTime: "≤120 s (T90), 3 min warm-up",
      operatingTemperature: "0 °C to 50 °C",
      protocol: ["UART 9600 8N1", "PWM"],
      outputType: ["Digital serial", "PWM"],
    },
    specificationTable: [
      { label: "Measurement range", value: "0–5000 ppm" },
      { label: "Accuracy", value: "±(50 ppm + 5 %)" },
      { label: "Warm-up", value: "3 min (full accuracy after 24 h calibration cycle)" },
      { label: "UART", value: "9600 baud, 8N1, 3.3 V logic levels" },
      { label: "Supply", value: "5 V, ≥150 mA peak" },
      { label: "Lifetime", value: "≈5 years of the IR source" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "5 V — needs a solid supply" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "TX", fn: "UART out", notes: "3.3 V logic — safe into a 5 V MCU's RX pin" },
      { pin: "RX", fn: "UART in", notes: "3.3 V logic — use a divider if your MCU TX is 5 V" },
      { pin: "PWM/HD", fn: "PWM output or calibration trigger", notes: "Depends on firmware variant" },
    ],
    pinoutNotes:
      "Silkscreen order varies between batches: verify with a multimeter before connecting. The module's logic is 3.3 V even though it is powered from 5 V.",
    wiringNotes:
      "Power it from the 5 V rail, not from a 3.3 V regulator pin: peak current during the lamp pulse browns out small regulators and produces CRC errors. Connect module TX to MCU RX and module RX to MCU TX.",
    connectionTutorial:
      "1. Power from 5 V and wait 3 minutes before believing readings.\n2. Send the 0x86 read command (9 bytes, checksum on byte 8).\n3. Parse the response: high byte, low byte, then checksum.\n4. Expose the value in a graph; single readings are noisy.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <HardwareSerial.h>

HardwareSerial co2(2);   // UART2

void setup() {
  Serial.begin(115200);
  co2.begin(9600, SERIAL_8N1, 16, 17);   // RX=16, TX=17
  delay(3000);
}

void loop() {
  const byte cmd[9] = {0xFF,0x01,0x86,0x00,0x00,0x00,0x00,0x00,0x79};
  co2.write(cmd, 9);
  byte resp[9];
  if (co2.readBytes(resp, 9) == 9 && resp[0] == 0xFF) {
    int ppm = resp[2] * 256 + resp[3];
    Serial.printf("CO2 %d ppm\\n", ppm);
  }
  delay(5000);
}`,
      },
    ],
    advantages: ["Real NDIR measurement, not an estimate", "No consumable chemistry", "Long service life", "Cheap for NDIR technology"],
    limitations: [
      "3-minute warm-up and periodic fresh-air calibration",
      "Firmware variants differ in command set and calibration behaviour",
      "Not a safety device — no alarm certification",
    ],
    calibration: "Place outdoors in fresh air (~400 ppm) for 20 minutes every few months and issue the zero-calibration command. Disable automatic baseline correction in rooms that are never empty.",
    commonProblems: [
      { problem: "CRC errors / no response", solution: "Insufficient 5 V current or TX/RX swapped. Add a 100 µF capacitor near the module." },
      { problem: "Reads 5000 ppm constantly", solution: "Lamp or detector failure, or the chamber is blocked by dust — replace the module." },
    ],
    useCases: {
      realWorld: ["Classroom CO₂ monitors"],
      industrial: ["HVAC demand control", "Greenhouse CO₂ enrichment"],
      homeAutomation: ["Ventilation triggers"],
      agriculture: ["Mushroom and greenhouse CO₂"],
      iotProjects: ["CO₂ dashboard"],
    },
    applications: ["Indoor air quality", "HVAC", "Greenhouses", "HVAC compliance logging"],
    alternatives: ["scd41", "sgp30"],
    relatedSensors: ["scd41", "sgp30"],
    tags: ["co2", "ndir", "uart", "pwm", "air-quality"],
    safetyNotice: "An indoor-air indicator, not a life-safety CO₂ monitor. Do not use for occupancy safety systems.",
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 60,
  }),

  sensor({
    name: "SCD41 Photoacoustic CO₂ Sensor",
    slug: "scd41",
    model: "SCD41",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "sensirion",
    description:
      "Sensirion's miniature CO₂ sensor: 400–5000 ppm with ±(40 ppm + 5 %) accuracy, built-in humidity and temperature sensing, and a 5-second measurement interval over I²C.",
    longDescription:
      "The SCD4x family shrinks NDIR into a photoacoustic cell: a pulsed IR source heats the gas in a tiny chamber and a MEMS microphone hears the pressure wave. The result is a CO₂ sensor small enough to fit in a badge, with temperature and humidity compensation built in, at the cost of a higher unit price than the MH-Z19B.",
    measures: ["CO₂ (ppm)", "Temperature", "Relative humidity"],
    workingPrinciple:
      "An IR lamp pulses through the measurement chamber. CO₂ absorbs at 4.26 µm, heating the gas; the resulting pressure wave is picked up by a MEMS acoustic detector and turned into a concentration by the onboard algorithm. On-die T/RH sensors provide the compensation terms.",
    internalTechnology: "Photoacoustic NDIR cell with MEMS microphone, IR emitter, on-chip T/RH sensors, I²C.",
    specs: {
      voltage: "2.4 V – 5.5 V",
      current: "≈0.5 mA average at 5 s interval",
      range: "400–5000 ppm, −10 to 60 °C, 0–100 % RH",
      accuracy: "±(40 ppm + 5 % of reading) CO₂, ±0.8 °C, ±6 % RH",
      resolution: "1 ppm",
      responseTime: "One measurement per 5 s (configurable 5–30 s)",
      operatingTemperature: "−10 °C to 60 °C",
      protocol: ["I²C (0x62)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "CO₂ range", value: "400–5000 ppm" },
      { label: "CO₂ accuracy", value: "±(40 ppm + 5 %)" },
      { label: "Measurement interval", value: "5 s default, 5–30 s configurable" },
      { label: "Supply voltage", value: "2.4–5.5 V" },
      { label: "I²C address", value: "0x62" },
      { label: "Package", value: "DFN-12 3.5 × 3 × 1 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "2.4–5.5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Leave an air gap around the sensor port — potting compounds and conformal coating block the acoustic path.`,
    connectionTutorial:
      "1. Wake the sensor (it starts in idle), then send start-periodic-measurement.\n2. Wait 5 s, call read-measurement repeatedly at the same cadence.\n3. Optionally read ambient pressure for altitude compensation.\n4. Perform forced recalibration only in fresh outdoor air.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <SensirionI2CScd4x.h>

SensirionI2CScd4x scd4x;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  scd4x.begin(Wire);
  scd4x.stopPeriodicMeasurement();
  scd4x.startPeriodicMeasurement();
}

void loop() {
  delay(5000);
  uint16_t co2; float t, rh;
  if (scd4x.readMeasurement(co2, t, rh) == 0 && co2 != 0) {
    Serial.printf("CO2 %u ppm  %.2f C  %.1f %%RH\\n", co2, t, rh);
  }
}`,
      },
    ],
    advantages: ["Genuine CO₂ measurement plus T/RH in one package", "Low power for continuous operation", "Well-documented I²C protocol"],
    limitations: ["Costs several times more than an MH-Z19B", "Photoacoustic cell is sensitive to acoustic noise and vibration", "Needs fresh-air calibration for absolute accuracy"],
    calibration: "Forced recalibration in ~400 ppm air, or let automatic self-calibration run if the space is regularly unoccupied.",
    commonProblems: [
      { problem: "CO₂ stuck at 0", solution: "Reading before the measurement interval elapsed — read at exactly the configured interval." },
      { problem: "Offset after mechanical shock", solution: "The acoustic detector is microphonic; re-run forced calibration and isolate the mounting." },
    ],
    useCases: {
      realWorld: ["Workplace CO₂ monitors"],
      industrial: ["HVAC control"],
      homeAutomation: ["Ventilation automation"],
      agriculture: ["Greenhouse CO₂ enrichment control"],
      iotProjects: ["Portable CO₂ badge"],
    },
    applications: ["Indoor air quality", "HVAC", "Wearable air monitors"],
    alternatives: ["mh-z19b", "sgp30"],
    relatedSensors: ["mh-z19b", "sgp30"],
    tags: ["co2", "ndir", "i2c", "photoacoustic", "air-quality"],
    safetyNotice: "Indoor-air instrument, not a certified safety device.",
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 50,
  }),

  sensor({
    name: "GP2Y1010AU0F Optical Dust Sensor",
    slug: "gp2y1010au0f",
    model: "GP2Y1010AU0F",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "sharp",
    description:
      "Sharp's analog optical dust sensor: an IR LED and phototransistor pair that scatters light off airborne particles, giving a qualitative PM indication.",
    longDescription:
      "The GP2Y1010AU0F is the classic cheap dust sensor. It is not a laser particle counter: it produces an analog voltage that rises with airborne particulate, and it cannot separate PM1.0 from PM2.5 or PM10. It is useful for relative trends and useless for regulatory numbers — hence the honest labelling here.",
    measures: ["Relative airborne particulate (qualitative)", "Smoke and dust presence"],
    workingPrinciple:
      "An IR LED is pulsed for 320 µs; light scattered by particles in the optical path reaches a phototransistor. The pulses are synchronised so ambient light is rejected. Output voltage rises with particle density, but the relationship depends on particle size, colour and airflow.",
    internalTechnology: "IR LED, phototransistor with amplifier, moulded dark optical chamber, 6-pin connector.",
    specs: {
      voltage: "5 V ± 10 %",
      current: "≈11 mA (peak during LED pulse), 20 mA max",
      range: "≈0–0.5 mg/m³ typical detection",
      accuracy: "Qualitative — no calibrated PM value",
      resolution: "Not specified",
      responseTime: "≈10 ms per LED pulse cycle",
      operatingTemperature: "−10 °C to 65 °C",
      protocol: [],
      outputType: ["Analog voltage"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "5 V ±10 %" },
      { label: "Output", value: "Analog, ≈0.5 V per 0.1 mg/m³ (typical)" },
      { label: "LED pulse", value: "320 µs, sample 280 µs after pulse start" },
      { label: "Sensitivity", value: "Detects particles ≥0.8 µm" },
      { label: "Current", value: "11 mA typical" },
      { label: "Package", value: "6-pin 46 × 30 × 17.6 mm module" },
    ],
    pinConfiguration: [
      { pin: "1 LED-GND", fn: "LED ground", notes: "Through a 150 Ω resistor to GND" },
      { pin: "2 LED", fn: "LED anode", notes: "Drive through 150 Ω" },
      { pin: "3 LED-VCC", fn: "LED supply", notes: "5 V via 150 Ω" },
      { pin: "4 S-GND", fn: "Sensor ground", notes: "—" },
      { pin: "5 VO", fn: "Analog output", notes: "To ADC, 0.1 µF + 220 Ω filter typical" },
      { pin: "6 VCC", fn: "Sensor supply", notes: "5 V" },
    ],
    pinoutNotes: "Pin 1 is marked on the connector shroud. The LED must be driven through a resistor — direct 5 V kills it.",
    wiringNotes:
      "Sample exactly 280 µs after the LED pulse starts; sampling at other times reads ambient light and gives nonsense. Use a hardware timer or a tight loop with a hardware delay.",
    connectionTutorial:
      "1. Wire the LED through 150 Ω and the output to A0 with an RC filter.\n2. Pulse the LED for 320 µs and sample the ADC 280 µs in.\n3. Average ~30 samples.\n4. Calibrate the zero point in filtered air and treat the result as a trend, not a µg/m³ figure.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `const int ledPin = 7, voPin = A0;

void setup() { Serial.begin(9600); pinMode(ledPin, OUTPUT); }

void loop() {
  digitalWrite(ledPin, LOW);      // LED on (active low through resistor)
  delayMicroseconds(280);
  int raw = analogRead(voPin);
  delayMicroseconds(40);
  digitalWrite(ledPin, HIGH);     // LED off
  delayMicroseconds(9680);
  float volts = raw * 5.0 / 1024.0;
  Serial.print(volts, 3); Serial.println(" V");
}`,
      },
    ],
    advantages: ["Very cheap", "Works with a single ADC pin", "Good enough for 'is there dust right now'"],
    limitations: [
      "No particle-size discrimination and no calibrated mass concentration",
      "Sensitive to airflow, humidity and lamp ageing",
      "Fan and duct work needed for anything quantitative",
    ],
    calibration: "Record the clean-air baseline at installation and subtract it. Do not present the result as a mass concentration.",
    commonProblems: [
      { problem: "Output stuck at 4.5 V", solution: "Sampling outside the LED pulse window, or the LED is not being driven." },
      { problem: "Reads high indoors permanently", solution: "Humidity fogging in the optical chamber — add a heater or restrict to lower-humidity environments." },
    ],
    useCases: {
      realWorld: ["DIY air-quality toys"],
      industrial: ["Filter replacement hints"],
      homeAutomation: ["Dust presence alert"],
      iotProjects: ["Trend logging with a PM counter for comparison"],
    },
    applications: ["Hobby air quality", "Smoke presence sensing"],
    alternatives: ["pms5003"],
    relatedSensors: ["pms5003"],
    tags: ["dust", "pm2.5", "analog", "optical"],
    safetyNotice: "Qualitative dust indicator. It cannot report PM2.5/PM10 values and must not be used for air-quality compliance.",
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 34,
  }),
];
