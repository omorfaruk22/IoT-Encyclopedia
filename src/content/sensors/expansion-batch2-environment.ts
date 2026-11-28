import { ARDUINO_I2C, sensor } from "./_helpers";

/**
 * Catalogue expansion, batch 4 — more environmental and gas sensing.
 *
 * Provenance: values transcribed from manufacturer datasheets by hand, no linked
 * datasheet yet, so `verification: "estimated"` with the note below. No photos are
 * attached; the UI shows its labelled placeholder instead of a borrowed image.
 */

const NOTE = {
  label: "Manufacturer datasheet (values transcribed by hand)",
  note: "Transcribed from the vendor datasheet; the datasheet URL is not linked yet, so the record is marked estimated rather than verified.",
};

const GAS_CAVEAT = "Indicator-grade metal-oxide sensor. Not a certified detector and never a life-safety device.";

export const EXPANSION_BATCH2_ENV_SENSORS = [
  sensor({
    name: "BMP180 Barometric Pressure Sensor",
    slug: "bmp180",
    model: "BMP180",
    categorySlug: "pressure-flow-level",
    manufacturerSlug: "bosch-sensortec",
    description:
      "Classic Bosch barometer: 300–1100 hPa over I²C with enough relative resolution (≈1 m of altitude) for weather trends and cheap altimeters.",
    measures: ["Barometric pressure", "Temperature", "Altitude (derived)"],
    workingPrinciple:
      "A piezoresistive membrane is sampled by an ADC; the chip applies factory calibration coefficients and temperature compensation. The oversampling setting chooses between 1 and 8 samples per reading.",
    specs: {
      voltage: "1.8 V – 3.6 V",
      current: "≈12 µA at one reading per second (ultra-low power mode)",
      range: "300–1100 hPa, −40 to 85 °C",
      accuracy: "±1 hPa absolute, 0.12 hPa relative (≈1 m)",
      resolution: "0.01 hPa (24-bit)",
      responseTime: "4.5–25.5 ms depending on oversampling",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x77)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Pressure range", value: "300–1100 hPa" },
      { label: "Relative resolution", value: "0.12 hPa (≈1 m)" },
      { label: "Supply", value: "1.8–3.6 V" },
      { label: "I²C address", value: "0x77" },
      { label: "Package", value: "LGA-7 3.6 × 3.8 mm" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "3.3 V (breakouts usually regulate)" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. The BMP180 is 3.6 V maximum; use the 3V3 rail.`,
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: Adafruit BMP085. The chip must run from 3.3 V - it is a 3.6 V part. Pressure is averaged over three conversions.",
        code: `#include <Wire.h>
#include <Adafruit_BMP085.h>          // also drives the BMP180

Adafruit_BMP085 bmp;

void setup() {
  Serial.begin(115200);
  if (!bmp.begin()) {                 // 0x77
    Serial.println("BMP180 not found - check 3V3 and the I2C wiring");
    while (true) delay(1000);
  }
}

void loop() {
  Serial.print(bmp.readTemperature(), 2); Serial.println(" C");
  Serial.print(bmp.readPressure() / 100.0, 2); Serial.println(" hPa");
  delay(1000);                        // one conversion already averages 3 samples
}`,
      },
    ],
    internalTechnology: "Piezoresistive MEMS pressure die plus a band-gap temperature element, factory-calibrated with a 176-bit E²PROM coefficient set (the calibrated successor of the BMP085) in a 7-pin LGA.",
    commonProblems: [
      { problem: "Readings jump by ±1 hPa between samples", solution: "Absolute accuracy is ±1 hPa; only the relative resolution is 0.12 hPa. Use the highest oversampling mode and average 8–16 conversions in software." },
      { problem: "The library returns 0 °C or 85 °C", solution: "The E²PROM coefficients must be read before the first conversion, and BMP085-era libraries need to be switched into BMP180 mode explicitly." },
    ],
    useCases: {
      realWorld: ["Indoor weather stations", "Room-level altitude reference"],
      iotProjects: ["Weather nodes", "Floor detection indoors"],
    },
    advantages: ["Well understood and cheap", "Good relative resolution for the price", "Tiny power draw"],
    limitations: ["Superseded by the BMP280/BMP388", "Many modules ship as BMP085 clones with different registers"],
    calibration: "Factory calibrated. Re-baseline sea-level pressure instead of recalibrating the sensor.",
    applications: ["Weather stations", "Altimeters", "Indoor trend logging"],
    alternatives: ["bmp280", "bmp388", "ms5611"],
    relatedSensors: ["bmp280", "bmp388", "ms5611"],
    tags: ["pressure", "i2c", "barometer", "bosch"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 36,
  }),

  sensor({
    name: "MLX90614 Infrared Thermometer",
    slug: "mlx90614",
    model: "MLX90614",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "melexis",
    description:
      "Contactless IR thermometer with a calibrated digital output over I²C: −70 to 380 °C object range, ±0.5 °C around body temperature.",
    measures: ["Object surface temperature (IR)", "Ambient temperature"],
    workingPrinciple:
      "A thermopile absorbs IR radiation from the target; its tiny voltage is amplified, digitised by a 17-bit ADC and compensated with the die's own temperature sensor. The result is read over an SMBus-compatible I²C interface in 0.02 °C steps.",
    specs: {
      voltage: "3.0 V – 5.5 V",
      current: "≈1.5 mA",
      range: "−70 to 380 °C object, −40 to 125 °C ambient",
      accuracy: "±0.5 °C (0–50 °C object), ±0.5 % elsewhere",
      resolution: "0.02 °C",
      responseTime: "≈0.2 s (configurable)",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C / SMBus (0x5A)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Object temperature range", value: "−70 to 380 °C" },
      { label: "Field of view", value: "90° (standard), 35° / 10° variants" },
      { label: "Accuracy (body range)", value: "±0.5 °C" },
      { label: "Supply", value: "3–5 V" },
      { label: "I²C address", value: "0x5A" },
      { label: "Package", value: "TO-39 metal can" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "3–5 V, needs decoupling" },
      { pin: "VSS", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "4.7 kΩ pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "4.7 kΩ pull-up" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Keep the supply clean — noise on VDD shows up directly in the object temperature.`,
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: Adafruit MLX90614. The default object emissivity is 1.0; write 0.1-0.3 for bare metal or the reading will be low.",
        code: `#include <Wire.h>
#include <Adafruit_MLX90614.h>

Adafruit_MLX90614 mlx;

void setup() {
  Serial.begin(115200);
  if (!mlx.begin()) {                 // 0x5A
    Serial.println("MLX90614 not found - power it from 3V3");
    while (true) delay(1000);
  }
}

void loop() {
  Serial.print("ambient "); Serial.print(mlx.readAmbientTempC(), 2);
  Serial.print(" C  object "); Serial.print(mlx.readObjectTempC(), 2);
  Serial.println(" C");
  delay(500);
}`,
      },
    ],
    internalTechnology: "A micromachined thermopile membrane behind an IR-transparent window, a second sensor for the package temperature, a 17-bit sigma-delta ADC and the linearisation logic, all inside a TO-39 can.",
    commonProblems: [
      { problem: "Object temperature reads ~3 °C low in a warm room", solution: "The field of view is 90° (or 35° on the BAA variant): fill it with the target, avoid air drafts, and set emissivity explicitly for shiny metals (≈0.1–0.3)." },
      { problem: "I²C address 0x5A does not respond", solution: "The part is a 3.3 V device: most breakouts include pull-ups, so powering it from 5 V puts the bus out of spec. Run it from 3V3." },
    ],
    useCases: {
      realWorld: ["Non-contact fever screening", "Motor and bearing temperature checks"],
      industrial: ["Moving-part temperature", "Food-service surface checks"],
      iotProjects: ["Contactless thermometer", "Hot-surface alarms"],
    },
    advantages: ["Contactless, so it can measure moving or hot targets", "Factory calibrated digital output", "Wide object temperature range"],
    limitations: [
      "Reads only the surface, and emissivity of shiny metal breaks the reading",
      "Field of view must be filled by the target to avoid background averaging",
      "Not a medical device — forehead thermometers need a much tighter calibrated setup",
    ],
    calibration: "Emissivity is fixed at 1.0 by default; for low-emissivity surfaces set the EEPROM emissivity value or add a matte patch to the target.",
    applications: ["Human presence detection by body temperature", "Hot-surface alarms", "Non-contact thermometers"],
    alternatives: ["tmp36", "sht40"],
    relatedSensors: ["tmp36", "sht40"],
    tags: ["ir", "temperature", "i2c", "contactless"],
    safetyNotice: "Not a medical thermometer and not certified for clinical measurement.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 47,
  }),

  sensor({
    name: "TMP117 High-Accuracy Temperature Sensor",
    slug: "tmp117",
    model: "TMP117",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "texas-instruments",
    description:
      "±0.1 °C accuracy from −20 to 50 °C with 16-bit resolution — the part used where the temperature number has to be defensible.",
    measures: ["Temperature", "Temperature alert (comparator)"],
    workingPrinciple:
      "An on-die bipolar sensing element is digitised by a delta-sigma converter and trimmed at final test. Results are available in a 16-bit register in 7.8125 m°C steps, with programmable alert limits and a general-purpose EEPROM.",
    specs: {
      voltage: "1.8 V – 5.5 V",
      current: "3.5 µA at 1 Hz conversion, 0.15 µA shutdown",
      range: "−55 to 150 °C",
      accuracy: "±0.1 °C (−20–50 °C), ±0.2 °C elsewhere",
      resolution: "0.0078 °C (16-bit)",
      responseTime: "Conversion 15.5 ms typical",
      operatingTemperature: "−55 °C to 150 °C",
      protocol: ["I²C (0x48–0x4B)"],
      outputType: ["Digital", "Alert output"],
    },
    specificationTable: [
      { label: "Accuracy", value: "±0.1 °C (−20…50 °C)" },
      { label: "Resolution", value: "7.8125 m°C" },
      { label: "Supply", value: "1.8–5.5 V" },
      { label: "Average current", value: "3.5 µA" },
      { label: "I²C address", value: "0x48 (up to 0x4B)" },
      { label: "Package", value: "WSON-6 2 × 2 mm" },
    ],
    pinConfiguration: [
      { pin: "V+", fn: "Power", notes: "1.8–5.5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "ALERT", fn: "Alert", notes: "Open-drain comparator output" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. If you need the quoted accuracy, mount it away from the MCU's own heat and let the board settle.`,
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "No library needed: the result register is a plain signed 16-bit value. The device powers up in continuous conversion mode, so one-shot triggers are optional.",
        code: `#include <Wire.h>

const uint8_t TMP117_ADDR = 0x48;     // ADD0 tied to GND

void setup() {
  Wire.begin();
  Serial.begin(115200);
}

void loop() {
  Wire.beginTransmission(TMP117_ADDR);
  Wire.write(0x00);                   // temperature result register
  if (Wire.endTransmission(false) != 0) {
    Serial.println("TMP117 NACK - check the address strap");
    delay(500);
    return;
  }
  Wire.requestFrom(TMP117_ADDR, (uint8_t)2);
  int16_t raw = (Wire.read() << 8) | Wire.read();

  Serial.print(raw * 0.0078125, 4);   // 7.8125 mC per LSB
  Serial.println(" C");
  delay(500);
}`,
      },
    ],
    internalTechnology: "A bipolar sensing transistor with a 16-bit ADC and factory calibration that is NIST-traceable, in a 6-pin WSON package.",
    commonProblems: [
      { problem: "Reading drifts by about a degree when the board warms up", solution: "The die measures itself: keep it away from regulators and power LEDs, and use the alert pin rather than polling. Self-heating is ≈0.1 °C at 3.3 V." },
      { problem: "Conversion result reads back as 0x0000", solution: "Either the device is in shutdown or a one-shot was not triggered: write 0x01 to the configuration register and wait ≈15.5 ms before reading register 0x00." },
    ],
    useCases: {
      realWorld: ["Cold-chain loggers", "Calibration reference probes"],
      industrial: ["Equipment thermal monitoring", "Battery pack temperature"],
      iotProjects: ["Precision room thermometer", "Thermostat builds"],
    },
    advantages: ["Best-in-class accuracy for the price class", "Very low power", "Wide supply range"],
    limitations: ["Bare die means it measures board temperature, not air temperature", "NTC-free accuracy still needs a settled thermal environment"],
    calibration: "Factory trimmed; no user calibration needed within the specified range.",
    applications: ["Cold-chain loggers", "Environmental monitoring", "Medical device prototypes"],
    alternatives: ["mcp9808", "sht40", "hdc1080"],
    relatedSensors: ["mcp9808", "sht40"],
    tags: ["temperature", "i2c", "precision", "low-power"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 40,
  }),

  sensor({
    name: "MAX6675 K-Type Thermocouple Interface",
    slug: "max6675",
    model: "MAX6675",
    categorySlug: "industrial",
    manufacturerSlug: "maxim",
    description:
      "Reads a K-type thermocouple over SPI from 0 to 1024 °C — the usual way to log a reflow oven, kiln or engine exhaust.",
    measures: ["Thermocouple temperature (0–1024 °C)", "Open-thermocouple detection"],
    workingPrinciple:
      "The chip amplifies the microvolt-level thermocouple output, measures the cold junction with an internal diode, and applies linearisation. Results come out as a 12-bit value in 0.25 °C steps over a read-only SPI interface.",
    specs: {
      voltage: "3.0 V – 5.5 V",
      current: "≈1.5 mA",
      range: "0 to 1024 °C",
      accuracy: "±3 °C (0–700 °C), ±6 °C above",
      resolution: "0.25 °C",
      responseTime: "Conversion ≈170 ms",
      operatingTemperature: "−20 °C to 85 °C",
      protocol: ["SPI (read-only)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Temperature range", value: "0–1024 °C" },
      { label: "Resolution", value: "0.25 °C" },
      { label: "Accuracy", value: "±3 °C typical" },
      { label: "Interface", value: "SPI, 3 wires (SO, CS, SCK)" },
      { label: "Cold junction", value: "Internal, compensated" },
      { label: "Package", value: "SOIC-8" },
    ],
    pinConfiguration: [
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "VCC", fn: "Power", notes: "3–5.5 V" },
      { pin: "SCK", fn: "SPI clock", notes: "—" },
      { pin: "CS", fn: "Chip select", notes: "Active low, starts a conversion" },
      { pin: "SO", fn: "Serial data out", notes: "MISO" },
      { pin: "T+ / T−", fn: "Thermocouple input", notes: "Observe polarity of the K-type wires" },
    ],
    wiringNotes:
      "The MAX6675 has no negative-temperature range: below 0 °C it reports 0 °C. Keep the cold junction (the chip itself) away from the hot zone, or the compensation will be wrong.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Bit-banged software SPI so the frame layout is visible. Bit 2 of the word is the open-thermocouple flag; bits 14-3 are the temperature.",
        code: `const uint8_t SCK_PIN = 13, CS_PIN = 10, SO_PIN = 12;

void setup() {
  pinMode(SCK_PIN, OUTPUT);
  pinMode(CS_PIN, OUTPUT);
  pinMode(SO_PIN, INPUT);
  digitalWrite(CS_PIN, HIGH);
  digitalWrite(SCK_PIN, LOW);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(CS_PIN, LOW);
  delayMicroseconds(10);

  uint16_t word = 0;
  for (uint8_t i = 0; i < 16; i++) {   // MAX6675 clocks out 16 bits
    digitalWrite(SCK_PIN, HIGH);
    word = (word << 1) | digitalRead(SO_PIN);
    digitalWrite(SCK_PIN, LOW);
  }
  digitalWrite(CS_PIN, HIGH);

  if (word & 0x0004) {
    Serial.println("probe open");
  } else {
    Serial.print((word >> 3) * 0.25, 2);   // 12-bit result, 0.25 C per LSB
    Serial.println(" C");
  }
  delay(250);                              // conversion takes 170-220 ms
}`,
      },
    ],
    internalTechnology: "A K-type thermocouple front end on one die: chopper-stabilised input amplifier, cold-junction compensation diode and a 12-bit ADC in an 8-pin SOIC.",
    commonProblems: [
      { problem: "Reads 0 °C or a nonsense value", solution: "Bit 2 of the 16-bit word flags an open thermocouple. Check probe polarity (red is positive on K-type) and the solder joints before suspecting the chip." },
      { problem: "The reading lags real temperature changes badly", solution: "One conversion takes ≈170–220 ms, so read at 4–5 Hz at most and discard the first sample after power-up." },
    ],
    useCases: {
      realWorld: ["Kiln and furnace monitoring", "3D printer hot ends"],
      industrial: ["Oven profiling", "Heat-treatment logging"],
      iotProjects: ["Soldering iron controller", "Wood-drying monitor"],
    },
    advantages: ["Handles real thermocouples at kiln temperatures", "Cheap and simple SPI interface", "Detects an open thermocouple"],
    limitations: ["No below-zero readings", "±3 °C accuracy is far from precision work", "Slow: ~170 ms per conversion"],
    calibration: "None available in hardware; apply a single-point offset in software against a known reference if needed.",
    applications: ["Reflow ovens", "Kilns and furnaces", "Exhaust gas logging"],
    alternatives: ["max31855", "pt100-rtd", "max31865"],
    relatedSensors: ["max31855", "pt100-rtd"],
    tags: ["thermocouple", "spi", "high-temperature", "industrial"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 38,
  }),

  sensor({
    name: "MAX31855 Thermocouple Amplifier",
    slug: "max31855",
    model: "MAX31855",
    categorySlug: "industrial",
    manufacturerSlug: "maxim",
    description:
      "Cold-junction-compensated thermocouple front end with fault detection: −200 to 1350 °C for K-type, with internal or external reference variants.",
    measures: ["Thermocouple temperature", "Internal cold-junction temperature", "Fault flags"],
    workingPrinciple:
      "An auto-zero amplifier conditions the thermocouple's microvolt signal, an internal temperature sensor handles cold-junction compensation, and a 14-bit ADC delivers the result over SPI together with fault bits for open circuit, short-to-ground/VCC and out-of-range.",
    specs: {
      voltage: "3.0 V – 3.6 V",
      current: "≈900 µA",
      range: "−200 to 1350 °C (K-type variant)",
      accuracy: "±2 °C (typical)",
      resolution: "0.25 °C",
      responseTime: "Conversion ≈70–100 ms",
      operatingTemperature: "−20 °C to 85 °C",
      protocol: ["SPI (read-only, 32-bit frame)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "K-type range", value: "−200 to 1350 °C" },
      { label: "Resolution", value: "0.25 °C" },
      { label: "Accuracy", value: "±2 °C" },
      { label: "Fault detection", value: "Open circuit, short to GND/VCC, out of range" },
      { label: "Supply", value: "3.0–3.6 V (5 V on breakout boards)" },
      { label: "Package", value: "SOIC-8" },
    ],
    pinConfiguration: [
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "VCC", fn: "Power", notes: "3.3 V (breakouts accept 5 V)" },
      { pin: "SCK / CS / SO", fn: "SPI bus", notes: "Read-only" },
      { pin: "T+ / T−", fn: "Thermocouple", notes: "Matches wire colour code" },
    ],
    wiringNotes:
      "Read the whole 32-bit frame: bits 18–31 carry the fault flags and the internal temperature lives in the lower 16 bits, which is what you need for diagnostics.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Read all four bytes every time: the fault bits live in the low half of the frame and are lost if only the temperature bits are read.",
        code: `const uint8_t SCK_PIN = 13, CS_PIN = 10, SO_PIN = 12;

void setup() {
  pinMode(SCK_PIN, OUTPUT);
  pinMode(CS_PIN, OUTPUT);
  pinMode(SO_PIN, INPUT);
  digitalWrite(CS_PIN, HIGH);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(CS_PIN, LOW);
  delayMicroseconds(10);

  uint32_t frame = 0;
  for (uint8_t i = 0; i < 32; i++) {   // MAX31855 clocks out 32 bits
    digitalWrite(SCK_PIN, HIGH);
    frame = (frame << 1) | digitalRead(SO_PIN);
    digitalWrite(SCK_PIN, LOW);
  }
  digitalWrite(CS_PIN, HIGH);

  if (frame & 0x00010000) {                 // fault bit
    Serial.print("fault, internal ");
    Serial.println(((frame >> 4) & 0x0FFF) * 0.0625, 2);
  } else {
    int32_t temp = ((int32_t)frame) >> 18;  // 14-bit signed, 0.25 C per LSB
    Serial.print(temp * 0.25, 2);
    Serial.println(" C");
  }
  delay(200);
}`,
      },
    ],
    internalTechnology: "A thermocouple front end with a 14-bit ADC, cold-junction compensation and a fault detector for open circuit, short-to-GND and short-to-VCC.",
    commonProblems: [
      { problem: "Reading is consistently a few degrees off", solution: "The cold junction is measured inside the package: keep the PCB away from the hot zone and watch the internal temperature reading for gradients across the board." },
      { problem: "Fault flags appear intermittently", solution: "The 32-bit frame carries fault bits in the low half. Read all four bytes on every transaction and check bit 16 before trusting the temperature value." },
    ],
    useCases: {
      realWorld: ["Industrial temperature panels", "Reflow oven control"],
      industrial: ["Furnace monitoring", "Engine test benches"],
      iotProjects: ["PID soldering station", "Smoker controller"],
    },
    advantages: ["Handles negative temperatures, unlike the MAX6675", "Reports faults instead of returning garbage", "Fast enough for control loops"],
    limitations: ["3.6 V maximum supply — breakouts regulate", "Cold-junction compensation assumes the chip is isothermal with the connector"],
    calibration: "No user trim; use the internal temperature reading to sanity-check the cold junction.",
    applications: ["Furnace control", "Engine and exhaust monitoring", "Industrial process logging"],
    alternatives: ["max6675", "max31865", "pt100-rtd"],
    relatedSensors: ["max6675", "pt100-rtd"],
    tags: ["thermocouple", "spi", "industrial", "fault-detection"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 34,
  }),

  sensor({
    name: "MAX31865 RTD-to-Digital Converter",
    slug: "max31865",
    model: "MAX31865",
    categorySlug: "industrial",
    manufacturerSlug: "maxim",
    description:
      "SPI front end for PT100/PT1000 RTD probes: 15-bit ratiometric conversion, configurable 2/3/4-wire wiring and a fault register, which is what a PT100 needs to be readable at all.",
    measures: ["RTD temperature (−200 to 850 °C depending on probe)", "Fault conditions (open, short, over/under-range)"],
    workingPrinciple:
      "A precision reference current is driven through the RTD and a reference resistor in series; the voltage ratio gives resistance directly, independent of the excitation current. A 15-bit ADC converts it, and the chip compares the result against programmable fault thresholds.",
    specs: {
      voltage: "3.0 V – 3.6 V",
      current: "≈1 mA",
      range: "−200 to 850 °C with a PT100 (probe dependent)",
      accuracy: "±0.5 °C typical after the 1-point RTD offset trim",
      resolution: "15-bit (≈0.03 °C with a PT100)",
      responseTime: "Conversion ≈21 ms in the default 60 Hz filter mode",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["SPI"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "RTD types", value: "PT100 (RREF 430 Ω) or PT1000 (RREF 4.3 kΩ)" },
      { label: "Wiring modes", value: "2, 3 or 4 wire (solder jumpers)" },
      { label: "Resolution", value: "15-bit" },
      { label: "Supply", value: "3.0–3.6 V (5 V on breakouts)" },
      { label: "Faults", value: "Open, short, over/under voltage" },
      { label: "Package", value: "TSSOP-20 / SSOP-20" },
    ],
    pinConfiguration: [
      { pin: "VIN", fn: "Power", notes: "3.3 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDI / SDO / CLK / CS", fn: "SPI", notes: "—" },
      { pin: "RTD+ / RTD−", fn: "Probe", notes: "Force leads" },
      { pin: "FORCE+ / FORCE−", fn: "Sense leads", notes: "Optional 4-wire sense pair" },
    ],
    wiringNotes:
      "Use 3-wire or 4-wire probes for anything serious: with 2-wire wiring the cable resistance lands directly in the temperature. Match RREF to the probe type and set the configuration register accordingly.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: Adafruit MAX31865. The wiring mode and the reference resistor value are the two things that go wrong first.",
        code: `#include <Adafruit_MAX31865.h>

Adafruit_MAX31865 rtd = Adafruit_MAX31865(10);   // CS on D10

#define R_NOMINAL 100.0     // PT100; use 1000.0 for PT1000
#define R_REF     430.0     // reference resistor fitted on the board

void setup() {
  Serial.begin(115200);
  rtd.begin(MAX31865_3WIRE);          // must match the probe wiring
}

void loop() {
  uint8_t fault = rtd.readFault();
  if (fault) {
    Serial.print("fault 0x"); Serial.println(fault, HEX);
    rtd.clearFault();
  } else {
    Serial.print(rtd.temperature(R_NOMINAL, R_REF), 3);
    Serial.println(" C");
  }
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A precision RTD front end: programmable excitation, a 15-bit ratiometric ADC, configurable 2/3/4-wire compensation and a fault register, on a single die.",
    commonProblems: [
      { problem: "Temperature pins at maximum or the fault flag is set", solution: "Usually an open RTD or an RREF mismatch: run the library fault check and verify the 430 Ω resistor for a PT100 (4.3 kΩ for PT1000) and the matching configuration." },
      { problem: "Reading is a few degrees high", solution: "2-wire wiring adds the cable resistance to the measurement. Move to 3-wire or 4-wire, then set the same wiring mode in the configuration register." },
    ],
    useCases: {
      realWorld: ["Steriliser and autoclave monitoring", "Calibration baths"],
      industrial: ["Process temperature loops", "Heat-block control"],
      iotProjects: ["Precision thermometer", "Replacing a thermocouple in an oven"],
    },
    advantages: ["Ratiometric measurement cancels excitation drift", "Real PT100/PT1000 support", "Fault register tells you when the probe has failed"],
    limitations: ["Requires an external reference resistor", "Needs the RTD offset trim for quoted accuracy", "SPI wiring is more involved than an analog sensor"],
    calibration: "Set the RTD nominal and reference resistor values in code, then apply the one-point offset trim against a known temperature.",
    applications: ["Industrial temperature logging", "Ovens and heat blocks", "Calibration baths"],
    alternatives: ["pt100-rtd", "max31855", "max6675"],
    relatedSensors: ["pt100-rtd", "max31855"],
    tags: ["rtd", "pt100", "spi", "industrial", "precision"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 27,
  }),

  sensor({
    name: "MS5611 Barometric Pressure Sensor",
    slug: "ms5611",
    model: "MS5611-01BA03",
    categorySlug: "pressure-flow-level",
    manufacturerSlug: "te-connectivity",
    description:
      "24-bit barometer with 10 cm altitude resolution, SPI and I²C — the high-altitude reference part used in flight controllers.",
    measures: ["Absolute pressure", "Temperature", "Altitude (derived)"],
    workingPrinciple:
      "A MEMS capacitive pressure cell and a temperature sensor are converted by a 24-bit delta-sigma ADC. Calibration coefficients are read from PROM on first use and applied to each raw reading; oversampling ratio trades speed for noise.",
    specs: {
      voltage: "1.8 V – 3.6 V",
      current: "≈1.4 µA standby, 12.5 mA peak during conversion",
      range: "10–1200 mbar, −40 to 85 °C",
      accuracy: "±1.5 mbar absolute, 0.012 mbar resolution",
      resolution: "24-bit ADC",
      responseTime: "0.5–9.0 ms depending on oversampling",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x76/0x77)", "SPI"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Pressure range", value: "10–1200 mbar" },
      { label: "Resolution", value: "0.012 mbar (≈10 cm)" },
      { label: "Absolute accuracy", value: "±1.5 mbar" },
      { label: "Interface", value: "SPI or I²C" },
      { label: "Supply", value: "1.8–3.6 V" },
      { label: "Package", value: "8-pin 5 × 3 × 1 mm" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "1.8–3.6 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SDA / SDI", fn: "I²C data / SPI MOSI", notes: "—" },
      { pin: "SCL / SCLK", fn: "Clock", notes: "—" },
      { pin: "CSB", fn: "Chip select", notes: "High for I²C" },
    ],
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. There is no on-chip regulator: 3.3 V only.`,
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Library: MS5611 by Rob Tillaart. It reads the six PROM coefficients once and applies the second-order compensation.",
        code: `#include <Wire.h>
#include <MS5611.h>          // MS5611 by Rob Tillaart

MS5611 baro(0x77);

void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!baro.begin()) {
    Serial.println("MS5611 not found");
    while (true) delay(1000);
  }
  baro.setOversampling(OSR_ULTRA_HIGH);
}

void loop() {
  if (baro.read() == MS5611_READ_OK) {
    Serial.print(baro.getTemperature(), 2); Serial.print(" C  ");
    Serial.print(baro.getPressure(), 2);    Serial.println(" mbar");
  }
  delay(500);
}`,
      },
    ],
    internalTechnology: "A piezoresistive pressure die and a separate temperature sensor feeding a 24-bit sigma-delta ADC, with six factory calibration coefficients in an internal PROM.",
    commonProblems: [
      { problem: "Altitude output jumps around", solution: "Raw pressure is quieter than the digits suggest: average 16 or more samples, low-pass the result, and keep the port out of sunlight and airflow." },
      { problem: "PROM reads 0x0000 or 0xFFFF", solution: "The device needs ≈10 ms after the reset command (0x1E). Read the coefficients once and cache them instead of on every sample." },
    ],
    useCases: {
      realWorld: ["Drone altitude hold", "Weather station pressure"],
      industrial: ["Cleanroom differential pressure", "Tank level by hydrostatic pressure"],
      iotProjects: ["Barometric altimeter", "Indoor floor detection"],
    },
    advantages: ["Excellent resolution for altitude", "Both SPI and I²C on one part", "Proven in flight controllers"],
    limitations: ["Reads PROM coefficients — a wrong CRC means garbage numbers", "Absolute accuracy is modest; only relative resolution is special"],
    calibration: "The PROM coefficients are the calibration; verify their CRC on startup and store the sea-level reference at boot.",
    applications: ["Flight controllers", "Altimeters", "Weather stations"],
    alternatives: ["bmp388", "bmp280", "bmp180"],
    relatedSensors: ["bmp388", "bmp280"],
    tags: ["pressure", "barometer", "spi", "i2c", "altitude"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 41,
  }),

  sensor({
    name: "MQ-3 Alcohol Sensor",
    slug: "mq-3",
    model: "MQ-3",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "winsen",
    description:
      "Tin-dioxide sensor nominally aimed at ethanol vapour, common in breath-alcohol demos — where it is a rough indicator, not a measurement.",
    measures: ["Relative ethanol vapour concentration"],
    workingPrinciple:
      "A heated SnO₂ layer changes resistance when reducing gases adsorb on it. The module compares the resulting voltage against a potentiometer with an LM393 comparator and exposes both an analog output and a digital threshold.",
    specs: {
      voltage: "5 V heater, 3.3–5 V logic",
      current: "≈150 mA (heater)",
      range: "0.04–4 mg/L ethanol (datasheet claim)",
      accuracy: "Not specified — highly cross-sensitive",
      resolution: "Analog only",
      responseTime: "≈10 s warm-up response, 24 h burn-in recommended",
      operatingTemperature: "−10 °C to 50 °C",
      protocol: [],
      outputType: ["Analog voltage", "Digital threshold"],
    },
    specificationTable: [
      { label: "Target gas", value: "Ethanol (cross-sensitive to many VOCs)" },
      { label: "Heater", value: "5 V, ≈150 mA" },
      { label: "Warm-up", value: "24–48 h burn-in for stable readings" },
      { label: "Output", value: "Analog 0–5 V plus comparator DO" },
      { label: "Module", value: "MQ-3 breakout with LM393" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V for the heater" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "AO", fn: "Analog output", notes: "0–5 V, to an ADC" },
      { pin: "DO", fn: "Digital threshold", notes: "Set by the module potentiometer" },
    ],
    wiringNotes:
      "The heater draws ~150 mA: do not power it from a 3.3 V regulator pin. The AO voltage is 5 V, so divide it down before an ESP32 ADC.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The MQ family is read as a resistance ratio, never as ppm. R0 must come from a clean-air measurement after the full burn-in.",
        code: `const uint8_t MQ_PIN = A0;
const float LOAD_KOHM = 10.0;      // module load resistor
float r0 = 0;

void setup() {
  Serial.begin(115200);
  Serial.println("warming up: 48 h burn-in is required for real use");
  delay(30000);                    // short wait only - see the note
  r0 = 0;
  for (int i = 0; i < 100; i++) { r0 += readRs(); delay(50); }
  r0 /= 100.0;                     // clean-air Rs taken as R0
}

float readRs() {
  int adc = analogRead(MQ_PIN);                       // 0-1023
  float volts = adc * (5.0 / 1023.0);
  return LOAD_KOHM * (5.0 - volts) / volts;           // Rs in kOhm
}

void loop() {
  float ratio = readRs() / r0;
  Serial.print("Rs/R0 = "); Serial.println(ratio, 3);
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A tin-dioxide semiconductor layer on a heated alumina tube with a nichrome heater coil and two sensing electrodes, packaged with a metal cap and mesh filter.",
    commonProblems: [
      { problem: "Baseline creeps upward over hours", solution: "The element needs a 24–48 h burn-in before readings settle, and the heater must stay powered continuously. Humidity shifts the baseline too." },
      { problem: "Everything except alcohol sets it off", solution: "Cross-sensitivity is inherent: petrol vapour, smoke and humidity all move the resistance. A controlled chamber and a clean-air zero are the minimum for a usable ratio." },
    ],
    useCases: {
      realWorld: ["Breathalyser demonstrations", "Workshop fume hints"],
      iotProjects: ["Alcohol sensor demo", "Ventilation trigger"],
    },
    advantages: ["Very cheap", "Simple analog interface"],
    limitations: ["Not selective: detects many VOCs and responds to humidity and temperature", "Needs long burn-in", "Cannot be calibrated to a legal breath-alcohol standard"],
    calibration: "None that makes it quantitative. Record a clean-air baseline and treat changes as relative only.",
    applications: ["Learning projects", "Ventilation hints"],
    alternatives: ["mq-135", "sgp30"],
    relatedSensors: ["mq-135", "sgp30"],
    tags: ["gas", "alcohol", "analog", "mox"],
    safetyNotice: "Must never be used as a breathalyser, for driving decisions, or for any safety purpose.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 33,
  }),

  sensor({
    name: "MQ-4 Methane / CNG Sensor",
    slug: "mq-4",
    model: "MQ-4",
    categorySlug: "safety-detection",
    manufacturerSlug: "winsen",
    description:
      "Metal-oxide sensor aimed at methane and natural gas, used in cheap leak-alert demos — with a wide cross-sensitivity to other combustibles.",
    measures: ["Relative methane / combustible gas concentration"],
    workingPrinciple:
      "The heated SnO₂ surface adsorbs combustible gas and its resistance falls. The breakout board turns that into an analog voltage plus a comparator-driven digital output.",
    specs: {
      voltage: "5 V heater",
      current: "≈150 mA",
      range: "300–10 000 ppm methane (datasheet claim)",
      accuracy: "Not specified",
      resolution: "Analog only",
      responseTime: "≈30 s to 90 % of reading",
      operatingTemperature: "−10 °C to 50 °C",
      protocol: [],
      outputType: ["Analog voltage", "Digital threshold"],
    },
    specificationTable: [
      { label: "Target gas", value: "Methane / CNG (cross-sensitive to LPG, hydrogen)" },
      { label: "Heater", value: "5 V, ≈150 mA" },
      { label: "Warm-up", value: "24 h burn-in" },
      { label: "Sensitivity window", value: "≈300–10 000 ppm" },
      { label: "Module", value: "MQ-4 breakout with comparator" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "AO", fn: "Analog output", notes: "To ADC (divide to 3.3 V)" },
      { pin: "DO", fn: "Digital threshold", notes: "Potentiometer set" },
    ],
    wiringNotes:
      "Gas sensors need airflow. Enclosing one behind a sealed lid hides leaks and lengthens response time; mount it with a vent hole and away from the heater's own convection.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "Methane sensitivity sits in a narrow heater band; the ratio only becomes meaningful once the element has burned in for 24-48 hours.",
        code: `const uint8_t MQ_PIN = A0;
const float LOAD_KOHM = 10.0;
float r0 = 0;

float readRs() {
  float volts = analogRead(MQ_PIN) * (5.0 / 1023.0);
  return LOAD_KOHM * (5.0 - volts) / volts;
}

void setup() {
  Serial.begin(115200);
  delay(30000);                       // heater needs to stabilise
  for (int i = 0; i < 100; i++) { r0 += readRs(); delay(50); }
  r0 /= 100.0;
}

void loop() {
  Serial.print("Rs/RO = "); Serial.println(readRs() / r0, 3);
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A tin-dioxide sensing layer on a heated tube, with the heater temperature chosen for methane and natural gas rather than for CO or alcohol.",
    commonProblems: [
      { problem: "Reading saturates in clean air", solution: "The load resistor and the supply must match the datasheet; an analog pin that is railed means the load resistor is far too large for the module." },
      { problem: "Alarm triggers on humid days", solution: "Humidity changes the baseline more than 1000 ppm of methane would. Store a clean-air reference per humidity band, or accept that this is a trend sensor." },
    ],
    useCases: {
      realWorld: ["Kitchen gas-leak hints", "Biogas digester monitoring"],
      agriculture: ["Biogas plant leak checks"],
      iotProjects: ["Gas leak buzzer", "Cooking-gas indicator"],
    },
    advantages: ["Cheap early warning of a gas smell", "Simple wiring"],
    limitations: ["Not selective and not calibrated", "Requires long burn-in and periodic re-zeroing", "Humidity and temperature shift the baseline"],
    calibration: "Zero against clean outdoor air; a true calibration needs a certified gas mixture, which hobby modules cannot hold.",
    applications: ["Kitchen gas-leak demos", "Hobby safety alarms"],
    alternatives: ["mq-2", "mq-9", "mics-6814"],
    relatedSensors: ["mq-2", "mq-9", "mics-6814"],
    tags: ["gas", "methane", "smoke", "mox", "safety"],
    safetyNotice:
      "Not a certified gas detector. A real installation needs a mains-powered, certified methane alarm with a relay output — this module cannot make life-safety decisions.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 31,
  }),

  sensor({
    name: "MQ-7 Carbon Monoxide Sensor",
    slug: "mq-7",
    model: "MQ-7",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "winsen",
    description:
      "CO-sensitive metal-oxide sensor requiring a high/low heater cycle: a cheap way to demonstrate CO sensing, and repeatedly mistaken for a carbon-monoxide alarm.",
    measures: ["Relative CO concentration (20–2000 ppm claim)"],
    workingPrinciple:
      "The SnO₂ layer is more sensitive to CO at a low heater temperature and self-cleans at a high one, so the heater is cycled between ~1.4 V and 5 V. Resistance is sampled near the end of each low phase and converted with a calibration curve.",
    specs: {
      voltage: "5 V (heater), 3.3–5 V logic",
      current: "≈150 mA shared with the heater cycle",
      range: "20–2000 ppm CO (datasheet claim)",
      accuracy: "Not specified — cross-sensitive to H₂ and alcohol",
      resolution: "Analog only",
      responseTime: "≈90 s cycle time",
      operatingTemperature: "−10 °C to 50 °C",
      protocol: [],
      outputType: ["Analog voltage", "Digital threshold"],
    },
    specificationTable: [
      { label: "Target gas", value: "Carbon monoxide" },
      { label: "Heater cycle", value: "≈60 s low / 90 s high" },
      { label: "Range", value: "≈20–2000 ppm" },
      { label: "Warm-up", value: "24–48 h burn-in" },
      { label: "Module", value: "MQ-7 breakout with comparator" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "AO", fn: "Analog output", notes: "To ADC" },
      { pin: "DO", fn: "Digital threshold", notes: "Potentiometer set" },
    ],
    wiringNotes:
      "Do not leave the heater at 5 V permanently: it desensitises the layer and shortens life. Drive the cycle with a transistor or a spare GPIO through a MOSFET.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The heater cycle is the whole point of this sensor: without it the readings drift and react to everything except CO.",
        code: `const uint8_t MQ_PIN = A0;
const uint8_t HEATER_PIN = 7;       // MOSFET gate driving the heater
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
  digitalWrite(HEATER_PIN, LOW);       // 1.4 V low phase via PWM divider
  delay(60000);
  float low = readRs();                // sample near the end of the low phase
  digitalWrite(HEATER_PIN, HIGH);      // 5 V cleaning phase
  delay(90000);

  Serial.print("low-phase Rs/R0 = "); Serial.println(low / r0, 3);
}`,
      },
    ],
    internalTechnology: "A tin-dioxide layer whose sensitivity to CO depends on the heater temperature, which is why the heater is cycled between a low and a high setpoint.",
    commonProblems: [
      { problem: "The reading never settles", solution: "The 60 s / 90 s heater cycle must be implemented: sample near the end of the low phase, and keep the cycle running continuously." },
      { problem: "Hydrogen or alcohol reads as CO", solution: "The element is not selective. Use the ratio between the low and high phases as a crude discriminator, and never treat the output as a calibrated ppm figure." },
    ],
    useCases: {
      realWorld: ["Combustion teaching labs", "Garage air-quality hints"],
      iotProjects: ["CO trend logger", "Gas alarm exercise"],
    },
    advantages: ["Cheapest way to demonstrate CO sensing", "Simple analog output", "Widely documented"],
    limitations: ["Cross-sensitive to hydrogen, alcohol and humidity", "Requires the heater cycle for any stability", "Cannot be certified or legally relied on"],
    calibration: "Clean-air baseline plus a curve fit; real calibration needs bottled CO and a chamber.",
    applications: ["Learning projects", "Combustion experiments"],
    alternatives: ["mq-9", "mics-6814"],
    relatedSensors: ["mq-9", "mics-6814"],
    tags: ["gas", "co", "mox", "safety"],
    safetyNotice:
      "Absolutely not a CO alarm. Carbon monoxide is odourless, and only a certified detector with an audible alarm is an acceptable safety measure.",
    verification: "estimated",
    sources: [NOTE],
    popularity: 32,
  }),

  sensor({
    name: "MQ-8 Hydrogen Sensor",
    slug: "mq-8",
    model: "MQ-8",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "winsen",
    description:
      "Hydrogen-sensitive metal-oxide sensor used in battery-room and fuel-cell experiment projects, with the same cross-sensitivity caveats as the rest of the MQ family.",
    measures: ["Relative hydrogen concentration"],
    workingPrinciple:
      "Atomic hydrogen reacts with adsorbed oxygen on the heated SnO₂ surface, lowering resistance. The module converts that into an analog voltage and a comparator threshold.",
    specs: {
      voltage: "5 V heater",
      current: "≈150 mA",
      range: "100–10 000 ppm H₂ (datasheet claim)",
      accuracy: "Not specified",
      resolution: "Analog only",
      responseTime: "≈30 s",
      operatingTemperature: "−10 °C to 50 °C",
      protocol: [],
      outputType: ["Analog voltage", "Digital threshold"],
    },
    specificationTable: [
      { label: "Target gas", value: "Hydrogen (cross-sensitive to CO and VOCs)" },
      { label: "Heater", value: "5 V, ≈150 mA" },
      { label: "Range", value: "≈100–10 000 ppm" },
      { label: "Warm-up", value: "24 h burn-in" },
      { label: "Module", value: "MQ-8 breakout" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "AO", fn: "Analog output", notes: "0–5 V" },
      { pin: "DO", fn: "Digital threshold", notes: "Potentiometer set" },
    ],
    wiringNotes: "Hydrogen is buoyant: mount the sensor at the top of an enclosure, not the floor.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The threshold is only a trend indicator: humidity and alcohol move the same ratio.",
        code: `const uint8_t MQ_PIN = A0;
float r0 = 0;

float readRs() {
  float volts = analogRead(MQ_PIN) * (5.0 / 1023.0);
  return 10.0 * (5.0 - volts) / volts;
}

void setup() {
  Serial.begin(115200);
  delay(30000);
  for (int i = 0; i < 100; i++) { r0 += readRs(); delay(50); }
  r0 /= 100.0;
}

void loop() {
  float ratio = readRs() / r0;
  Serial.print("Rs/R0 = "); Serial.print(ratio, 3);
  Serial.println(ratio < 0.7 ? "  <- hydrogen trend" : "");
  delay(1000);
}`,
      },
    ],
    internalTechnology: "A tin-dioxide layer on a heated tube tuned for hydrogen, with the same analog divider and heater arrangement as the rest of the MQ family.",
    commonProblems: [
      { problem: "Output sits at the rail", solution: "Check the load resistor and warm-up time; a cold element reads as very high resistance, so the first minutes after power-up are meaningless." },
      { problem: "Humidity and alcohol dominate", solution: "Hydrogen is only one reducing gas: use the sensor as a relative indicator and keep a clean-air reference that is refreshed in the same conditions." },
    ],
    useCases: {
      realWorld: ["Battery-room ventilation hints", "Fuel-cell experiment monitoring"],
      industrial: ["Hydrogen leak trends", "Electrolyser benches"],
      iotProjects: ["Leak buzzer prototype", "Fuel-cell test rig"],
    },
    advantages: ["Cheap hydrogen indication", "Works with a single ADC pin"],
    limitations: ["Poor selectivity", "Needs burn-in", "Cannot measure concentration reliably"],
    calibration: "Clean-air zero only; quantitative calibration requires certified gas.",
    applications: ["Lead-acid battery room monitoring", "Fuel-cell lab demos"],
    alternatives: ["mq-4", "mq-9"],
    relatedSensors: ["mq-4", "mq-9"],
    tags: ["gas", "hydrogen", "mox"],
    safetyNotice: GAS_CAVEAT,
    verification: "estimated",
    sources: [NOTE],
    popularity: 26,
  }),

  sensor({
    name: "MICS-6814 Multi-Gas Sensor",
    slug: "mics-6814",
    model: "MICS-6814",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "amphenol",
    description:
      "Three independent MOx sensing elements on one die (NO₂, reducing gases and NH₃), giving a crude ability to separate oxidising from reducing pollution.",
    measures: ["NO₂ (oxidising gases)", "CO / ethanol / VOCs (reducing gases)", "NH₃ (ammonia)"],
    workingPrinciple:
      "Three separate sensing layers with individual heaters share a package. Each layer's resistance responds differently to oxidising (NO₂) and reducing (CO, NH₃) gases, so comparing the three channels allows a rough classification even though none is selective.",
    specs: {
      voltage: "5 V heater (3.3 V logic ok on breakouts)",
      current: "≈250 mA peak across the three heaters",
      range: "NO₂ 0.05–10 ppm, CO 1–1000 ppm, NH₃ 1–500 ppm (typical)",
      accuracy: "Not specified — relative response only",
      resolution: "Analog only",
      responseTime: "≈10–60 s",
      operatingTemperature: "−30 °C to 85 °C",
      protocol: ["Analog outputs", "I²C on the DFRobot breakout"],
      outputType: ["Analog voltage"],
    },
    specificationTable: [
      { label: "Channels", value: "3 (NO₂, reducing, NH₃)" },
      { label: "Heater voltage", value: "5 V" },
      { label: "Typical NO₂ range", value: "0.05–10 ppm" },
      { label: "Typical CO range", value: "1–1000 ppm" },
      { label: "Package", value: "11-pin 9.5 × 10 mm" },
    ],
    pinConfiguration: [
      { pin: "VCC", fn: "Heater", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "NO2", fn: "Oxidising channel", notes: "Analog" },
      { pin: "RED", fn: "Reducing channel", notes: "Analog" },
      { pin: "OX", fn: "NH₃ channel", notes: "Analog (label varies by board)" },
    ],
    wiringNotes:
      "Each channel needs its own load resistor; breakout boards include them. The pulses of the three heaters will disturb a nearby humidity sensor's readings by warming the air.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        notes:
          "The three channels are a fingerprint, not three calibrated meters: the ratios between them carry the useful information.",
        code: `const uint8_t CO_PIN   = A0;
const uint8_t NO2_PIN  = A1;
const uint8_t NH3_PIN  = A2;

void setup() {
  Serial.begin(115200);
  delay(30000);                 // micro-hotplate needs to stabilise
}

void loop() {
  int co  = analogRead(CO_PIN);
  int no2 = analogRead(NO2_PIN);
  int nh3 = analogRead(NH3_PIN);

  Serial.print("CO ");  Serial.print(co);
  Serial.print("  NO2 "); Serial.print(no2);
  Serial.print("  NH3 "); Serial.println(nh3);
  delay(1000);
}`,
      },
    ],
    internalTechnology: "Four independent tin-dioxide sensing layers (CO, NO₂, NH₃ and a reducing-gas channel) on one micro-hotplate die, each with its own heater and load resistor.",
    commonProblems: [
      { problem: "All three channels react to the same gas", solution: "That is the design: the three outputs form a fingerprint. Calibrate and compare ratios between channels instead of trusting absolute ppm values." },
      { problem: "The NO₂ channel reads near zero always", solution: "The oxidising-gas element has a much higher resistance and needs a different load resistor. Check the module's resistor values against the datasheet." },
    ],
    useCases: {
      realWorld: ["Urban air-quality nodes", "Vehicle exhaust experiments"],
      industrial: ["Stack and fume trends"],
      iotProjects: ["Multi-gas air-quality node", "Indoor/outdoor comparison"],
    },
    advantages: ["Three sensing chemistries in one part", "Can distinguish oxidising from reducing events", "Good for air-quality research prototypes"],
    limitations: [
      "Still not selective or calibrated",
      "Significant heater current for battery devices",
      "Needs weeks of burn-in and careful humidity compensation",
    ],
    calibration: "Per-channel clean-air baseline plus curve fitting against a reference instrument; otherwise treat output as trend data.",
    applications: ["Air-quality research", "City sensor nodes", "Ventilation control"],
    relatedSensors: ["sgp30", "mq-135", "sps30"],
    alternatives: ["sgp30", "mq-135"],
    tags: ["gas", "no2", "co", "nh3", "mox"],
    safetyNotice: GAS_CAVEAT,
    verification: "estimated",
    sources: [NOTE],
    popularity: 29,
  }),

  sensor({
    name: "SPS30 Particulate Matter Sensor",
    slug: "sps30",
    model: "SPS30",
    categorySlug: "gas-air-quality",
    manufacturerSlug: "sensirion",
    description:
      "Laser-scattering particulate sensor that reports PM1, PM2.5, PM4 and PM10 mass plus particle counts, with a long-life fan and UART or I²C output.",
    measures: ["PM1.0 / PM2.5 / PM4 / PM10 (µg/m³)", "Number concentration", "Typical particle size"],
    workingPrinciple:
      "A fan draws air past a laser beam; scattered light is measured at a known angle and the pulse heights are binned into size classes. Sensirion's algorithm converts counts into mass concentrations, and a self-cleaning mode spins the fan up to blow dust off the optics.",
    specs: {
      voltage: "4.5 V – 5.5 V",
      current: "≈60 mA during measurement",
      range: "0–1000 µg/m³ (mass), 0–3000 #/cm³",
      accuracy: "±10 % mass concentration (0–100 µg/m³)",
      resolution: "1 µg/m³",
      responseTime: "≈1 s measurement interval",
      operatingTemperature: "−10 °C to 60 °C",
      protocol: ["UART", "I²C (0x69)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "PM outputs", value: "PM1, PM2.5, PM4, PM10" },
      { label: "Mass accuracy", value: "±10 %" },
      { label: "Supply", value: "5 V, ≈60 mA" },
      { label: "Interface (selectable)", value: "UART or I²C" },
      { label: "Lifetime", value: "> 8 years continuous (vendor figure)" },
      { label: "Cleanable", value: "Yes — self-cleaning fan cycle" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "5 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "TX / SDA", fn: "UART TX or I²C data", notes: "Mode selected by SEL pin" },
      { pin: "RX / SCL", fn: "UART RX or I²C clock", notes: "Mode selected by SEL pin" },
      { pin: "SEL", fn: "Interface select", notes: "GND = UART, VDD = I²C" },
    ],
    wiringNotes:
      "Mount it with the airflow direction marked on the housing pointing up or along the duct. Its fan is the component that fails first in dusty installations — run the cleaning cycle regularly.",
    codeExamples: [
      {
        board: "Protocol sequence",
        language: "text",
        notes:
          "Shown as a protocol sequence because the framing (word + CRC per word) is where most implementations fail. Use the vendor library for production code.",
        code: `SPS30 over I2C (addr 0x69), 16-bit command + 16-bit data,
each data word followed by a CRC byte (poly 0x31, init 0xFF).

1  wake / probe          read 0x0000 status flag register
2  start measurement     0x0010  0x0300   (big-endian arguments)
3  wait until data ready read 0x0202 until the low byte reads 0x01
4  read measurement      0x0300, 60 bytes:
      4 floats MC 1.0, 2.5, 4.0, 10.0 ug/m3
      4 floats NC 0.5, 1.0, 2.5, 4.0 /cm3
      4 floats typical particle size (um)
5  stop measurement      0x0104
6  fan cleaning          0x5607`,
      },
    ],
    internalTechnology: "A laser scattering cell with a fan, photodiode and on-chip signal processing that outputs mass and number concentrations per PM bin over I²C or UART.",
    commonProblems: [
      { problem: "Fan error, no measurements", solution: "The fan needs a clean 5 V supply and the automatic cleaning interval enabled; read the status register for fan and laser faults." },
      { problem: "PM values are high in a clean room", solution: "The optical chamber collects dust over weeks. Run the fan-cleaning command and cross-check against a reference before trusting absolute numbers." },
    ],
    useCases: {
      realWorld: ["Indoor air-quality monitoring", "Wildfire smoke tracking"],
      industrial: ["Cleanroom particle trending", "Duct monitoring"],
      agriculture: ["Dust in grain stores"],
      iotProjects: ["PM2.5 dashboard", "Air-quality map node"],
    },
    advantages: ["Real laser particle counting, not a photo-diode guess", "Fan-assisted airflow gives repeatable results", "Reports size fractions separately"],
    limitations: ["Costs noticeably more than a PMS5003", "Needs 5 V and ~60 mA", "Fan bearing life limits long-term deployments"],
    calibration: "Factory calibrated against reference instruments; no field calibration offered.",
    applications: ["Indoor air-quality monitors", "HVAC filter monitoring", "Outdoor sensor networks"],
    relatedSensors: ["pms5003", "gp2y1010au0f", "sgp30"],
    alternatives: ["pms5003", "gp2y1010au0f"],
    tags: ["pm2.5", "particulate", "laser", "i2c", "uart"],
    verification: "estimated",
    sources: [NOTE],
    popularity: 44,
  }),
];
