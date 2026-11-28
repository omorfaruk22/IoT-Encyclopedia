import { ARDUINO_I2C, sensor } from "./_helpers";

/**
 * Catalogue expansion, batch 1 — environmental sensing.
 *
 * Provenance rule for every record in this file: the numbers were transcribed
 * from the manufacturer datasheet by hand, and no datasheet URL is linked yet.
 * That is why `verification` is "estimated" and every record carries a source
 * note saying exactly that — a linked, machine-fetched datasheet upgrade is what
 * flips it to "verified". No product photo is attached; the UI shows its
 * clearly labelled placeholder instead of borrowing a photo of another part.
 */

const DATASHEET_NOTE = {
  label: "Manufacturer datasheet (values transcribed by hand)",
  note: "Transcribed from the vendor datasheet; the datasheet URL is not linked yet, so the record is marked estimated rather than verified.",
};

export const EXPANSION_ENV_SENSORS = [
  sensor({
    name: "SHT40 Temperature & Humidity Sensor",
    slug: "sht40",
    model: "SHT40",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "sensirion",
    description:
      "Sensirion's fourth-generation digital humidity sensor: ±1.8 % RH and ±0.2 °C over I²C, in a 1.5 × 1.5 mm package that most breakouts expose on a 4-pin header.",
    longDescription:
      "The SHT4x family replaced the SHT3x with a smaller die, lower power and a fixed I²C address scheme selected by a resistor. It is the current default choice for battery-powered weather nodes: one measurement per minute costs almost nothing, and the accuracy is good enough to derive a usable dew point without extra calibration.",
    measures: ["Temperature", "Relative humidity", "Dew point (derived)", "Absolute humidity (derived)"],
    workingPrinciple:
      "A capacitive polymer humidity element and a band-gap temperature sensor are read by an on-chip ADC. The chip runs a heater-assisted self-test on request, applies factory calibration coefficients from OTP memory, and returns 16-bit words with a CRC byte over I²C. Measurement commands differ by precision: high, medium and low repeatability trade conversion time against noise.",
    internalTechnology: "CMOSens monolithic die with capacitive humidity layer and band-gap temperature element; I²C, 4-pin DFN.",
    specs: {
      voltage: "1.08 V – 3.6 V",
      current: "0.4 µA average at one measurement per second, 0.15 µA idle",
      range: "−40 to 125 °C, 0–100 % RH",
      accuracy: "±0.2 °C, ±1.8 % RH (typ., 25 °C)",
      resolution: "0.01 °C / 0.01 % RH (16-bit)",
      responseTime: "≈4 s (humidity, τ63 %)",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C (0x44 or 0x45)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "1.08–3.6 V" },
      { label: "Humidity accuracy", value: "±1.8 % RH (typ.)" },
      { label: "Temperature accuracy", value: "±0.2 °C (typ.)" },
      { label: "Measurement duration", value: "1.6 ms (low) – 8.3 ms (high repeatability)" },
      { label: "I²C address", value: "0x44 (default) or 0x45" },
      { label: "Package", value: "DFN-4 1.5 × 1.5 × 0.5 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "1.08–3.6 V, decouple 100 nF" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up to VDD" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up to VDD" },
      { pin: "VSS", fn: "Ground", notes: "—" },
    ],
    pinoutNotes: "Breakouts label the pins VIN/VDD, GND, SDA, SCL. The bare DFN needs reflow — do not hand-solder it.",
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. The part is a 3.6 V maximum device: never power it from 5 V. On a 5 V board put a logic-level shifter between the sensor and the MCU, or power both from 3.3 V.`,
    compatibleBoards: ["Arduino UNO (3.3 V or level-shifted)", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi", "Raspberry Pi Pico"],
    connectionTutorial:
      "1. Power the breakout from 3V3 and connect SDA/SCL.\n2. Run an I²C scan; the device answers at 0x44.\n3. Issue the measure-high-repeatability command and read 6 bytes (temperature, humidity, CRC).\n4. Compare the first readings with a known reference thermometer before trusting the humidity offset.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_SHT4x.h>

Adafruit_SHT4x sht4 = Adafruit_SHT4x();

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!sht4.begin()) { Serial.println("SHT40 not found"); while (1) delay(10); }
  sht4.setPrecision(SHT4X_HIGH_PRECISION);
}

void loop() {
  sensors_event_t humidity, temp;
  sht4.getEvent(&humidity, &temp);
  Serial.printf("T=%.2f C  RH=%.1f %%\\n", temp.temperature, humidity.relative_humidity);
  delay(2000);
}`,
      },
    ],
    advantages: [
      "Good accuracy for the price, with factory calibration",
      "Very low average current — runs for years on a coin cell at low duty cycle",
      "Wide 1.08–3.6 V supply range suits both 1.8 V and 3.3 V logic",
      "Includes a heater for condensation recovery and a self-test",
    ],
    limitations: [
      "3.6 V maximum supply — not 5 V tolerant",
      "Not a sealed probe: liquid water and long-term condensation damage it",
      "Humidity accuracy away from 25 °C is specified more loosely",
    ],
    calibration: "No user calibration is needed. Optionally apply the datasheet's temperature-offset correction if the sensor sits next to a warm regulator.",
    commonProblems: [
      { problem: "Reads 0 % RH or all 0xFF", solution: "CRC failure or wrong address — check pull-ups and that you read the CRC byte correctly." },
      { problem: "Humidity stuck near 100 %", solution: "Condensation on the die; run the heater briefly and let it dry." },
    ],
    useCases: {
      realWorld: ["Indoor air monitoring", "Cold-chain loggers"],
      industrial: ["HVAC duct sensing", "Greenhouse climate control"],
      homeAutomation: ["Home Assistant temperature nodes"],
      agriculture: ["Greenhouse humidity tracking"],
      iotProjects: ["Battery-powered weather station"],
    },
    applications: ["Weather stations", "HVAC and building automation", "Battery sensor nodes", "Greenhouses"],
    alternatives: ["sht31", "aht20", "bme280"],
    relatedSensors: ["sht31", "aht20", "bme280"],
    tags: ["i2c", "humidity", "temperature", "low-power", "sensirion"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    featured: false,
    popularity: 62,
  }),

  sensor({
    name: "AHT20 Temperature & Humidity Sensor",
    slug: "aht20",
    model: "AHT20",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "aosong",
    description:
      "Low-cost I²C temperature and humidity sensor with a calibrated digital output: ±0.3 °C and ±2 % RH, and a 2.2–5.5 V supply that works directly on 5 V boards.",
    longDescription:
      "The AHT20 is the successor to the AHT10 and the usual upgrade path from a DHT11/DHT22. It talks real I²C instead of a proprietary one-wire protocol, tolerates 5 V, and is sold on a small breakout for a fraction of an SHT40. Accuracy is honest at ±2 % RH but drifts more than a Sensirion part over years of continuous use.",
    measures: ["Temperature", "Relative humidity"],
    workingPrinciple:
      "A MEMS capacitive humidity element and an integrated temperature sensor feed a 20-bit ADC. After power-up the chip needs a calibration/initialisation command; measurements are then requested with a trigger command and read back as 20-bit temperature and humidity words with a CRC.",
    internalTechnology: "MEMS humidity capacitor plus on-die temperature sensor, 20-bit ADC, I²C interface.",
    specs: {
      voltage: "2.2 V – 5.5 V",
      current: "≈23 µA measuring, <250 nA sleep",
      range: "−40 to 85 °C, 0–100 % RH",
      accuracy: "±0.3 °C, ±2 % RH (typ.)",
      resolution: "0.01 °C / 0.024 % RH (20-bit)",
      responseTime: "≈8 s (humidity, τ63 %)",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x38)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "2.2–5.5 V" },
      { label: "I²C address", value: "0x38 (fixed)" },
      { label: "Humidity accuracy", value: "±2 % RH" },
      { label: "Temperature accuracy", value: "±0.3 °C" },
      { label: "Measurement time", value: "≈80 ms per conversion" },
      { label: "Package", value: "DFN-6 3 × 3 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "2.2–5.5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "4.7 kΩ pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "4.7 kΩ pull-up" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Because the part accepts 5 V, an UNO can drive it directly; on ESP32 power it from 3V3.`,
    connectionTutorial:
      "1. Connect VDD, GND, SDA, SCL.\n2. Wait 40 ms after power-up, then send the 0xBE initialise command.\n3. Trigger a measurement (0xAC) and read 6 bytes after ~80 ms.\n4. Validate the CRC before using the values.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_AHTX0.h>

Adafruit_AHTX0 aht;

void setup() {
  Serial.begin(9600);
  if (!aht.begin()) { Serial.println("AHT20 not found"); while (1) delay(10); }
}

void loop() {
  sensors_event_t humidity, temp;
  aht.getEvent(&humidity, &temp);
  Serial.print("T="); Serial.print(temp.temperature);
  Serial.print(" C  RH="); Serial.println(humidity.relative_humidity);
  delay(2000);
}`,
      },
    ],
    advantages: ["5 V tolerant supply, so it drops into UNO projects", "Real I²C with a fixed address", "Very cheap for its accuracy class"],
    limitations: ["Long-term drift is worse than SHT4x", "Fixed address 0x38 makes multi-sensor buses awkward", "Needs a proper power-on delay before the first command"],
    calibration: "Factory calibrated; no field calibration required. Replace rather than recalibrate if humidity reads drift by more than ~3 % over a year.",
    commonProblems: [
      { problem: "NACK on every transaction", solution: "The chip was polled before its 40 ms power-up delay — add a delay and retry the init command." },
      { problem: "Humidity reads 100 %", solution: "Condensation or a stale calibration register; power-cycle and re-run init." },
    ],
    useCases: {
      realWorld: ["Cheap indoor monitors"],
      industrial: ["Non-critical room monitoring"],
      homeAutomation: ["DIY thermostats"],
      agriculture: ["Small greenhouse nodes"],
      iotProjects: ["ESP32 sensor nodes"],
    },
    applications: ["DIY weather stations", "Room monitoring", "Teaching projects"],
    alternatives: ["sht40", "sht31", "dht22"],
    relatedSensors: ["sht40", "sht31", "dht22"],
    tags: ["i2c", "humidity", "temperature", "budget"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 55,
  }),

  sensor({
    name: "MCP9808 Precision Temperature Sensor",
    slug: "mcp9808",
    model: "MCP9808",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "microchip",
    description:
      "I²C temperature sensor with ±0.25 °C typical accuracy, 0.0625 °C resolution, configurable alert outputs and up to eight devices on one bus.",
    longDescription:
      "The MCP9808 is the part to reach for when a project needs a trustworthy air-temperature number rather than a rough one. It has three address pins, programmable alert limits with hysteresis, and a shutdown mode that drops current to a few microamps. It is often used as the reference sensor in calibration comparisons.",
    measures: ["Temperature"],
    workingPrinciple:
      "An on-die bipolar sensing element is digitised by a sigma-delta converter and linearised in hardware. The result is exposed as a 13-bit two's-complement temperature register in 0.0625 °C steps. Comparator and interrupt outputs trip against programmable upper/lower/critical limits with hysteresis.",
    internalTechnology: "Bipolar temperature sensor, sigma-delta ADC, I²C with three address pins and alert logic.",
    specs: {
      voltage: "2.7 V – 5.5 V",
      current: "200 µA active, 0.1 µA shutdown",
      range: "−40 to 125 °C",
      accuracy: "±0.25 °C (−40…125 °C, typ.); ±0.5 °C max",
      resolution: "0.0625 °C",
      responseTime: "Not specified (conversion is continuous)",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C (0x18–0x1F)"],
      outputType: ["Digital", "Comparator output", "Interrupt output"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "2.7–5.5 V" },
      { label: "Accuracy", value: "±0.25 °C typ., ±0.5 °C max" },
      { label: "Resolution", value: "0.0625 °C (13-bit)" },
      { label: "I²C address", value: "0x18 with A0–A2 grounded, up to 0x1F" },
      { label: "Active current", value: "200 µA" },
      { label: "Package", value: "MSOP-8 / DFN-8" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "2.7–5.5 V" },
      { pin: "VSS", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up required" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up required" },
      { pin: "A0–A2", fn: "Address pins", notes: "Tie high/low for 0x18–0x1F" },
      { pin: "ALERT", fn: "Alert output", notes: "Open-drain, needs pull-up" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. The alert pin is open-drain, so it needs a pull-up and can share a single interrupt line between several sensors.`,
    connectionTutorial:
      "1. Wire VDD, GND, SDA, SCL and tie A0–A2 to GND for address 0x18.\n2. Read the ambient temperature register (0x05), mask the flag bits and apply the 0.0625 °C scale.\n3. Optionally set the upper/lower/ critical limit registers and enable the alert output.",
    codeExamples: [
      {
        board: "Raspberry Pi (Python)",
        language: "python",
        code: `import smbus2, time

bus = smbus2.SMBus(1)
ADDR = 0x18

while True:
    raw = bus.read_word_data(ADDR, 0x05)
    # register is big-endian, 13-bit two's complement in 0.0625 C steps
    raw = ((raw & 0xFF) << 8) | (raw >> 8)
    temp = (raw & 0x0FFF) / 16.0
    if temp > 2047.75:
        temp -= 4096
    print(f"{temp:.4f} C")
    time.sleep(1)`,
      },
    ],
    advantages: ["Tight accuracy with an honest maximum error bound", "Three address pins for multi-sensor boards", "Hardware alert limits work while the MCU sleeps"],
    limitations: ["Only measures air temperature at the die — self-heating matters in still air", "MSOP packages need an adapter for breadboards"],
    calibration: "Factory trimmed. For best results place it away from regulators and add a 5-minute settling time after power-up.",
    commonProblems: [
      { problem: "Readings a couple of degrees high", solution: "Self-heating from a nearby regulator or bright sun; ventilate or move the sensor." },
      { problem: "Sign bit mishandled below 0 °C", solution: "Apply the 13-bit two's-complement conversion, not a straight unsigned divide." },
    ],
    useCases: {
      realWorld: ["Calibration reference", "Server-room monitoring"],
      industrial: ["Panel temperature monitoring"],
      homeAutomation: ["Precise thermostat input"],
      iotProjects: ["Sensor accuracy comparisons"],
    },
    applications: ["Laboratory logging", "Thermal monitoring", "Reference thermometer for calibrating cheaper sensors"],
    alternatives: ["sht40", "hdc1080", "lm35"],
    relatedSensors: ["sht40", "hdc1080", "lm35"],
    tags: ["i2c", "temperature", "precision", "alert"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 40,
  }),

  sensor({
    name: "HDC1080 Temperature & Humidity Sensor",
    slug: "hdc1080",
    model: "HDC1080",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "texas-instruments",
    description:
      "Texas Instruments humidity and temperature sensor with ±2 % RH, ±0.2 °C, 14-bit resolution and a 100 µA measurement current over I²C.",
    longDescription:
      "The HDC1080 is a low-power, well-documented alternative to Sensirion parts, popular because it is inexpensive and its register map is simple. It includes a heater element for driving off condensation and can be configured to measure temperature and humidity in one triggered conversion.",
    measures: ["Temperature", "Relative humidity"],
    workingPrinciple:
      "Capacitive humidity and resistive temperature elements are converted by a 14-bit ADC. A trigger register starts the conversion; the results are read from two 16-bit registers. The on-chip heater is switched on through the configuration register to dry the sensor after condensation.",
    internalTechnology: "Capacitive humidity element plus integrated temperature sensor, 14-bit ADC, I²C.",
    specs: {
      voltage: "2.7 V – 5.5 V",
      current: "100 µA measuring, 0.1 µA sleep",
      range: "−40 to 125 °C, 0–100 % RH",
      accuracy: "±0.2 °C, ±2 % RH (typ.)",
      resolution: "14-bit (0.01 °C, 0.006 % RH)",
      responseTime: "≈15 s (humidity, τ63 %)",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C (0x40–0x43)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "2.7–5.5 V" },
      { label: "Humidity accuracy", value: "±2 % RH (14-bit)" },
      { label: "Temperature accuracy", value: "±0.2 °C" },
      { label: "I²C address", value: "0x40 (default), 0x41–0x43 via address resistor" },
      { label: "Heater", value: "On-chip, controlled by the config register" },
      { label: "Package", value: "WSON-6 3 × 3 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "2.7–5.5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}.`,
    connectionTutorial:
      "1. Read the manufacturer ID registers to confirm the part (0x5449 / 0x1050).\n2. Configure 14-bit mode and trigger a temperature+humidity conversion.\n3. Wait ~7 ms, then read the two result registers.\n4. Convert: T = raw / 65536 × 165 − 40, RH = raw / 65536 × 100.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <ClosedCube_HDC1080.h>

ClosedCube_HDC1080 hdc;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  hdc.begin(0x40);
}

void loop() {
  Serial.printf("T=%.2f C  RH=%.1f %%\\n", hdc.readTemperature(), hdc.readHumidity());
  delay(2000);
}`,
      },
    ],
    advantages: ["Cheap and easy to source", "14-bit resolution", "On-chip heater", "Wide supply range"],
    limitations: ["Slower humidity response than SHT4x", "Fewer address options on most breakouts"],
    calibration: "Factory calibrated; use the heater after condensation instead of trying to recalibrate.",
    commonProblems: [
      { problem: "Stuck humidity value", solution: "The conversion was read before it finished — wait 6.35 ms (14-bit) after the trigger." },
    ],
    useCases: {
      realWorld: ["Building monitoring"],
      industrial: ["Cabinet humidity alarms"],
      homeAutomation: ["Thermostat input"],
      agriculture: ["Mushroom and greenhouse rooms"],
      iotProjects: ["Low-power logger"],
    },
    applications: ["HVAC", "Printers and appliances", "Environmental logging"],
    alternatives: ["sht40", "aht20", "sht31"],
    relatedSensors: ["sht40", "aht20"],
    tags: ["i2c", "humidity", "temperature", "texas-instruments"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 38,
  }),

  sensor({
    name: "TMP36 Analog Temperature Sensor",
    slug: "tmp36",
    model: "TMP36",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "analog-devices",
    description:
      "Three-pin analog temperature sensor: 10 mV per °C with a 750 mV offset at 25 °C, usable from 2.7 V to 5.5 V with no library at all.",
    longDescription:
      "The TMP36 is the modern replacement for the LM35 in 3.3 V designs: its output is referenced to 0.5 V, so negative temperatures are readable from a single supply. It costs almost nothing, needs only an ADC pin, and its main weakness is accuracy — about ±1 °C typical with a part-to-part offset that you calibrate out yourself if it matters.",
    measures: ["Temperature"],
    workingPrinciple:
      "A band-gap reference produces a voltage proportional to absolute temperature; internal scaling gives 10 mV/°C with a 0.5 V offset, so the transfer function is VOUT = 0.5 V + 10 mV/°C × T. The MCU reads it with its ADC and inverts that equation.",
    internalTechnology: "Band-gap temperature sensor with trimmed output amplifier in a 3-pin TO-92/SOT-23 package.",
    specs: {
      voltage: "2.7 V – 5.5 V",
      current: "<50 µA",
      range: "−40 to 125 °C",
      accuracy: "±1 °C (typ.), ±2 °C max",
      resolution: "Limited by the MCU ADC (≈0.25 °C with a 12-bit ADC at 3.3 V)",
      responseTime: "Thermal, not electrical — seconds in still air",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: [],
      outputType: ["Analog voltage"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "2.7–5.5 V" },
      { label: "Scale factor", value: "10 mV/°C" },
      { label: "Offset", value: "0.5 V at 0 °C (750 mV at 25 °C)" },
      { label: "Accuracy", value: "±1 °C typ., ±2 °C max" },
      { label: "Supply current", value: "<50 µA" },
      { label: "Package", value: "TO-92 / SOT-23-3" },
    ],
    pinConfiguration: [
      { pin: "V+ (pin 1)", fn: "Power", notes: "2.7–5.5 V" },
      { pin: "VOUT (pin 2)", fn: "Analog output", notes: "To an ADC input" },
      { pin: "GND (pin 3)", fn: "Ground", notes: "—" },
    ],
    pinoutNotes: "The TO-92 pin order is power–output–ground when viewed flat-side up. Reversing power and ground destroys the part instantly.",
    wiringNotes: "Feed VOUT into an ADC pin (A0 on an UNO, GPIO34 on an ESP32 — the ESP32 ADC is noisy, average several samples). Add a 0.1 µF capacitor from VOUT to GND if the reading jitters.",
    connectionTutorial:
      "1. Wire V+ to 3V3/5V, GND to GND, VOUT to an ADC input.\n2. Read the raw ADC value and convert to volts.\n3. Temperature = (volts − 0.5) × 100 °C.\n4. Compare with a known thermometer and store an offset if the error matters.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `const int pin = A0;

void setup() { Serial.begin(9600); }

void loop() {
  int raw = analogRead(pin);
  float volts = raw * 5.0 / 1024.0;
  float celsius = (volts - 0.5) * 100.0;
  Serial.print(celsius, 2); Serial.println(" C");
  delay(1000);
}`,
      },
    ],
    advantages: ["No library, no bus — one ADC pin", "Works on 3.3 V and 5 V", "Reads below 0 °C without a negative supply"],
    limitations: ["±2 °C worst-case error without calibration", "Analog output is sensitive to ADC noise and cable length", "Thermally slow in still air"],
    calibration: "One-point offset calibration against a reference thermometer removes most of the part-to-part error; two-point calibration also corrects slope.",
    commonProblems: [
      { problem: "Reads 100 °C+ constantly", solution: "Power pins reversed, or the ADC is sampling a floating pin — check the pin order." },
      { problem: "Jittery readings on ESP32", solution: "Average 16 samples and avoid Wi-Fi transmit bursts during sampling." },
    ],
    useCases: {
      realWorld: ["Simple thermometers"],
      industrial: ["Over-temperature cutouts"],
      homeAutomation: ["DIY thermostat"],
      agriculture: ["Soil-air temperature logging"],
      iotProjects: ["First analog sensor project"],
    },
    applications: ["Teaching", "Basic thermal monitoring", "Battery and enclosure temperature"],
    alternatives: ["lm35", "ds18b20", "mcp9808"],
    relatedSensors: ["lm35", "ds18b20"],
    tags: ["analog", "temperature", "to-92", "budget"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 44,
  }),

  sensor({
    name: "BMP388 Barometric Pressure Sensor",
    slug: "bmp388",
    model: "BMP388",
    categorySlug: "pressure-flow-level",
    manufacturerSlug: "bosch-sensortec",
    description:
      "Bosch's 24-bit barometric pressure sensor: 300–1250 hPa, ±0.5 hPa absolute accuracy and enough relative resolution for altitude changes of a few tens of centimetres.",
    longDescription:
      "The BMP388 is the pressure-focused member of Bosch's BMP3 family — no humidity channel, but a fast conversion, low noise and 24-bit output. It is the usual choice for drones and altimeters where relative height matters more than absolute accuracy.",
    measures: ["Barometric pressure", "Temperature", "Altitude (derived)"],
    workingPrinciple:
      "A piezoresistive MEMS membrane deflects under pressure; the deflection is digitised by a 24-bit sigma-delta ADC and compensated with factory calibration coefficients read from NVM. The chip supports I²C and SPI, a FIFO for burst reads, and an on-chip IIR filter to trade noise against response time.",
    internalTechnology: "MEMS piezoresistive pressure die with temperature sensor, 24-bit ADC, FIFO, I²C/SPI.",
    specs: {
      voltage: "1.65 V – 3.6 V",
      current: "≈700 µA at high oversampling",
      range: "300–1250 hPa, −40 to 85 °C",
      accuracy: "±0.5 hPa absolute, ±0.08 hPa relative",
      resolution: "24-bit, sub-pascal relative resolution",
      responseTime: "Configurable via oversampling and IIR filter",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x76/0x77)", "SPI"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Pressure range", value: "300–1250 hPa" },
      { label: "Absolute accuracy", value: "±0.5 hPa" },
      { label: "Relative accuracy", value: "±0.08 hPa" },
      { label: "Supply voltage", value: "1.65–3.6 V" },
      { label: "Interface", value: "I²C (0x76/0x77) or SPI" },
      { label: "Package", value: "LGA-10 2 × 2 mm" },
    ],
    pinConfiguration: [
      { pin: "VDDIO", fn: "IO supply", notes: "1.65–3.6 V" },
      { pin: "VDD", fn: "Power", notes: "1.65–3.6 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SCK", fn: "I²C clock / SPI clock", notes: "Pull-up for I²C" },
      { pin: "SDI", fn: "I²C data / SPI MOSI", notes: "Pull-up for I²C" },
      { pin: "SDO", fn: "Address select / SPI MISO", notes: "GND = 0x76, VDDIO = 0x77" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. The part is 3.6 V maximum; use 3.3 V logic.`,
    connectionTutorial:
      "1. Read the chip ID (0x50) to confirm the part.\n2. Upload calibration coefficients from NVM, then enable pressure and temperature.\n3. Read the 24-bit raw values and apply the reference compensation formulas (or use a library).\n4. Convert pressure to altitude only after you understand the local sea-level reference.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_BMP3XX.h>

Adafruit_BMP3XX bmp;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!bmp.begin_I2C(0x77)) { Serial.println("BMP388 not found"); while (1) delay(10); }
  bmp.setPressureOversampling(BMP3_OVERSAMPLING_8X);
  bmp.setIIRFilterCoeff(BMP3_IIR_FILTER_COEFF_3);
}

