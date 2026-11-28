import { ARDUINO_I2C, estPrice, img, sensor } from "./_helpers";

export const CLIMATE_SENSORS = [
  sensor({
    name: "DHT11 Temperature & Humidity Sensor",
    slug: "dht11",
    model: "DHT11",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "winsen",
    description:
      "Low-cost digital temperature and humidity sensor with 1 °C / 1 % resolution — adequate for teaching and rough indoor monitoring, not for precision work.",
    longDescription:
      "The DHT11 is the entry-level member of the DHT family. A capacitive humidity element and an NTC thermistor are read by an on-board 8-bit MCU that outputs a 40-bit digital frame over a single proprietary one-wire bus. Accuracy and sample rate are modest, but the price and simplicity make it the classic first sensor.",
    measures: ["Temperature", "Relative humidity"],
    workingPrinciple:
      "A capacitive humidity sensor changes capacitance with water vapour absorbed by its polymer layer; a negative temperature coefficient (NTC) thermistor changes resistance with temperature. An internal 8-bit microcontroller measures both, calibrates against factory-stored coefficients and serialises a 40-bit packet (16-bit humidity, 16-bit temperature, 8-bit checksum) at roughly 1 Hz.",
    internalTechnology: "Capacitive polymer humidity element + NTC thermistor + 8-bit calibration MCU, single-wire data.",
    specs: {
      voltage: "3.3 V – 5.5 V",
      current: "0.5 mA – 2.5 mA while measuring",
      range: "0–50 °C, 20–90 % RH (usable 20–80 % RH)",
      accuracy: "±2 °C, ±5 % RH",
      resolution: "1 °C, 1 % RH",
      responseTime: "≤ 10 s (63 % step response)",
      operatingTemperature: "0 °C to 50 °C",
      protocol: ["Single-wire proprietary (40-bit frame)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "3.3–5.5 V DC", source: "DHT11 datasheet" },
      { label: "Max current", value: "2.5 mA during conversion", source: "DHT11 datasheet" },
      { label: "Humidity range", value: "20–90 % RH", source: "DHT11 datasheet" },
      { label: "Humidity accuracy", value: "±5 % RH (25 °C)", source: "DHT11 datasheet" },
      { label: "Temperature range", value: "0–50 °C", source: "DHT11 datasheet" },
      { label: "Temperature accuracy", value: "±2 °C", source: "DHT11 datasheet" },
      { label: "Sampling period", value: "≥ 1 s (1 Hz)", source: "DHT11 datasheet" },
      { label: "Package", value: "4-pin single row, 2.54 mm pitch", source: "DHT11 datasheet" },
    ],
    pinConfiguration: [
      { pin: "1 — VCC", fn: "Power supply", notes: "3.3–5.5 V; add 100 nF decoupling close to the pin" },
      { pin: "2 — DATA", fn: "Bidirectional single-wire data", notes: "Needs a 4.7–10 kΩ pull-up to VCC" },
      { pin: "3 — NC", fn: "Not connected", notes: "Leave floating" },
      { pin: "4 — GND", fn: "Ground", notes: "Common ground with the microcontroller" },
    ],
    pinoutNotes:
      "Bare DHT11 sensors have 4 pins (NC is the third). The common 3-pin breakout board wires VCC/DATA/GND for you and includes the pull-up resistor and LED.",
    wiringNotes:
      "VCC → 3.3 V or 5 V, GND → GND, DATA → any digital GPIO with a 4.7 kΩ pull-up to VCC (the breakout already has one). Keep the cable under ~1 m; longer cables need a lower pull-up value and slower timing.",
    compatibleBoards: ["Arduino UNO", "Arduino Nano", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi Pico", "Raspberry Pi"],
    connectionTutorial:
      "1. Connect VCC and GND to the board.\n2. Connect DATA to GPIO 2 with a 10 kΩ pull-up if you use a bare sensor.\n3. Install the Adafruit DHT sensor library (it auto-installs Adafruit Unified Sensor).\n4. Wait at least 1–2 s after power-up before the first read; then read at no more than 1 Hz.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `#include "DHT.h"\n\n#define DHTPIN 2\n#define DHTTYPE DHT11\nDHT dht(DHTPIN, DHTTYPE);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n}\n\nvoid loop() {\n  float h = dht.readHumidity();\n  float t = dht.readTemperature();\n  if (isnan(h) || isnan(t)) {\n    Serial.println("DHT11 read failed");\n  } else {\n    Serial.print("Temp: "); Serial.print(t); Serial.print(" C  ");\n    Serial.print("Humidity: "); Serial.print(h); Serial.println(" %");\n  }\n  delay(2000); // DHT11 needs >= 1 s between reads\n}`,
        notes: "Requires the Adafruit DHT sensor library. Reading faster than 1 Hz returns NaN.",
      },
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include "DHT.h"\n\n#define DHTPIN 4          // GPIO4\n#define DHTTYPE DHT11\nDHT dht(DHTPIN, DHTTYPE);\n\nvoid setup() {\n  Serial.begin(115200);\n  dht.begin();\n}\n\nvoid loop() {\n  float t = dht.readTemperature();\n  float h = dht.readHumidity();\n  if (!isnan(t) && !isnan(h)) {\n    Serial.printf("Temp %.1f C  Humidity %.0f %%\\n", t, h);\n  }\n  delay(2000);\n}`,
        notes: "ESP32 is 3.3 V logic — power the sensor from 3V3, not 5 V, when the data line goes straight to a GPIO.",
      },
    ],
    advantages: [
      "Very low cost and widely available",
      "Calibrated digital output — no ADC needed",
      "Simple 3-wire connection with a breakout board",
      "Low power consumption",
    ],
    limitations: [
      "±2 °C / ±5 % RH accuracy is poor for anything but trends",
      "Cannot measure below 0 °C or above 50 °C",
      "Maximum 1 Hz sampling; readings are stale for fast control loops",
      "Proprietary single-wire timing is sensitive to cable length and interrupts",
    ],
    calibration:
      "The DHT11 is factory-calibrated; there is no user calibration procedure. Treat readings as indicative and compare against a reference thermometer if accuracy matters.",
    commonProblems: [
      {
        problem: "Reads return NaN / checksum error",
        solution: "Read no faster than once per second, use a 4.7–10 kΩ pull-up, and keep the data wire short.",
      },
      {
        problem: "Humidity always 99 %",
        solution: "Condensation or a damaged sensor — dry it, avoid placing it in condensing environments, replace if persistent.",
      },
    ],
    useCases: {
      realWorld: ["Room condition displays", "Greenhouse hobby monitoring", "Server-room temperature logging"],
      homeAutomation: ["Thermostat experiments", "Humidity-triggered fan control"],
      agriculture: ["Basic greenhouse monitoring (short term)"],
      iotProjects: ["First ESP32 weather station", "Classroom sensor labs"],
    },
    applications: ["Indoor climate logging", "Education", "Hobby weather stations"],
    datasheetUrl: "https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf",
    manufacturerUrl: "https://www.winsen-sensor.com",
    pricing: estPrice([110, 180], [1.0, 1.8], {
      sellers: [{ name: "RoboticsBD (catalog range)", url: "https://www.roboticsbd.com", price: 130 }],
    }),
    alternatives: ["dht22", "bme280", "sht31"],
    relatedSensors: ["dht22", "ds18b20"],
    tags: ["temperature", "humidity", "dht", "beginner"],
    images: [img("/images/sensors/dht22.jpg", "DHT11-class temperature and humidity sensor module")],
    faqs: [
      {
        question: "Is DHT11 interchangeable with DHT22?",
        answer:
          "The wiring and protocol are similar but the electrical specs and accuracy differ. DHT22 works from 3.3–6 V, reads −40 to 80 °C at ±0.5 °C and 0–100 % RH. Code must use DHT22 as the sensor type.",
      },
      {
        question: "Can I run DHT11 on 3.3 V?",
        answer: "Yes, 3.3 V is within the 3.3–5.5 V range and is the safer choice with 3.3 V MCUs such as the ESP32.",
      },
    ],
    sources: [
      { label: "DHT11 datasheet (Aosong, translated)", url: "https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf" },
      { label: "Adafruit DHT library documentation", url: "https://learn.adafruit.com/dht" },
    ],
    popularity: 86,
    featured: false,
  }),

  sensor({
    name: "DHT22 / AM2302 Temperature & Humidity Sensor",
    slug: "dht22",
    model: "DHT22 / AM2302",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "winsen",
    description:
      "Digital temperature and humidity sensor covering −40 to 80 °C and 0–100 % RH with ±0.5 °C and ±2 % RH typical accuracy.",
    longDescription:
      "The DHT22 (also sold as AM2302) is the improved DHT with a wider range and roughly four times the accuracy of the DHT11. It uses the same single-wire signalling, so it is a drop-in upgrade in wiring while offering 0.1 °C and 0.1 % resolution and a 2 s conversion time.",
    measures: ["Temperature", "Relative humidity", "Dew point (derived)"],
    workingPrinciple:
      "A capacitive humidity element and an NTC thermistor are sampled by an internal MCU. Each conversion produces 40 bits (16-bit RH, 16-bit temperature, 8-bit checksum) sent over one bidirectional data line. Two-second conversions limit the update rate to about 0.5 Hz.",
    internalTechnology: "Capacitive polymer humidity sensor, NTC thermistor, calibrated 8-bit MCU, 1-wire output.",
    specs: {
      voltage: "3.3 V – 6.0 V",
      current: "1.0 mA – 1.5 mA during conversion",
      range: "−40 to 80 °C, 0–100 % RH",
      accuracy: "±0.5 °C, ±2 % RH (typ.), ±5 % RH worst case",
      resolution: "0.1 °C, 0.1 % RH",
      responseTime: "≈ 5 s (temperature), 10 s (humidity, 63 %)",
      operatingTemperature: "−40 °C to 80 °C",
      protocol: ["Single-wire proprietary (40-bit frame)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "3.3–6.0 V DC", source: "AM2302 datasheet" },
      { label: "Current (measuring)", value: "1.5 mA max", source: "AM2302 datasheet" },
      { label: "Humidity range / accuracy", value: "0–100 % RH, ±2 % RH", source: "AM2302 datasheet" },
      { label: "Temperature range / accuracy", value: "−40–80 °C, ±0.5 °C", source: "AM2302 datasheet" },
      { label: "Resolution", value: "0.1 °C / 0.1 % RH", source: "AM2302 datasheet" },
      { label: "Sampling period", value: "2 s average", source: "AM2302 datasheet" },
      { label: "Long-term drift", value: "< 0.5 % RH / year typical", source: "AM2302 datasheet" },
      { label: "Dimensions", value: "15.1 × 25 × 7.7 mm", source: "AM2302 datasheet" },
    ],
    pinConfiguration: [
      { pin: "1 — VDD", fn: "Power", notes: "3.3–6 V; decouple with 100 nF" },
      { pin: "2 — SDA", fn: "Single-wire data", notes: "4.7–10 kΩ pull-up to VDD" },
      { pin: "3 — NC", fn: "Not connected", notes: "—" },
      { pin: "4 — GND", fn: "Ground", notes: "Must share ground with the MCU" },
    ],
    pinoutNotes:
      "Pin 1 is marked with a square pad or notch. On 3-pin breakouts the order is usually VCC–DATA–GND, but always check the silkscreen: reversing VCC/GND destroys the sensor.",
    wiringNotes:
      "Use 3.3 V for ESP32 and 5 V for a 5 V Arduino. Data goes to any GPIO with a 4.7–10 kΩ pull-up. For cable runs over 1 m, lower the pull-up to 4.7 kΩ and avoid running the data line parallel to mains wiring.",
    compatibleBoards: ["Arduino UNO", "Arduino Nano", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi", "Raspberry Pi Pico"],
    connectionTutorial:
      "VCC → 3V3, GND → GND, DATA → GPIO 4 (ESP32) or D2 (UNO) with a 10 kΩ pull-up. Install 'DHT sensor library' by Adafruit. Wait 2 s after boot, then read every 2 s. If readings fail, check the pull-up and power supply noise.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `#include "DHT.h"\n#define DHTPIN 2\n#define DHTTYPE DHT22\nDHT dht(DHTPIN, DHTTYPE);\n\nvoid setup() { Serial.begin(9600); dht.begin(); }\n\nvoid loop() {\n  float t = dht.readTemperature();\n  float h = dht.readHumidity();\n  float hic = dht.computeHeatIndex(t, h, false);\n  if (isnan(t) || isnan(h)) { Serial.println("Read error"); }\n  else {\n    Serial.print(t); Serial.print(" C, ");\n    Serial.print(h); Serial.print(" %RH, heat index ");\n    Serial.print(hic); Serial.println(" C");\n  }\n  delay(2000);\n}`,
      },
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include "DHT.h"\nDHT dht(4, DHT22);\n\nvoid setup() {\n  Serial.begin(115200);\n  dht.begin();\n}\n\nvoid loop() {\n  float t = dht.readTemperature();\n  float h = dht.readHumidity();\n  if (isnan(t) || isnan(h)) {\n    Serial.println("DHT22 read failed - check pull-up");\n  } else {\n    Serial.printf("T=%.1fC RH=%.0f%%\\n", t, h);\n  }\n  delay(2000);\n}`,
      },
      {
        board: "Raspberry Pi (Python)",
        language: "python",
        code: `import adafruit_dht\nimport board\n\nsensor = adafruit_dht.DHT22(board.D4)\ntry:\n    temperature = sensor.temperature\n    humidity = sensor.humidity\n    print(f"{temperature:.1f} C, {humidity:.0f} %RH")\nexcept RuntimeError as e:\n    print("Read failed:", e)\nfinally:\n    sensor.exit()`,
        notes: "Requires adafruit-circuitpython-dht and libgpiod2. Reads can raise RuntimeError; retry after 2 s.",
      },
    ],
    advantages: [
      "Wide temperature range including below freezing",
      "0.1 °C / 0.1 % resolution with ±0.5 °C typical accuracy",
      "Same wiring as the cheaper DHT11",
      "Calibrated digital output and low cost",
    ],
    limitations: [
      "Only ~0.5 Hz update rate",
      "Not suitable for condensing or long-term outdoor exposure without a shield",
      "Single-source proprietary protocol with no bus addressing",
      "±2 % RH accuracy drifts with age",
    ],
    calibration:
      "Factory calibrated. For long-term installations, compare against a reference hygrometer annually and log the offset; replace the sensor if humidity error exceeds 5 %.",
    commonProblems: [
      { problem: "Incorrect first reading", solution: "Discard the first reading after power-up; the sensor needs one full conversion cycle." },
      { problem: "Reading fails intermittently with long wires", solution: "Use a lower pull-up (4.7 kΩ), add a 100 nF capacitor at VCC/GND, and shorten the cable." },
      { problem: "Sensor gets warm", solution: "Repeated fast polling heats the element. Poll every 2 s or less." },
    ],
    useCases: {
      realWorld: ["Weather stations", "HVAC monitoring", "Cold-chain logging", "Mushroom / greenhouse cultivation"],
      homeAutomation: ["Smart thermostat", "Bathroom fan humidity control", "Plant care"],
      agriculture: ["Greenhouse and poly-tunnel climate", "Poultry shed monitoring"],
      industrial: ["Non-critical environmental logging"],
      iotProjects: ["ESP32 weather station with Blynk/ThingSpeak", "Home Assistant sensor node"],
    },
    applications: ["Environmental monitoring", "HVAC", "Agriculture", "Weather stations"],
    datasheetUrl: "https://www.sparkfun.com/datasheets/Sensors/Temperature/DHT22.pdf",
    manufacturerUrl: "https://www.winsen-sensor.com",
    pricing: estPrice([210, 320], [2.0, 2.9], {
      sellers: [
        { name: "RoboticsBD (catalog range)", url: "https://www.roboticsbd.com", price: 250 },
        { name: "TechShopBD (catalog range)", url: "https://techshopbd.com", price: 260 },
      ],
    }),
    alternatives: ["dht11", "sht31", "bme280"],
    relatedSensors: ["dht11", "sht31", "bme280"],
    tags: ["temperature", "humidity", "dht22", "weather", "popular"],
    images: [img("/images/sensors/dht22.jpg", "DHT22 / AM2302 temperature and humidity sensor module with 3-pin header")],
    faqs: [
      { question: "DHT22 or BME280?", answer: "BME280 is more accurate, faster and adds pressure, but costs more and needs I²C. DHT22 wins on price and simplicity for single-point readings." },
      { question: "How long can the cable be?", answer: "Officially under 1 m at 3.3 V. Beyond that use a lower pull-up, twisted pair and keep away from switching noise. For long runs use an I²C sensor or RS-485 transducer." },
    ],
    sources: [
      { label: "AM2302/DHT22 datasheet (Aosong)", url: "https://www.sparkfun.com/datasheets/Sensors/Temperature/DHT22.pdf" },
      { label: "Adafruit DHT tutorial", url: "https://learn.adafruit.com/dht" },
    ],
    popularity: 98,
    featured: true,
  }),

  sensor({
    name: "DS18B20 Waterproof Temperature Probe",
    slug: "ds18b20",
    model: "DS18B20",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "analog-devices",
    description:
      "1-Wire digital temperature sensor in a waterproof stainless probe, −55 to +125 °C at ±0.5 °C, unique 64-bit address per device.",
    longDescription:
      "The DS18B20 is the workhorse of digital temperature sensing. Each device carries a factory-programmed 64-bit ROM address, so many sensors share one data pin, which makes it ideal for multi-point monitoring of tanks, soil, pipes and cold rooms. The waterproof probe version is potted in stainless steel with a 1 m cable.",
    measures: ["Temperature"],
    workingPrinciple:
      "The die contains a band-gap temperature sensor whose voltage is compared against a reference; the result is digitised by a 9–12 bit delta-sigma ADC and stored in a scratchpad register. Communication uses the 1-Wire bus, where a single wire carries power (parasitic mode) and data with strict reset/presence/write/read time slots.",
    internalTechnology: "Band-gap temperature sensor, 12-bit ADC, 1-Wire interface and 64-bit ROM ID.",
    specs: {
      voltage: "3.0 V – 5.5 V",
      current: "1 mA active, 1 µA standby",
      range: "−55 °C to +125 °C",
      accuracy: "±0.5 °C from −10 to +85 °C, ±2 °C outside",
      resolution: "9–12 bit programmable (0.5 to 0.0625 °C)",
      responseTime: "750 ms at 12-bit resolution",
      operatingTemperature: "−55 °C to +125 °C (probe cable rated lower, typically 100 °C)",
      protocol: ["1-Wire"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "3.0–5.5 V", source: "DS18B20 datasheet" },
      { label: "Temperature range", value: "−55 to +125 °C", source: "DS18B20 datasheet" },
      { label: "Accuracy", value: "±0.5 °C (−10 to +85 °C)", source: "DS18B20 datasheet" },
      { label: "Resolution", value: "9–12 bit, 0.0625 °C at 12 bit", source: "DS18B20 datasheet" },
      { label: "Conversion time", value: "93.75 ms (9 bit) – 750 ms (12 bit)", source: "DS18B20 datasheet" },
      { label: "Bus devices", value: "Up to 127 on one 1-Wire bus", source: "DS18B20 datasheet" },
      { label: "Probe cable", value: "1 m PVC (waterproof probe variant)", source: "Vendor specification" },
    ],
    pinConfiguration: [
      { pin: "1 — GND (black)", fn: "Ground", notes: "Probe wire colour varies: check vendor sheet" },
      { pin: "2 — DQ (yellow/white)", fn: "1-Wire data", notes: "4.7 kΩ pull-up to VDD" },
      { pin: "3 — VDD (red)", fn: "Power", notes: "3.0–5.5 V; not needed in parasitic mode" },
    ],
    pinoutNotes:
      "TO-92 packages show the flat face with GND–DQ–VDD left to right. Ready-made probes use red = VDD, black = GND, yellow/white = data, but colour codes are not standardised — verify with a datasheet or continuity test before powering.",
    wiringNotes:
      "Connect DQ to the GPIO with a 4.7 kΩ pull-up to 3.3 V. Power from 3.3 V for ESP32. For long cable runs use a lower pull-up (2.2–4.7 kΩ) and a twisted pair for data/GND; avoid star topology above ~10 m.",
    compatibleBoards: ["Arduino UNO", "Arduino Nano", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi", "Raspberry Pi Pico", "STM32"],
    connectionTutorial:
      "1. Wire red → 3V3, black → GND, yellow → GPIO 4.\n2. Add a 4.7 kΩ resistor between data and 3V3.\n3. Install OneWire and DallasTemperature libraries.\n4. Scan for the 64-bit address with a bus scan sketch and store it.\n5. Request temperatures asynchronously (setWaitForConversion(false)) if you poll many probes.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `#include <OneWire.h>\n#include <DallasTemperature.h>\n\nOneWire oneWire(2);\nDallasTemperature sensors(&oneWire);\n\nvoid setup() {\n  Serial.begin(9600);\n  sensors.begin();\n  Serial.print("Found "); Serial.print(sensors.getDeviceCount()); Serial.println(" probe(s)");\n}\n\nvoid loop() {\n  sensors.requestTemperatures();\n  float c = sensors.getTempCByIndex(0);\n  if (c == DEVICE_DISCONNECTED_C) Serial.println("Probe disconnected");\n  else { Serial.print(c); Serial.println(" C"); }\n  delay(1000);\n}`,
      },
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <OneWire.h>\n#include <DallasTemperature.h>\n\nOneWire oneWire(4);\nDallasTemperature sensors(&oneWire);\n\nvoid setup() { Serial.begin(115200); sensors.begin(); }\n\nvoid loop() {\n  sensors.requestTemperatures();\n  Serial.printf("Probe 1: %.2f C\\n", sensors.getTempCByIndex(0));\n  delay(2000);\n}`,
      },
      {
        board: "Raspberry Pi (Python)",
        language: "python",
        code: `# Enable 1-Wire: add dtoverlay=w1-gpio to /boot/firmware/config.txt, then reboot.\nfrom glob import glob\nfrom time import sleep\n\nbase = "/sys/bus/w1/devices/"\ndevice = glob(base + "28-*")[0] + "/w1_slave"\n\nwhile True:\n    lines = open(device).read().splitlines()\n    if lines[0].strip().endswith("YES"):\n        temp_c = int(lines[1].split("t=")[1]) / 1000\n        print(f"{temp_c:.2f} C")\n    sleep(2)`,
        notes: "Uses the kernel w1-gpio driver — no library required for a single probe.",
      },
    ],
    advantages: [
      "Multiple probes share one GPIO via unique ROM addresses",
      "Wide −55 to +125 °C range with ±0.5 °C accuracy",
      "Waterproof probe variants for liquids and soil",
      "Parasitic power mode reduces wiring to two wires",
    ],
    limitations: [
      "750 ms conversion at 12-bit limits sample rate",
      "1-Wire timing is sensitive to long cables and interrupt-heavy code",
      "Counterfeit probes are common — accuracy may not match the datasheet",
      "Not suitable for fast thermal transients",
    ],
    calibration:
      "Factory calibrated to ±0.5 °C. For better than ±0.5 °C, calibrate each probe in an ice bath (0 °C) and against a reference thermometer, then apply a per-device offset in software using the ROM address as key.",
    commonProblems: [
      { problem: "getTempCByIndex() returns −127", solution: "Bus error: missing pull-up, wrong pin, or insufficient power. Check wiring and add a 4.7 kΩ pull-up." },
      { problem: "Only one of several probes detected", solution: "Star topology or long cables corrupt 1-Wire signals; use a daisy-chain bus and shorter stubs." },
      { problem: "Readings 2–3 °C high", solution: "Self-heating from frequent conversions or a counterfeit sensor. Increase the interval and calibrate." },
    ],
    useCases: {
      realWorld: ["Aquarium and hydroponic water temperature", "Cold-chain and refrigeration logging", "Industrial process monitoring (non-critical)", "Soil temperature profiles"],
      homeAutomation: ["Hot water tank temperature", "Underfloor heating control"],
      agriculture: ["Soil temperature for germination models", "Greenhouse heating control"],
      industrial: ["Compressor and pipe temperature monitoring"],
      iotProjects: ["Multi-zone temperature logger", "Solar water heater controller"],
    },
    applications: ["Liquid temperature", "Soil temperature", "HVAC", "Cold chain"],
    datasheetUrl: "https://www.analog.com/media/en/technical-documentation/data-sheets/DS18B20.pdf",
    manufacturerUrl: "https://www.analog.com/en/products/ds18b20.html",
    pricing: estPrice([130, 250], [1.2, 2.5], {
      sellers: [{ name: "RoboticsBD (catalog range)", url: "https://www.roboticsbd.com", price: 180 }],
    }),
    alternatives: ["dht22", "sht31", "pt100-rtd"],
    relatedSensors: ["dht22", "bme280", "pt100-rtd"],
    tags: ["temperature", "1-wire", "waterproof", "probe", "popular"],
    images: [img("/images/sensors/ds18b20.jpg", "DS18B20 waterproof stainless steel temperature probe")],
    faqs: [
      { question: "Can I power DS18B20 parasitically?", answer: "Yes, but strong pull-ups and MOSFET switching are required during conversion. For reliable operation use three wires (VDD, GND, DQ)." },
      { question: "How many probes on one bus?", answer: "Theoretically 127 addresses; practically keep it under ~20 with short cable runs and a 2.2–4.7 kΩ pull-up." },
    ],
    sources: [
      { label: "Maxim DS18B20 datasheet", url: "https://www.analog.com/media/en/technical-documentation/data-sheets/DS18B20.pdf" },
      { label: "Raspberry Pi 1-Wire documentation", url: "https://www.raspberrypi.com/documentation/computers/raspberry-pi.html" },
    ],
    popularity: 94,
    featured: true,
  }),

  sensor({
    name: "SHT31 Temperature & Humidity Sensor",
    slug: "sht31",
    model: "SHT31-DIS",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "sensirion",
    description:
      "High-accuracy I²C temperature and humidity sensor: ±0.3 °C and ±2 % RH, 16-bit output, with a PTFE filter membrane option.",
    longDescription:
      "The SHT3x family is Sensirion's calibrated digital humidity and temperature platform. It offers better accuracy, faster conversion and a proper I²C interface compared with DHT sensors, and the DFN package is available on cheap breakout boards. The SHT31 is a common choice for weather stations and HVAC monitoring.",
    measures: ["Temperature", "Relative humidity", "Dew point (derived)"],
    workingPrinciple:
      "A capacitive humidity sensor and a band-gap temperature sensor are sampled by an on-chip ADC. The chip applies factory calibration coefficients stored in OTP memory and returns 16-bit results over I²C with a CRC checksum per word. Measurement commands select repeatability (low/medium/high) and clock stretching or not.",
    internalTechnology: "CMOSens® monolithic sensor with capacitive polymer humidity element, band-gap temperature sensor, 16-bit ADC, I²C.",
    specs: {
      voltage: "2.4 V – 5.5 V",
      current: "600 µA during measurement, 0.2 µA idle",
      range: "−40 to 125 °C, 0–100 % RH",
      accuracy: "±0.3 °C, ±2 % RH (typ.)",
      resolution: "0.015 °C, 0.01 % RH (16-bit)",
      responseTime: "8 s (humidity, τ63 %)",
      operatingTemperature: "−40 °C to 125 °C",
      protocol: ["I²C (0x44 or 0x45)"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "2.4–5.5 V", source: "SHT3x datasheet" },
      { label: "Average current", value: "600 µA (high repeatability)", source: "SHT3x datasheet" },
      { label: "Humidity accuracy", value: "±2 % RH", source: "SHT3x datasheet" },
      { label: "Temperature accuracy", value: "±0.3 °C (0–90 °C)", source: "SHT3x datasheet" },
      { label: "I²C address", value: "0x44 (ADDR low) / 0x45 (ADDR high)", source: "SHT3x datasheet" },
      { label: "Measurement time", value: "2.5 ms (low) – 15 ms (high repeatability)", source: "SHT3x datasheet" },
      { label: "Package", value: "DFN-8 2.5 × 2.5 mm", source: "SHT3x datasheet" },
    ],
    pinConfiguration: [
      { pin: "VDD", fn: "Power", notes: "Decouple 100 nF + 1 µF" },
      { pin: "VSS", fn: "Ground", notes: "—" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up 4.7–10 kΩ to VDD" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up 4.7–10 kΩ" },
      { pin: "ADDR", fn: "Address select", notes: "GND = 0x44, VDD = 0x45" },
      { pin: "ALERT", fn: "Programmable alert output", notes: "Optional, open-drain" },
      { pin: "nRESET", fn: "Reset (active low)", notes: "Optional" },
    ],
    pinoutNotes:
      "Breakout boards usually expose VIN, GND, SDA, SCL (and sometimes ADDR). The bare DFN package must not be hand-soldered without hot air or reflow.",
    wiringNotes: `I²C wiring: ${ARDUINO_I2C}. Use 3.3 V logic on ESP32 — the sensor tolerates 5 V supply but the I²C pins follow VDD, so power it from 3.3 V for 3.3 V MCUs. Keep SDA/SCL short (< 50 cm) or use a bus extender.`,
    compatibleBoards: ["Arduino UNO", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi", "Raspberry Pi Pico", "STM32"],
    connectionTutorial:
      "1. Connect VIN/VDD to 3V3, GND to GND, SDA/SCL to the I²C pins.\n2. Run an I²C scanner to confirm 0x44 or 0x45.\n3. Install the Adafruit SHT31 library and open the basic example.\n4. Compare the first readings against a reference; enable the heater briefly if humidity reads stuck at 100 % after condensation.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `#include <Wire.h>\n#include "Adafruit_SHT31.h"\n\nAdafruit_SHT31 sht31 = Adafruit_SHT31();\n\nvoid setup() {\n  Serial.begin(9600);\n  if (!sht31.begin(0x44)) { Serial.println("SHT31 not found"); while (1) delay(10); }\n}\n\nvoid loop() {\n  Serial.print("T="); Serial.print(sht31.readTemperature());\n  Serial.print(" C  RH="); Serial.print(sht31.readHumidity());\n  Serial.println(" %");\n  delay(2000);\n}`,
      },
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>\n#include "Adafruit_SHT31.h"\n\nAdafruit_SHT31 sht = Adafruit_SHT31();\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(21, 22);           // SDA, SCL\n  if (!sht.begin(0x44)) Serial.println("SHT31 init failed");\n}\n\nvoid loop() {\n  float t = sht.readTemperature();\n  float h = sht.readHumidity();\n  if (!isnan(t)) Serial.printf("T=%.2f C  RH=%.1f %%\\n", t, h);\n  delay(5000);\n}`,
      },
    ],
    advantages: [
      "±0.3 °C / ±2 % RH accuracy with factory calibration",
      "Fast measurement (down to 2.5 ms)",
      "Optional on-chip heater for condensation recovery",
      "CRC-protected I²C transfer and two selectable addresses",
    ],
    limitations: [
      "More expensive than DHT sensors",
      "Needs I²C pull-ups and careful PCB layout; not breadboard-friendly in bare DFN form",
      "Humidity readings affected by PCB thermal mass when self-heated",
      "Not rated for condensing conditions without a filter membrane",
    ],
    calibration:
      "No routine calibration required. The sensor is factory-calibrated; for regulated applications recalibrate at a certified lab or compare against a reference hygrometer and store the offset in the device firmware.",
    commonProblems: [
      {
        problem: "I²C scanner shows no device",
        solution: "Check pull-ups, ADDR wiring and that the breakout has a regulator/level shifter if powering from 5 V.",
      },
      { problem: "Humidity stuck at 100 %", solution: "Condensation on the sensing element. Run the on-chip heater for a few seconds, then re-measure." },
    ],
    useCases: {
      realWorld: ["HVAC and building management", "Weather stations", "Greenhouse climate control", "Museum and archive monitoring"],
      homeAutomation: ["Precision thermostat", "Ventilation control by enthalpy"],
      agriculture: ["Greenhouse VPD calculation"],
      industrial: ["Cleanroom and lab logging"],
      iotProjects: ["LoRa weather node", "Indoor air-quality station"],
    },
    applications: ["HVAC", "Meteorology", "Cleanrooms", "Agriculture"],
    datasheetUrl: "https://sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf",
    manufacturerUrl: "https://sensirion.com/products/catalog/SHT31-DIS-B/",
    pricing: estPrice([550, 900], [4.5, 8.0]),
    alternatives: ["dht22", "bme280", "sht31"],
    relatedSensors: ["bme280", "dht22"],
    tags: ["temperature", "humidity", "i2c", "high-accuracy"],
    images: [img("/images/sensors/bme280.jpg", "SHT31-class I²C humidity and temperature breakout board")],
    faqs: [{ question: "SHT31 vs SHT30?", answer: "Same silicon family; SHT30 is ±0.3 °C/±3 % RH, SHT31 ±0.3 °C/±2 % RH, SHT35 ±0.2 °C/±1.5 % RH. Protocol and pinout are identical." }],
    sources: [
      { label: "Sensirion SHT3x datasheet", url: "https://sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf" },
      { label: "Adafruit SHT31 guide", url: "https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout" },
    ],
    popularity: 78,
    featured: false,
  }),

  sensor({
    name: "BME280 Temperature, Humidity & Pressure Sensor",
    slug: "bme280",
    model: "BME280",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "bosch-sensortec",
    description:
      "Three-in-one I²C/SPI sensor for temperature, relative humidity and barometric pressure with altitude estimation.",
    longDescription:
      "The BME280 combines Bosch's proven pressure die with a humidity element. It is the default choice for weather stations because one chip provides everything needed for altitude and dew point. Note it is a 3.3 V (1.71–3.6 V) device: breakout boards with a regulator and level shifter tolerate 5 V, bare modules do not.",
    measures: ["Temperature", "Relative humidity", "Barometric pressure", "Altitude (derived)"],
    workingPrinciple:
      "Piezoresistive pressure sensing uses a silicon membrane whose resistance changes with deflection, read by a 20-bit ADC. Humidity is measured by a capacitive polymer layer and temperature by a band-gap sensor. Factory calibration coefficients are applied in the driver. The chip supports forced and normal modes with configurable oversampling and IIR filtering.",
    internalTechnology: "MEMS piezoresistive pressure die, capacitive humidity layer, band-gap temperature sensor, 20-bit ADC, I²C/SPI.",
    specs: {
      voltage: "1.71 V – 3.6 V (3.3 V nominal)",
      current: "0.1 mA typical (0.35 mA during humidity measurement)",
      range: "−40 to 85 °C, 0–100 % RH, 300–1100 hPa",
      accuracy: "±1 °C, ±3 % RH, ±1 hPa",
      resolution: "0.01 °C, 0.008 % RH, 0.2 Pa",
      responseTime: "≈ 1 s (pressure), 8 s (humidity)",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x76/0x77)", "SPI"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "1.71–3.6 V", source: "BME280 datasheet" },
      { label: "Pressure range", value: "300–1100 hPa", source: "BME280 datasheet" },
      { label: "Pressure accuracy", value: "±1 hPa (0–65 °C)", source: "BME280 datasheet" },
      { label: "Humidity accuracy", value: "±3 % RH", source: "BME280 datasheet" },
      { label: "Temperature accuracy", value: "±1 °C (0–65 °C)", source: "BME280 datasheet" },
      { label: "I²C addresses", value: "0x76 (SDO low) / 0x77 (SDO high)", source: "BME280 datasheet" },
      { label: "Max I²C clock", value: "3.4 MHz (high-speed mode)", source: "BME280 datasheet" },
      { label: "Package", value: "8-pin LGA 2.5 × 2.5 × 0.93 mm", source: "BME280 datasheet" },
    ],
    pinConfiguration: [
      { pin: "VIN / VDD", fn: "Power", notes: "1.71–3.6 V on the bare chip; 5 V tolerant only on regulated breakouts" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SCL / SCK", fn: "I²C clock / SPI clock", notes: "Pull-up on I²C" },
      { pin: "SDA / SDI", fn: "I²C data / SPI MOSI", notes: "Pull-up on I²C" },
      { pin: "SDO", fn: "SPI MISO / I²C address select", notes: "Low = 0x76, high = 0x77" },
      { pin: "CSB", fn: "Chip select", notes: "High = I²C mode, low = SPI" },
    ],
    pinoutNotes:
      "Most GY-BME280 breakouts label pins VIN, GND, SCL, SDA, CSB, SDO. The CSB pin must be high for I²C. Some cheap boards are actually BMP280 (no humidity) — check the chip marking.",
    wiringNotes: `I²C: VIN → 3V3, GND → GND, SDA/SCL to the bus (${ARDUINO_I2C}), CSB left high. Use 3.3 V to keep logic levels safe on ESP32.`,
    compatibleBoards: ["Arduino UNO", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi", "Raspberry Pi Pico", "STM32", "Teensy"],
    connectionTutorial:
      "1. Wire VIN/GND/SDA/SCL and tie CSB high.\n2. Scan I²C to find 0x76 or 0x77.\n3. Use Adafruit_BME280 (or Bosch's BSEC/BME280 driver).\n4. Read pressure and convert to altitude with the barometric formula; sea-level pressure reference matters for accuracy.\n5. Average several samples for stable altitude readings.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `#include <Wire.h>\n#include <Adafruit_Sensor.h>\n#include <Adafruit_BME280.h>\n\nAdafruit_BME280 bme;\n\nvoid setup() {\n  Serial.begin(9600);\n  if (!bme.begin(0x76)) { Serial.println("BME280 not found"); while (1); }\n}\n\nvoid loop() {\n  Serial.print("T="); Serial.print(bme.readTemperature());\n  Serial.print(" C, P="); Serial.print(bme.readPressure() / 100.0F);\n  Serial.print(" hPa, RH="); Serial.print(bme.readHumidity());\n  Serial.print(" %, Alt="); Serial.print(bme.readAltitude(1013.25));\n  Serial.println(" m");\n  delay(2000);\n}`,
      },
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>\n#include <Adafruit_BME280.h>\n\nAdafruit_BME280 bme;\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(21, 22);\n  if (!bme.begin(0x76)) { Serial.println("BME280 init failed"); }\n  bme.setSampling(Adafruit_BME280::MODE_NORMAL,\n                  Adafruit_BME280::SAMPLING_X2,  // temperature\n                  Adafruit_BME280::SAMPLING_X16, // pressure\n                  Adafruit_BME280::SAMPLING_X1,  // humidity\n                  Adafruit_BME280::FILTER_X16,\n                  Adafruit_BME280::STANDBY_MS_500);\n}\n\nvoid loop() {\n  Serial.printf("%.2f C  %.2f hPa  %.1f %%RH\\n",\n    bme.readTemperature(), bme.readPressure() / 100.0f, bme.readHumidity());\n  delay(5000);\n}`,
      },
      {
        board: "Raspberry Pi (Python)",
        language: "python",
        code: `import time\nimport board\nimport busio\nimport adafruit_bme280.basic as adafruit_bme280\n\ni2c = busio.I2C(board.SCL, board.SDA)\nbme280 = adafruit_bme280.AdafruitBME280_I2C(i2c, address=0x76)\nbme280.sea_level_pressure = 1013.25\n\nwhile True:\n    print(f"{bme280.temperature:.1f} C  {bme280.pressure:.1f} hPa  "\n          f"{bme280.humidity:.1f} %  {bme280.altitude:.1f} m")\n    time.sleep(5)`,
      },
    ],
    advantages: [
      "Three measurements in one package",
      "High-resolution 20-bit pressure enables altitude estimation",
      "Wide supply range and both I²C and SPI",
      "Well supported by Adafruit, Bosch and community libraries",
    ],
    limitations: [
      "3.3 V device — 5 V supply damages the bare sensor",
      "Humidity accuracy (±3 %) is modest for meteorological use",
      "Altitude accuracy depends on sea-level pressure reference",
      "Some breakouts are mislabelled BMP280 (no humidity)",
    ],
    calibration:
      "Factory calibrated; no user calibration needed. Altitude requires a local sea-level pressure reference (QNH) from a weather service for good absolute accuracy, or use relative altitude differences.",
    commonProblems: [
      { problem: "begin() fails", solution: "Wrong address (try 0x77), CSB not tied high, or missing I²C pull-ups. Run an I²C scanner." },
      { problem: "Humidity reads 0 or 100 %", solution: "You likely have a BMP280 (no humidity die). Check the chip marking." },
      { problem: "Altitude drifts", solution: "Weather changes move sea-level pressure; recalibrate the reference regularly." },
    ],
    useCases: {
      realWorld: ["Weather stations", "Indoor air-quality monitors", "Drone altitude hold", "Building pressure balancing"],
      homeAutomation: ["Smart thermostat with barometric trend", "Weather forecast displays"],
      agriculture: ["Greenhouse VPD and pressure tracking"],
      industrial: ["Cleanroom differential pressure (with better sensors)"],
      iotProjects: ["ESP32 weather station", "LoRa environmental node", "Home Assistant integration"],
    },
    applications: ["Weather monitoring", "Altitude sensing", "HVAC", "Indoor air quality"],
    datasheetUrl: "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf",
    manufacturerUrl: "https://www.bosch-sensortec.com/products/environmental-sensors/humidity-sensors-bme280/",
    pricing: estPrice([380, 650], [3.0, 6.0], {
      sellers: [{ name: "RoboticsBD (catalog range)", url: "https://www.roboticsbd.com", price: 450 }],
    }),
    alternatives: ["bme680", "bmp280", "sht31"],
    relatedSensors: ["bme680", "bmp280", "sht31"],
    tags: ["temperature", "humidity", "pressure", "i2c", "weather", "popular"],
    images: [img("/images/sensors/bme280.jpg", "BME280 temperature, humidity and pressure sensor breakout")],
    faqs: [
      { question: "BME280 vs BMP280?", answer: "BMP280 measures pressure and temperature only. BME280 adds a humidity element. They share a footprint and I²C addresses, which is why mislabelled boards are common." },
      { question: "How accurate is altitude?", answer: "Pressure resolution allows ~0.2 m relative change detection, but absolute altitude is limited by sea-level reference accuracy, typically ±10–30 m." },
    ],
    sources: [
      { label: "Bosch BME280 datasheet", url: "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf" },
      { label: "Adafruit BME280 guide", url: "https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout" },
    ],
    popularity: 96,
    featured: true,
  }),

  sensor({
    name: "BME680 Environmental & VOC Sensor",
    slug: "bme680",
    model: "BME680",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "bosch-sensortec",
    description:
      "Four-in-one environmental sensor: temperature, humidity, pressure and a metal-oxide gas sensor that estimates indoor air quality (VOC).",
    longDescription:
      "The BME680 adds a heated metal-oxide gas sensor to the BME280 platform. Raw gas resistance alone is not an air-quality index — Bosch's BSEC library converts it, together with humidity and temperature, into an indoor air quality (IAQ) score. Without BSEC, treat the gas reading as a relative trend only.",
    measures: ["Temperature", "Relative humidity", "Barometric pressure", "Gas resistance / VOC trend"],
    workingPrinciple:
      "A MEMS metal-oxide layer is heated to 200–400 °C; reducing gases change its conductivity, which is measured as a resistance. Bosch's gas-index algorithm (BSEC) combines gas resistance with humidity and temperature history to produce an IAQ score from 0 to 500.",
    internalTechnology: "MEMS pressure and humidity dies plus a heated metal-oxide gas sensor, 20-bit ADC, I²C/SPI.",
    specs: {
      voltage: "1.71 V – 3.6 V",
      current: "0.7 mA – 25 mA depending on gas heater profile",
      range: "−40 to 85 °C, 0–100 % RH, 300–1100 hPa, gas 0–500 kΩ",
      accuracy: "±1 °C, ±3 % RH, ±1 hPa; gas output is relative",
      resolution: "0.01 °C, 0.008 % RH, gas resistance in Ω",
      responseTime: "Gas heater cycle 10–200 ms depending on profile",
      operatingTemperature: "−40 °C to 85 °C",
      protocol: ["I²C (0x76/0x77)", "SPI"],
      outputType: ["Digital"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "1.71–3.6 V", source: "BME680 datasheet" },
      { label: "Gas sensor type", value: "MEMS metal-oxide with heater", source: "BME680 datasheet" },
      { label: "Gas resistance range", value: "0–500 kΩ", source: "BME680 datasheet" },
      { label: "Pressure accuracy", value: "±1 hPa", source: "BME680 datasheet" },
      { label: "Humidity accuracy", value: "±3 % RH", source: "BME680 datasheet" },
      { label: "Heater current", value: "Up to ~25 mA peak", source: "BME680 datasheet" },
      { label: "Interface", value: "I²C up to 3.4 MHz or SPI", source: "BME680 datasheet" },
    ],
    pinConfiguration: [
      { pin: "VDD / VDDIO", fn: "Supply", notes: "1.71–3.6 V" },
      { pin: "GND", fn: "Ground", notes: "—" },
      { pin: "SCL", fn: "I²C clock", notes: "Pull-up" },
      { pin: "SDA", fn: "I²C data", notes: "Pull-up" },
      { pin: "SDO", fn: "Address select (I²C)", notes: "0x76 / 0x77" },
      { pin: "CSB", fn: "Chip select", notes: "High for I²C" },
    ],
    wiringNotes:
      "Identical wiring to the BME280. Because the gas heater draws up to ~25 mA pulses, power from a supply that can deliver at least 100 mA with good decoupling — a weak 3.3 V regulator causes sensor resets.",
    compatibleBoards: ["Arduino UNO (3.3 V logic)", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi", "Raspberry Pi Pico"],
    connectionTutorial:
      "1. Wire as an I²C device and scan for 0x76/0x77.\n2. Install Adafruit_BME680 for raw values, or Bosch's BSEC library for IAQ.\n3. Set the heater profile (temperature and duration) and let the sensor run for several minutes to stabilise.\n4. Do not compare raw gas resistance values between units — Bosch's IAQ score is the calibrated output.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `#include <Wire.h>\n#include <Adafruit_Sensor.h>\n#include "Adafruit_BME680.h"\n\nAdafruit_BME680 bme;\n\nvoid setup() {\n  Serial.begin(9600);\n  if (!bme.begin(0x76)) { Serial.println("BME680 not found"); while (1); }\n  bme.setTemperatureOversampling(BME680_OS_8X);\n  bme.setHumidityOversampling(BME680_OS_2X);\n  bme.setPressureOversampling(BME680_OS_4X);\n  bme.setIIRFilterSize(BME680_FILTER_SIZE_3);\n  bme.setGasHeater(320, 150); // 320 C for 150 ms\n}\n\nvoid loop() {\n  if (bme.performReading()) {\n    Serial.print(bme.temperature); Serial.print(" C, ");\n    Serial.print(bme.pressure / 100.0); Serial.print(" hPa, ");\n    Serial.print(bme.humidity); Serial.print(" %RH, gas ");\n    Serial.print(bme.gas_resistance / 1000.0); Serial.println(" kOhm");\n  }\n  delay(3000);\n}`,
        notes: "Raw gas resistance is not an IAQ index. Use BSEC for a calibrated air-quality score.",
      },
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `#include <Wire.h>\n#include "Adafruit_BME680.h"\n\nAdafruit_BME680 bme;\n\nvoid setup() {\n  Serial.begin(115200);\n  Wire.begin(21, 22);\n  if (!bme.begin(0x76)) Serial.println("BME680 init failed");\n  bme.setGasHeater(320, 150);\n}\n\nvoid loop() {\n  if (bme.performReading()) {\n    Serial.printf("%.1f C %.1f hPa %.1f %% gas %.1f kOhm\\n",\n      bme.temperature, bme.pressure / 100.0F, bme.humidity, bme.gas_resistance / 1000.0F);\n  }\n  delay(3000);\n}`,
      },
    ],
    advantages: [
      "Four environmental measurements in one package",
      "Detects VOC trends that humidity sensors miss",
      "Pin-compatible with BME280 breakouts",
      "Bosch BSEC provides a calibrated IAQ index",
    ],
    limitations: [
      "Gas sensor needs burn-in (hours to days) and drifts over time",
      "Not a selective gas detector — cannot identify which gas",
      "Heater pulses cause self-heating and affect temperature readings",
      "Not a certified air-quality instrument",
    ],
    calibration:
      "Humidity, pressure and temperature are factory calibrated. The gas sensor requires burn-in (Bosch recommends up to 48 h) and continuous operation; BSEC performs automatic baseline calibration. Recalibrate after long storage.",
    commonProblems: [
      { problem: "Gas resistance stuck low/high", solution: "Allow burn-in time, ensure the heater profile runs, and keep the sensor away from strong solvents." },
      { problem: "MCU resets when gas heater runs", solution: "Supply cannot handle current pulses — add bulk capacitance and a stronger 3.3 V regulator." },
    ],
    useCases: {
      realWorld: ["Indoor air-quality monitors", "Smart building ventilation", "Cooking/fume detection trends"],
      homeAutomation: ["Ventilation on IAQ threshold", "Air purifier control"],
      industrial: ["Occupancy and air quality logging (non-safety)"],
      iotProjects: ["ESP32 air-quality dashboard", "Home Assistant IAQ sensor"],
    },
    applications: ["Indoor air quality", "HVAC control", "Environmental research"],
    datasheetUrl: "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme680-ds001.pdf",
    manufacturerUrl: "https://www.bosch-sensortec.com/products/environmental-sensors/gas-sensors/bme680/",
    pricing: estPrice([900, 1500], [8.0, 16.0]),
    alternatives: ["bme280", "ccs811", "mq-135"],
    relatedSensors: ["bme280", "ccs811"],
    tags: ["temperature", "humidity", "pressure", "voc", "i2c", "air-quality"],
    safetyNotice:
      "The BME680 is an environmental sensor, not a gas alarm. Do not use it to detect or warn about hazardous gas concentrations.",
    sources: [
      { label: "Bosch BME680 datasheet", url: "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme680-ds001.pdf" },
      { label: "Bosch BSEC library overview", url: "https://www.bosch-sensortec.com/software-tools/software/bsec/" },
    ],
    popularity: 74,
    featured: false,
  }),

  sensor({
    name: "LM35 Analog Temperature Sensor",
    slug: "lm35",
    model: "LM35DZ",
    categorySlug: "temperature-humidity",
    manufacturerSlug: "texas-instruments",
    description:
      "Precision analog temperature sensor with a linear 10 mV/°C output, no calibration required, −55 to 150 °C.",
    longDescription:
      "The LM35 outputs a voltage proportional to Celsius temperature without needing an external reference or trimming. Its linearity (0.5 °C over full range) and low self-heating make it a favourite for teaching ADC usage, but an ADC is required and the output is small (10 mV/°C), so resolution is limited by the ADC and noise.",
    measures: ["Temperature"],
    workingPrinciple:
      "The LM35 exploits the predictable temperature dependence of a transistor's base-emitter voltage (≈ −2 mV/°C). Internal circuitry amplifies and level-shifts this to a linear 10 mV/°C output referenced to 0 V, so 25 °C reads 250 mV.",
    internalTechnology: "Band-gap temperature sensing with trimmed internal amplifier; no digital conversion.",
    specs: {
      voltage: "4 V – 30 V",
      current: "≈ 60 µA (self-heating < 0.1 °C in still air)",
      range: "−55 °C to +150 °C (LM35DZ: 0–100 °C)",
      accuracy: "±0.5 °C at 25 °C, ±1 °C over range (LM35DZ)",
      resolution: "10 mV/°C (ADC-limited)",
      responseTime: "Depends on thermal mass; seconds in air",
      operatingTemperature: "−55 °C to 150 °C (package dependent)",
      protocol: ["Analog voltage"],
      outputType: ["Analog"],
    },
    specificationTable: [
      { label: "Supply voltage", value: "4–30 V", source: "LM35 datasheet" },
      { label: "Output scale", value: "10 mV/°C linear", source: "LM35 datasheet" },
      { label: "Accuracy at 25 °C", value: "±0.5 °C (LM35DZ ±0.5 °C full range)", source: "LM35 datasheet" },
      { label: "Quiescent current", value: "60 µA typical", source: "LM35 datasheet" },
      { label: "Linearity", value: "±0.25 °C typical", source: "LM35 datasheet" },
      { label: "Output impedance", value: "< 1 Ω", source: "LM35 datasheet" },
    ],
    pinConfiguration: [
      { pin: "1 — VCC", fn: "Supply", notes: "4–30 V (TO-92 front view, left pin)" },
      { pin: "2 — VOUT", fn: "Analog output", notes: "10 mV/°C, 0 V at 0 °C" },
      { pin: "3 — GND", fn: "Ground", notes: "—" },
    ],
    pinoutNotes:
      "TO-92 pin order is VCC–VOUT–GND when the flat face is toward you. Reversing VCC and GND permanently destroys the device.",
    wiringNotes:
      "VCC → 5 V (UNO) or 3.3 V (ESP32 — reduced range), GND → GND, VOUT → analog input (A0). Add a 100 nF capacitor across VCC/GND and keep the output wire short. On a 3.3 V supply the sensor only measures up to ~100 °C because output tops at VCC.",
    compatibleBoards: ["Arduino UNO", "Arduino Nano", "ESP32", "ESP8266 NodeMCU", "Raspberry Pi (needs ADC)"],
    connectionTutorial:
      "1. Connect VCC, GND and VOUT to A0.\n2. Read ADC counts and convert: voltage = counts × (Vref / 1024); temperature = voltage × 100.\n3. For Arduino, use the internal 1.1 V reference and amplify the LM35 output if you need 0.1 °C resolution.",
    codeExamples: [
      {
        board: "Arduino UNO",
        language: "arduino",
        code: `const int SENSOR_PIN = A0;\n\nvoid setup() { Serial.begin(9600); }\n\nvoid loop() {\n  int raw = analogRead(SENSOR_PIN);\n  float voltage = raw * (5.0 / 1023.0);\n  float celsius = voltage * 100.0; // 10 mV per degree C\n  Serial.print("Temp: "); Serial.print(celsius, 1); Serial.println(" C");\n  delay(1000);\n}`,
        notes: "With the default 5 V reference, each ADC step is ~0.49 °C. Use the 1.1 V internal reference for better resolution.",
      },
      {
        board: "ESP32 (Arduino core)",
        language: "arduino",
        code: `void setup() {\n  Serial.begin(115200);\n  analogReadResolution(12);      // 0-4095\n  analogSetAttenuation(ADC_11db); // ~0-3.3 V range\n}\n\nvoid loop() {\n  int raw = analogRead(34);\n  float voltage = raw * 3.3f / 4095.0f;\n  Serial.printf("%d counts -> %.1f C\\n", raw, voltage * 100.0f);\n  delay(1000);\n}`,
        notes: "ESP32 ADC is non-linear near the rails; use ADC1 pins (32–39) and calibrate if accuracy matters.",
      },
    ],
    advantages: [
      "Linear 10 mV/°C output, no calibration or math tables",
      "Very low self-heating (60 µA)",
      "Wide supply range and low cost",
      "Robust and simple to interface",
    ],
    limitations: [
      "Requires an external ADC; resolution limited to ~0.5 °C on a 10-bit ADC",
      "Cannot read below 0 °C without a negative supply",
      "Long analog wires pick up noise",
      "Output is ratiometric to nothing — Vref accuracy affects the result",
    ],
    calibration:
      "Essentially self-calibrating at 25 °C (±0.5 °C). For precision, calibrate the ADC reference (measure Vref with a multimeter) and apply the measured value instead of assuming 5.000 V.",
    commonProblems: [
      { problem: "Negative or nonsense readings", solution: "Check VCC/GND orientation and that VOUT goes to an ADC pin, not a digital pin." },
      { problem: "Reading jumps ±2 °C", solution: "Add a 100 nF capacitor at the output, average 10 samples, and keep analog wires away from Wi-Fi antennas." },
    ],
    useCases: {
      realWorld: ["Appliance temperature sensing", "Educational ADC labs", "Simple thermostats"],
      homeAutomation: ["Room temperature display", "Fan control"],
      industrial: ["Non-critical machine temperature"],
      iotProjects: ["Analog sensor basics", "Battery-powered thermometer"],
    },
    applications: ["Temperature measurement", "Education", "Appliance control"],
    datasheetUrl: "https://www.ti.com/lit/ds/symlink/lm35.pdf",
    manufacturerUrl: "https://www.ti.com/product/LM35",
    pricing: estPrice([60, 120], [0.6, 1.5]),
    alternatives: ["pt100-rtd", "ds18b20", "dht22"],
    relatedSensors: ["ds18b20", "dht22"],
    tags: ["temperature", "analog", "linear", "beginner"],
    images: [],
    faqs: [{ question: "LM35 or TMP36?", answer: "TMP36 works below 0 °C without a negative supply (0.5 V offset at 0 °C). LM35 is slightly more accurate above 0 °C but cannot measure freezing temperatures on a single supply." }],
    sources: [
      { label: "TI LM35 datasheet", url: "https://www.ti.com/lit/ds/symlink/lm35.pdf" },
      { label: "Arduino analogRead reference", url: "https://docs.arduino.cc/language-reference/en/functions/analog-io/analogRead/" },
    ],
    popularity: 62,
    featured: false,
  }),
];
