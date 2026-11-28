/**
 * Image provenance registry.
 *
 * Product photos are stored locally so the site never hot-links a third-party CDN.
 * Each entry records where the photo came from so licensing can be verified or the image
 * replaced from a manufacturer datasheet. Images are NEVER substituted across models:
 * a missing photo renders the generated technical placeholder card instead.
 */
export interface MediaCredit {
  credit: string;
  license: string;
  sourceUrl: string;
}

export const MEDIA_CREDITS: Record<string, MediaCredit> = {
  "/images/sensors/dht22.jpg": {
    credit: "KitsGuru product listing (DHT22 / AM2302 module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://kitsguru.com/products/dht22-am2302-igital-temperature-and-humidity-sensor",
  },
  "/images/sensors/hc-sr04.jpg": {
    credit: "eBay product listing (HC-SR04 module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://www.ebay.com/itm/171907621034",
  },
  "/images/sensors/mq-135.jpg": {
    credit: "Quartz Components product listing (MQ-135 module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://quartzcomponents.com/products/mq-135-air-quality-gas-sensor-module",
  },
  "/images/sensors/mpu6050.jpg": {
    credit: "StemVolt product listing (GY-521 / MPU-6050 module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://stemvolt.in/product/mpu-6050-gyro-and-accelerometer-sensor-module/",
  },
  "/images/sensors/bme280.jpg": {
    credit: "The Pi Hut — Pimoroni BME280 breakout",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://thepihut.com/products/bme280-breakout-temperature-pressure-humidity-sensor",
  },
  "/images/sensors/hc-sr501.jpg": {
    credit: "Eleberric product listing (HC-SR501 PIR module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://eleberric.com/product/pir-motion-sensor-module-hc-sr501/",
  },
  "/images/sensors/ds18b20.jpg": {
    credit: "Sastron Limited product listing (DS18B20 waterproof probe)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://sastronlimited.com/product/ds18b20-waterproof-temperature-sensor-probe/",
  },
  "/images/sensors/capacitive-soil-moisture.jpg": {
    credit: "The Pi Hut — capacitive soil moisture sensor",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://thepihut.com/products/capacitive-soil-moisture-sensor",
  },
  "/images/sensors/bh1750.jpg": {
    credit: "Electrobes product listing (BH1750 GY-302 module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://electrobes.com/product/bh1750-digital-light-intensity-sensor-module/",
  },
  "/images/sensors/max30102.jpg": {
    credit: "EasyElecModule product listing (MAX30102 breakout)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://easyelecmodule.com/product/max30102-pulse-oximeter-and-heart-rate-sensor/",
  },
  "/images/sensors/acs712.png": {
    credit: "EasyElecModule product listing (ACS712 module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://easyelecmodule.com/product/acs712-current-sensor",
  },
  "/images/sensors/hx711.jpg": {
    credit: "Quartz Components product listing (HX711 amplifier)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://quartzcomponents.com/products/hx711-load-cell-amplifier-module",
  },
  "/images/boards/esp32.jpg": {
    credit: "ANU Electronics product listing (ESP32-WROOM-32E devkit)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://anuelectronics.com/products/esp32-wroom-32e-development-board",
  },
  "/images/boards/esp8266-nodemcu.png": {
    credit: "EtechRobot product listing (NodeMCU ESP8266)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://etechrobot.com/product/nodemcu-esp8266-development-board/",
  },
  "/images/boards/arduino-uno.webp": {
    credit: "NewTech Experiments product listing (Arduino UNO R3)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://newtechexperiments.com/product/arduino-uno-r3-board/",
  },
  "/images/boards/raspberry-pi-pico.jpg": {
    credit: "Vilros product listing (Raspberry Pi Pico)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://vilros.com/products/raspberry-pi-pico",
  },
  "/images/boards/raspberry-pi-4.jpg": {
    credit: "The Pi Hut product listing (Raspberry Pi 4 Model B)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://thepihut.com/products/raspberry-pi-4-model-b",
  },
  "/images/modules/sim800l.jpg": {
    credit: "Twins Chip product listing (SIM800L module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://www.twinschip.com/SIM800L-GPRS-GSM-Module-MicroSIM-Card",
  },
  "/images/modules/lora-sx1278.jpg": {
    credit: "eBay product listing (Ra-01 / SX1278 LoRa module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://ebay.com/itm/183484851610",
  },
  "/images/modules/rc522.jpg": {
    credit: "KitsGuru product listing (MFRC522 RFID module)",
    license: "Vendor product photo — replace with manufacturer asset for commercial use",
    sourceUrl: "https://kitsguru.com/products/mfrc-rc522-rfid-card-reader-sensor-module",
  },
};

export function creditFor(url: string): MediaCredit | undefined {
  return MEDIA_CREDITS[url];
}