void loop() {
  if (bmp.performReading()) {
    Serial.printf("%.2f hPa  %.2f C\\n", bmp.pressure / 100.0, bmp.temperature);
  }
  delay(1000);
}`,
      },
    ],
    advantages: ["Excellent relative resolution for altitude", "Fast conversion and FIFO support", "Small package"],
    limitations: ["3.6 V maximum supply", "Absolute accuracy is only ±0.5 hPa — not a reference barometer", "Weather changes shift sea-level pressure, so altitude drifts"],
    calibration: "Factory calibrated. For altitude work, re-baseline the sea-level pressure at take-off instead of trusting a fixed value.",
    commonProblems: [
      { problem: "Wrong readings after a mobile phone is nearby", solution: "The membrane responds to acoustic/vibration noise; add the IIR filter and mechanically isolate the board." },
    ],
    useCases: {
      realWorld: ["Drone altitude hold"],
      industrial: ["Weather stations", "Clean-room pressure monitoring"],
      homeAutomation: ["Indoor trend logging"],
      iotProjects: ["Altitude-aware trackers"],
    },
    applications: ["Altimeters", "Weather stations", "Indoor navigation aids"],
    alternatives: ["bmp280", "bme280", "mpx5010"],
    relatedSensors: ["bmp280", "bme280", "mpx5010"],
    tags: ["pressure", "i2c", "spi", "altitude", "bosch"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 42,
  }),

  sensor({
    name: "VEML7700 Ambient Light Sensor",
    slug: "veml7700",
    model: "VEML7700",
    categorySlug: "light-optical",
    manufacturerSlug: "vishay",
    description:
      "16-bit I²C ambient light sensor that reports lux directly, with a range from near-darkness to 120 klx of direct sunlight.",
    longDescription:
      "Unlike a bare photoresistor, the VEML7700 has a calibrated, filtered photodiode and outputs a digital lux value that already accounts for its own responsivity. It handles twilight-to-sunlight in one part, which is why it shows up in outdoor displays and automatic-brightness designs.",
    measures: ["Illuminance (lux)"],
    workingPrinciple:
      "A photodiode with an IR-blocking filter drives a 16-bit ADC. The chip averages over a programmable integration time and gain, then applies a conversion factor that turns counts into lux. The host can also read raw counts to do its own conversion.",
    internalTechnology: "Filtered photodiode, 16-bit ADC, I²C interface with interrupt threshold registers.",
    specs: {
      voltage: "2.5 V – 3.6 V",
      current: "≈10 µA typical, 0.5 µA shutdown",
      range: "0–120 klx (gain and integration dependant)",
      accuracy: "±10 % (calibrated responsivity)",
      resolution: "0.0036 lx/count at maximum sensitivity",
      responseTime: "Integration time 25–800 ms",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x10)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "2.5–3.6 V" },
      { label: "I²C address", value: "0x10 (fixed)" },
      { label: "Illuminance range", value: "0–120 000 lx" },
      { label: "Resolution", value: "0.0036 lx/count (gain ×2, 800 ms)" },
      { label: "Accuracy", value: "±10 %" },
      { label: "Package", value: "6-pin 2.05 × 2.05 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "2.5–3.6 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "INT", fn: "Interrupt", notes: "Open-drain, threshold driven" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Put the sensor behind the same window or diffuser as the final product, otherwise the lux reading will not match what the display sees.`,
    connectionTutorial:
      "1. Power from 3V3 and connect SDA/SCL.\n2. Set gain and integration time, then enable the sensor.\n3. Read the ALS register and multiply by the datasheet factor for your settings.\n4. For HDR behaviour, run low gain at noon and high gain at dusk.",
    codeExamples: [
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>
#include <Adafruit_VEML7700.h>

Adafruit_VEML7700 veml = Adafruit_VEML7700();

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!veml.begin()) { Serial.println("VEML7700 not found"); while (1) delay(10); }
  veml.setGain(VEML7700_GAIN_1);
  veml.setIntegrationTime(VEML7700_IT_100MS);
}

void loop() {
  Serial.printf("%.1f lx (raw %u)\\n", veml.readLux(), veml.readALS());
  delay(1000);
}`,
      },
    ],
    advantages: ["Digital lux output with calibration applied", "Huge dynamic range in one part", "Very low average current"],
    limitations: ["3.6 V maximum supply", "Spectral response is not the same as the human eye", "Direct sunlight can saturate at high gain"],
    calibration: "Factory calibrated. Compensate in software if the sensor sits behind tinted glass or a diffuser.",
    commonProblems: [
      { problem: "Reads zero in daylight", solution: "Gain/integration combination over-range or shutdown bit still set — check the configuration register." },
    ],
    useCases: {
      realWorld: ["Automatic display brightness"],
      industrial: ["Warehouse lighting control"],
      homeAutomation: ["Adaptive lighting"],
      agriculture: ["Greenhouse light integration"],
      iotProjects: ["Daylight harvesting"],
    },
    applications: ["Displays", "Street lighting", "Greenhouse DLI logging"],
    alternatives: ["bh1750", "ldr", "tcs34725"],
    relatedSensors: ["bh1750", "ldr"],
    tags: ["light", "lux", "i2c", "vishay"],
    verification: "estimated",
    sources: [DATASHEET_NOTE],
    popularity: 30,
  }),
];
