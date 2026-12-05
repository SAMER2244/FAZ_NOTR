# Practical End-to-End Implementation of a WiFi (CSI / RSSI) Motion Sensor — Late-2026 Implementation Notes

Scope note for the report writer: these notes cover the build path only (hardware, firmware, signal processing, ML, calibration, evaluation, deployment), with the low-cost ESP32 path first. Most technical facts come from primary sources: source code and docs in GitHub repositories, which I read in full as raw files. Network limits in this session blocked docs.espressif.com, esphome.io, hackaday.com, arxiv.org and ncbi.nlm.nih.gov. For ESP-IDF I read the same documentation source (`.rst`) and headers straight from the espressif/esp-idf GitHub repository (branch `release/v5.5`). Paper figures come from search-result abstracts and snippets, not full texts, and are marked as such. Today's date for "current" claims: 2026-12-05.

---

## Q1. Architectures, device placement, distances and packet rate

### Takeaway
There are three practical topologies:
- **Router → ESP32 (ping-driven):** the cheapest, one board, and the default in ESPectre and esp-csi `csi_recv_router`.
- **ESP32 TX → ESP32 RX (ESP-NOW or Null-Data):** the most controllable.
- **One dedicated transmitter → several ESP32 receivers:** the most accurate, and the way to cover several zones or positions.

Real projects converge on **~100 packets/s**, 20 MHz HT20 at 2.4 GHz, **3–8 m** between AP and sensor, **>1 m** between ESP32 TX and RX, external antennas, and **one sensing board per room**.

### Cited Findings
**Espressif's three acquisition modes** (esp-csi README) — [espressif/esp-csi](https://github.com/espressif/esp-csi)
- (1) *Router CSI*: the ESP32 pings the router and takes CSI from the reply. It needs only one ESP32, but results depend on router placement and the Wi-Fi protocol the router supports.
- (2) *Device-to-device CSI*: ESP32 A and B both ping the router, and A takes CSI from B's pings. It needs two or more ESP32s and "is not affected by other devices on the router".
- (3) *Dedicated transmitter*: a packet-sending device switches channels continuously, and ESP32 A/B/C read CSI from its broadcasts. Espressif calls this "the highest detection accuracy and reliability" and suited to multi-device positioning. The extra transmitter costs about as much as an ordinary ESP32, or more.

**esp-csi get-started hardware guidance** — [esp-csi get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)
- "Use ESP32-C5 / ESP32-C6: ESP32-C5 supports dual-band Wi-Fi … ESP32-C6 is the best RF chip among the currently released models."
- "Use an external antenna: The PCB antenna has poor directivity and is easily interfered with by the motherboard."
- "The distance between the two devices should be greater than 1 meter."

**Other Espressif placement notes** — [espressif/esp-csi](https://github.com/espressif/esp-csi)
- "The effect of external IPEX antenna is better than PCB antenna, PCB antenna has directivity."
- "Test in an unmanned environment."

**Default packet rate in Espressif examples: 100 Hz**
- `csi_send` defines `CONFIG_SEND_FREQUENCY 100` and loops `esp_now_send(...)` then `usleep(1000 * 1000 / CONFIG_SEND_FREQUENCY)`. It broadcasts to `ff:ff:ff:ff:ff:ff` on `CONFIG_LESS_INTERFERENCE_CHANNEL 11` at `WIFI_PHY_RATE_MCS0_LGI` with phymode `WIFI_PHY_MODE_HT40` — [csi_send/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_send/main/app_main.c)
- `csi_recv_router` sets `ping_config.interval_ms = 1000 / CONFIG_SEND_FREQUENCY` (=10 ms), `count = 0` (infinite), `data_size = 1`, with the target set to the gateway IP — [csi_recv_router/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv_router/main/app_main.c)
- `console_test` uses `CONFIG_SEND_DATA_FREQUENCY 100` — [console_test/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/console_test/main/app_main.c)

**ESPectre timing contract** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- `csi_target_pps` = 100, detector window `1000 ms` (100 samples), evaluation every `250 ms`, minimum valid slot occupancy 70%.
- "Keep the default `1000 ms` window and `100 pps` rate. Other values change detector timing and have not been validated." — [ESPectre TROUBLESHOOTING.md](https://github.com/francescopace/espectre/blob/main/docs/TROUBLESHOOTING.md)

**ESPectre placement**
- "With the usual AP–sensor link, about 3–8 m from the access point is a good start, but walls, antennas, and furniture often matter more than distance."
- "Keep the device out of metal enclosures and away from heavy obstacles."
- Two ESPectre devices can form a direct link (one `external`, one `wifi_raw` with `traffic_generator_target_mac` set to the peer's station MAC) so you can choose both ends of the sensing link without moving the AP. This "does not guarantee an isolated detection zone." — [ESPectre SETUP.md](https://github.com/francescopace/espectre/blob/main/docs/SETUP.md)
- "One board covers one area, so plan on one board per room." — [ESPectre README](https://github.com/francescopace/espectre)

**Traffic sources in ESPectre**

| Mode | What it sends |
|---|---|
| `ping` (default) | ICMP |
| `dns` | UDP/53 root queries |
| `dns_tcp` | DNS over TCP |
| `wifi_raw` | 802.11 Null Data frames; CSI is measured on the AP's ACKs |
| `external` | Another host sends UDP markers, ICMP, Null Data or ESP-NOW. Multicast group default `239.255.0.1` |

Source: [ESPectre CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

**Airtime cost of sensing traffic at 100 cycles/s, one device** (computed model, not measured) — [ESPectre CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

| Source | Airtime per device |
|---|---|
| Internal ping | 4.20% |
| AP-directed `wifi_raw` | 1.30% |
| External UDP unicast | 2.14% |
| External UDP true multicast | 1.50% total, shared by any number of devices |
| ESP-NOW | 1.50–1.62% |

Arithmetic projection for ten ping devices: 42% airtime.

**Maximum capture rates below 1% device drops** (ESPectre measurements) — [ESPectre CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

| Chip | Output | Max rate |
|---|---|---|
| ESP32 | HTTP | ~500 pps |
| ESP32-C3 | USB | ~1,000 pps |
| ESP32-C6 | USB | ~1,250 pps |
| ESP32-C5 | USB | ~1,750 pps |
| ESP32-S3 | USB | ~3,250 pps |

At 100 pps every chip delivered ~100 CSI/s with zero drops.

**Multi-node mesh**
- RuView offers an "ESP32 Mesh — 3-6× ESP32-S3 + WiFi router, ~$54" option, and a C6 research node with "99.56% measured ESP-NOW sync match" — [RuView / wifi-densepose README](https://github.com/ruvnet/wifi-densepose). This is a vendor/hobby project with partly unvalidated claims; see Q7.
- Espressif's `wifi_sensing_demo` monitors "three monitored channels: the connected AP plus two fixed peer MAC addresses" — [wifi_sensing_demo README](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/wifi_sensing_demo/README.md)

**Clinical breathing study rate:** 100 samples per second — [Alzaabi et al., IEEE Access 2024 (DOAJ)](https://doaj.org/article/af6425956d774801bfa35efac1f160c1); [IEEE DataPort dataset](https://ieee-dataport.org/node/9552)

### Inferences
- **Why ~100 Hz:**
  - It gives a 50 Hz Nyquist band, far above the 0.1–2 Hz vital-sign bands and enough for limb/body motion at 2.4 GHz.
  - It allows averaging/decimation for breathing.
  - It costs only ~1–4% airtime per device on a 20 MHz channel.
  - All validated detectors (ESPectre models, the Alzaabi breathing study) were built at that rate.
  - Going to 500–1000 Hz mainly helps gesture/Doppler research. It costs airtime and needs USB/UDP streaming, which ESP32 serial at 921600 baud struggles with (see Q2).
- **Recommended starting geometry for a guide:**
  - The sensed zone should lie between or near the TX–RX line, with the person crossing the link. This is consistent with Espressif's advice to place devices apart and with ESPectre's "AP–sensor link" framing.
  - Use 3–8 m for AP links and >1 m for ESP32 pairs, with both antennas at similar height and no metal enclosures.
- **For room coverage,** scale out as one receiver per room (ESPectre), or as one dedicated transmitter plus several receivers (Espressif mode 3). Prefer a dedicated or multicast transmitter over per-node ping to keep airtime low.

### Gaps
- No primary source gives a quantitative coverage radius per node (e.g., "detects within X m of the link line"). ESPectre explicitly says geometry matters more than distance.
- I found no controlled comparison of 50 vs 100 vs 500 Hz for motion detection accuracy on ESP32.

---

## Q2. ESP32 firmware specifics: ESP-IDF setup, CSI API, data layout, parsing, streaming, esp-csi examples, ESPHome / Home Assistant

### Takeaway
Enabling CSI takes three calls after a normal Wi-Fi init: `esp_wifi_set_csi_rx_cb()`, `esp_wifi_set_csi_config()`, `esp_wifi_set_csi(true)`. You also enable `CONFIG_ESP_WIFI_CSI_ENABLED` in menuconfig, and you **must** keep the callback short and queue the data.

The config struct differs by chip family:
- **ESP32 / S2 / S3 / C3:** `wifi_csi_config_t` with `lltf_en`, `htltf_en`, `stbc_htltf2_en`, `ltf_merge_en`, `channel_filter_en`, `manu_scale`, `shift`, `dump_ack_en`.
- **Wi-Fi 6 chips (C5 / C6 / C61):** `wifi_csi_acquire_config_t` with `enable`, `acquire_csi_legacy`, `acquire_csi_ht20`, …

The buffer is int8 pairs, **imaginary first, then real**, per subcarrier. For Home Assistant, ESPectre (SDK 3.2.0) is the reference turnkey path. ESPHome now ships its own built-in `espectre` component, and ESPectre recommends moving to it on ESPHome 2026.11 or later.

### Cited Findings
**Toolchain versions (late 2026)**
- ESP-IDF v6.0 was released on 27 March 2026. It adds an installation manager, Picolibc as the default libc, and an MCP server. ESP32-C5 and ESP32-C61 graduated to full support. It is "mostly compatible" with v5.x, with some breaking changes — [Espressif blog: IDF v6.0 release](https://developer.espressif.com/blog/2026/03/idf-v6-0-release/); [CNX Software](https://www.cnx-software.com/2026/03/24/esp-idf-v6-0-framework-adds-support-for-esp32-c5-and-esp32-c61-preview-for-esp32-h21-and-esp32-h4/)
- ESPectre's ESPHome docs cite "ESPHome 2026.8.2 and ESP-IDF 5.5.5" — [ESPectre ESPHome README](https://github.com/francescopace/espectre/blob/main/src/cpp/frontend/esphome/README.md)
- The esp-csi example code branches on `ESP_IDF_VERSION >= ESP_IDF_VERSION_VAL(5, 4, 0)` for C6 band/bandwidth APIs — [csi_recv/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv/main/app_main.c)
- The older `console_test` README still pins "ESP-IDF Release v5.0.2". It notes that "esp-idf v5.0.0 or above supports destination address filtering, the effect will be better" — [console_test README](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/console_test/README.md)
- The legacy ESP32-CSI-Tool "requires version (v4.3) of ESP-IDF" — [ESP32-CSI-Tool](https://github.com/StevenMHernandez/ESP32-CSI-Tool)
- All ESP32 series support CSI: ESP32, S2, C3, S3, C5, C6, C61 — [espressif/esp-csi](https://github.com/espressif/esp-csi)

**Official enable sequence (ESP-IDF Wi-Fi guide)**
- "Select Wi-Fi CSI in menuconfig. Go to `Menuconfig` > `Components config` > `Wi-Fi` > `Wi-Fi CSI (Channel State Information)`."
- "Set CSI receiving callback function by calling API `esp_wifi_set_csi_rx_cb()`. Configure CSI by calling API `esp_wifi_set_csi_config()`. Enable CSI by calling API `esp_wifi_set_csi()`."
- "The CSI receiving callback function runs from Wi-Fi task. So, do not do lengthy operations in the callback function. Instead, post necessary data to a queue and handle it from a lower priority task."
- It is "suggested to enable sniffer mode to receive more CSI data by calling `esp_wifi_set_promiscuous()`."

Source: [ESP-IDF v5.5 wifi.rst on GitHub](https://github.com/espressif/esp-idf/blob/release/v5.5/docs/en/api-guides/wifi.rst); rendered at [docs.espressif.com Wi-Fi guide, CSI section](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/wifi.html#wi-fi-channel-state-information)

**`wifi_csi_config_t` for ESP32/S2/S3/C3** (header comments verbatim) — [esp_wifi_types_native.h (release/v5.5)](https://github.com/espressif/esp-idf/blob/release/v5.5/components/esp_wifi/include/local/esp_wifi_types_native.h)

| Field | Header comment |
|---|---|
| `bool lltf_en` | "enable to receive legacy long training field(lltf) data. Default enabled" |
| `bool htltf_en` | "…HT long training field(htltf) data. Default enabled" |
| `bool stbc_htltf2_en` | "…space time block code HT long training field(stbc-htltf2) data. Default enabled" |
| `bool ltf_merge_en` | "enable to generate htlft data by averaging lltf and ht_ltf data when receiving HT packet. Otherwise, use ht_ltf data directly. Default enabled" |
| `bool channel_filter_en` | "enable to turn on channel filter to smooth adjacent sub-carrier. Disable it to keep independence of adjacent sub-carrier. Default enabled" |
| `bool manu_scale` | "manually scale the CSI data by left shifting or automatically scale … false: automatically. true: manually. Default false" |
| `uint8_t shift` | "manually left shift bits of the scale of the CSI data. The range … 0~15" |
| `bool dump_ack_en` | "enable to dump 802.11 ACK frame, default disabled" |

On HE-capable SoCs: `typedef wifi_csi_acquire_config_t wifi_csi_config_t;`

**`wifi_csi_acquire_config_t` (C6 variant)** — [esp_wifi_he_types.h (release/v5.5)](https://github.com/espressif/esp-idf/blob/release/v5.5/components/esp_wifi/include/esp_wifi_he_types.h)
- Bit-fields: `enable`, `acquire_csi_legacy` (L-LTF of 11g PPDU), `acquire_csi_ht20`, `acquire_csi_ht40`, `acquire_csi_su`, `acquire_csi_mu`, `acquire_csi_dcm`, `acquire_csi_beamformed` (HE20 variants).
- `acquire_csi_he_stbc` takes 0 = HE-LTF1, 1 = HE-LTF2, 2 = sample evenly.
- Also `val_scale_cfg` (0–3) and `dump_ack_en`.
- The C5/C61 variant used in esp-csi adds `acquire_csi_force_lltf`, `acquire_csi_vht` and `acquire_csi_he_stbc_mode` — [csi_recv/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv/main/app_main.c)

**`wifi_csi_info_t` fields:** `rx_ctrl` (radio metadata), `mac[6]` (source), `dmac[6]`, `first_word_invalid`, `int8_t *buf`, `uint16_t len`, `hdr`, `payload`, `payload_len`, `rx_seq` — [esp_wifi_types_native.h](https://github.com/espressif/esp-idf/blob/release/v5.5/components/esp_wifi/include/local/esp_wifi_types_native.h)

**Data layout for ESP32/S2/C3/S3 (official table)** — [ESP-IDF v5.5 wifi.rst](https://github.com/espressif/esp-idf/blob/release/v5.5/docs/en/api-guides/wifi.rst)
- "Each item is stored as two bytes: imaginary part followed by real part … The order of LTF is: LLTF, HT-LTF, STBC-HT-LTF."
- With no secondary channel (20 MHz):
  - LLTF subcarrier order is `0~31, -32~-1`.
  - Total bytes = **128** for non-HT, **256** for HT, **384** for HT+STBC.
- With secondary channel below/above, HT40 totals are 384 (non-STBC) / 612 (STBC).
- "If first_word_invalid … is true, it means that the first four bytes of CSI data is invalid due to a hardware limitation."
- Pilot table:

| PHY | Range | Pilots | Total / data subcarriers |
|---|---|---|---|
| 802.11a/g | −26..+26 | −21, −7, +7, +21 | 52 / 48 |
| 802.11n 20 MHz | −28..+28 | same | 56 / 52 |
| 802.11n 40 MHz | −57..+57 | −53, −25, −11, +11, +25, +53 | 114 / 108 |

- If some LTFs are disabled, the length shrinks. The doc example: STBC-only HT40 gives 244 bytes ("aligned to four bytes, and the last two bytes are invalid").

**ESP32-C5 specifics** — [ESP-IDF v5.5 wifi.rst](https://github.com/espressif/esp-idf/blob/release/v5.5/docs/en/api-guides/wifi.rst)
- Table totals: 106 / 114 / 228 / 490 … bytes.
- "If `rx_channel_estimate_info_vld` of `rx_ctrl` field is 1, indicates that the CSI data is valid."
- With `acquire_csi_force_lltf` false, HT/VHT/HE packets give only HT/VHT/HE-LTF; with it true, only LLTF.

**Receiver config used in Espressif's own examples**
- `csi_recv` (ESP-NOW receiver) on classic chips: `lltf_en=true, htltf_en=true, stbc_htltf2_en=true, ltf_merge_en=true, channel_filter_en=true, manu_scale=false, shift=false`.
- `csi_recv` on C6: `enable=true, acquire_csi_legacy=false, acquire_csi_ht20=true, acquire_csi_ht40=true, acquire_csi_su=true, acquire_csi_mu=true, acquire_csi_dcm=true, acquire_csi_beamformed=true, acquire_csi_he_stbc=2, val_scale_cfg=false`.
- `csi_recv` calls `esp_wifi_set_promiscuous(true)` and `esp_wifi_set_ps(WIFI_PS_NONE)`. It filters on `memcmp(info->mac, CONFIG_CSI_SEND_MAC, 6)`, where the sender MAC is `1a:00:00:00:00:00` — [csi_recv/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv/main/app_main.c)
- The router example on classic chips uses LLTF only: `lltf_en=true, htltf_en=false, stbc_htltf2_en=false, ltf_merge_en=true, channel_filter_en=true, manu_scale=true, shift=true`. It passes the AP BSSID as the callback `ctx` to filter frames — [csi_recv_router/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv_router/main/app_main.c)

**AGC/gain compensation helper in esp-csi** — [csi_recv/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv/main/app_main.c)
- Enabled with `CONFIG_GAIN_CONTROL 1` on S3/C3/C5/C6/C61.
- Calls: `esp_csi_gain_ctrl_get_rx_gain(rx_ctrl,&agc_gain,&fft_gain)`; `esp_csi_gain_ctrl_record_rx_gain()` for the first 100 packets; then `esp_csi_gain_ctrl_get_rx_gain_baseline()`; optionally `esp_csi_gain_ctrl_set_rx_force_gain()` (`CONFIG_FORCE_GAIN`, default 0); and `esp_csi_gain_ctrl_get_gain_compensation(&compensate_gain, agc_gain, fft_gain)`.
- The compensation factor multiplies each printed int8 value.

**Serial output format**
- Line format (classic chips): `CSI_DATA,id,mac,rssi,rate,sig_mode,mcs,bandwidth,smoothing,not_sounding,aggregation,stbc,fec_coding,sgi,noise_floor,ampdu_cnt,channel,secondary_channel,local_timestamp,ant,sig_len,rx_state,len,first_word,"[i0,r0,i1,r1,...]"`
- C5/C6: `type,seq,mac,rssi,rate,noise_floor,fft_gain,agc_gain,channel,local_timestamp,sig_len,rx_state,len,first_word,data`
- Printed with `ets_printf`.
- Sources: [esp-csi get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md); [csi_recv/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv/main/app_main.c)

**Host parser and flashing**
- Espressif's host parser builds `complex(csi_raw_data[i*2+1], csi_raw_data[i*2])` (real = odd index, imag = even index), then `np.abs()` / `np.angle()`. It opens the serial port at `baudrate=921600` — [csi_data_read_parse.py](https://github.com/espressif/esp-csi/blob/master/examples/get-started/tools/csi_data_read_parse.py)
- Flashing commands: `idf.py set-target esp32c3`, then `idf.py flash -b 921600 -p /dev/ttyUSB0 monitor`. Then `pip install -r requirements.txt` and `python csi_data_read_parse.py -p /dev/ttyUSB1` (close `idf.py monitor` first) — [get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)
- Known problems:
  - `ESP_ERR_ESPNOW_NO_MEM` on the sender means "the current channel is congested". Fix: change the Wi-Fi channel.
  - Serial parse errors ("element number is not equal") occur because PyQt plotting starves the serial reader. Fix: raise the baud rate — [get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)

**ESP32-CSI-Tool settings** (classic, still widely cited) — [ESP32-CSI-Tool README](https://github.com/StevenMHernandez/ESP32-CSI-Tool)
- Sub-projects: `active_sta`, `active_ap`, `passive` (default channel 3).
- menuconfig: custom baud 921600; console UART baud 921600; `Component config > Wi-Fi > WiFi CSI`; `FreeRTOS > Tick rate (Hz) > 1000`.
- "The higher baud rate the better!" Suggested rates: 921600, 1000000, 1152000, 1500000, 1552000.
- Collect with `idf.py monitor | grep "CSI_DATA" > my-experiment-file.csv`, or pipe through `serial_append_time.py` for host timestamps.
- Writes CSV to SD card if present.
- Time sync: `SETTIME: <unix>` over the console, or the AP pushes time to STAs.

**esp-radar (Espressif "Wi-Fi radar") presence/motion algorithm in `console_test`** — [console_test/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/console_test/main/app_main.c)
- The decoder outputs `waveform_wander` (presence, "someone") and `waveform_jitter` (motion, "move").
- Default config: `predict_someone_threshold = 0`, `predict_someone_sensitivity = 0.15`, `predict_move_threshold = 0.0003`, `predict_move_sensitivity = 0.20`, `predict_buff_size = 5`, `predict_outliers_number = 2`, `csi_output_type = "LLTF"`.
- Decision logic:
  - The last N wander/jitter values go into ring buffers.
  - `wander_average = trimmean(buff_wander, 0.5)`.
  - `jitter_median = median(buff_jitter)`.
  - Someone if `wander_average * someone_sensitivity > someone_threshold`.
  - A move hit if `jitter[i]*move_sensitivity > move_threshold || (jitter[i]*move_sensitivity > jitter_median && jitter[i] > 0.0002)`.
  - Motion is declared when `move_count >= predict_outliers_number`.
  - State hold timers of `3 * 1000` ms before falling back from "moved" → "someone" → "none".
- Training/calibration: `esp_radar_train_start()` / `esp_radar_train_stop(&someone_thr, &move_thr)` produce thresholds from an empty-room capture.
- API names: `esp_radar_wifi_init`, `esp_radar_csi_init`, `esp_radar_dec_init`, `esp_radar_start`. Config macros: `ESP_RADAR_CSI_CONFIG_DEFAULT()`, `ESP_RADAR_DEC_CONFIG_DEFAULT()`.
- `dec_config.ltf_type = RADAR_LTF_TYPE_LLTF` with `sub_carrier_step_size = 2`, or HT-LTF with step 5.
- `csi_config.csi_recv_interval` is set from the send interval. Filter MAC: `\x1a\x00\x00\x00\x00\x00`.

**console_test GUI calibration** — [console_test README](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/console_test/README.md)
- Set "delay" (e.g., 10 s to leave the room) and "duration" (e.g., 10 s of empty room). Calibration sets the "wander(someone)" and "jitter(move)" thresholds.
- "The longer the calibration time, the lower the probability of false touches."
- "filter outliers" sets how many consecutive threshold crossings are needed.
- Without calibration only movement detection works, not presence.
- The tool `esp_csi_tool.py` should use the UART port, not USB-Serial/JTAG.

**New Espressif component `esp_wifi_sensing`** (used by `wifi_sensing_demo`) — [wifi_sensing_demo README](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/wifi_sensing_demo/README.md)
- Calls: `esp_wifi_sensing_fsm_create()`, add the AP and peer channels, register ACTIVE/INACTIVE callbacks, `esp_wifi_sensing_fsm_control(..., ESP_WIFI_SENSING_FSM_CTRL_START, NULL)`, and optionally `esp_wifi_sensing_fsm_ping_router_start()`.
- Tunables per peer: `motion_sensitivity`, `active_jitter_min`, `active_filter_ms`.
- Diagnostics: `jitter_value`, `smooth_scaled`, `enter_level_scaled`, `exit_level_scaled` (an enter/exit hysteresis).
- A Web Serial monitor is enabled with `CONFIG_ESP_WIFI_SENSING_WEB_SERIAL_ENABLE=y` and uses `HMS:` / `HMSCMD` prefixes.

**ESPHome / Home Assistant (ESPectre)**
- YAML keys (external component, deprecated in favour of the built-in ESPHome `espectre` component; removal planned in ESPectre 3.3):
  - `espectre: csi_target_pps: 100`
  - `traffic_generator_mode: ping|dns|dns_tcp|wifi_raw|external`
  - `traffic_generator_target_ip: ""` (gateway)
  - `csi_capture_profile: auto|lltf|ht-vht`
  - `detection_algorithm: lightweight|high_accuracy`
  - `csi_sample_spacing: distinct` (default `half_slot`)
  - `direct_api: false`
  - entities `movement_sensor`, `motion_sensor`, `threshold_number`, `motion_on_hits_number`, `traffic_generator_mode_select`
  - `espectre_direct: sdk: version: "3.2.0"`
  - Source: [ESPectre ESPHome README](https://github.com/francescopace/espectre/blob/main/src/cpp/frontend/esphome/README.md)
- With ESPHome 2026.11 and later, the Direct API can change threshold, motion hits, detection profile, packet spacing and the sensing switch. Built-in component option renames: `segmentation_window_size_ms`→`window_size`, `evaluation_interval_ms`→`evaluation_interval`; filters become `lowpass_filter`/`hampel_filter` blocks — [ESPectre ESPHome README](https://github.com/francescopace/espectre/blob/main/src/cpp/frontend/esphome/README.md)
- Frontends: ESPHome, Native (MQTT + HA MQTT Discovery), Matter occupancy sensor (tested with Google Home, Apple Home, HA), Micro-ESPectre (MicroPython; the ESPectre PR 18460 added CSI methods to `network.WLAN`), an Arduino library, and a C++ SDK. Supported chips: ESP32, S2, S3, C3, C5, C6. Requires 2.4 GHz Wi-Fi 4 (802.11n). License: GPLv3 — [ESPectre README](https://github.com/francescopace/espectre)
- Web flasher at espectre.dev/tools/flash (desktop Chrome/Edge). ESP-IDF component registry: `francescopace/espectre` — [ESPectre SETUP.md](https://github.com/francescopace/espectre/blob/main/docs/SETUP.md); [component registry](https://components.espressif.com/components/francescopace/espectre/versions/3.2.0/readme)
- Seeed publishes an ESPectre deployment guide for XIAO ESP32 boards and recommends calibrating with the room empty — [Seeed wiki](https://wiki.seeedstudio.com/xiao-esp32--series-espresense/)

### Inferences
**Minimal ESP-IDF receiver skeleton for a guide** (synthesized from the Espressif code above; pseudocode):
```c
// menuconfig: Component config > Wi-Fi > Wi-Fi CSI (CONFIG_ESP_WIFI_CSI_ENABLED=y)
static QueueHandle_t q;
static void csi_cb(void *ctx, wifi_csi_info_t *info) {
    if (!info || !info->buf) return;
    if (memcmp(info->mac, ctx, 6)) return;             // filter by TX MAC / AP BSSID
    if (info->rx_ctrl.rx_state) return;                // drop HW-error frames (ESPectre rule)
    csi_pkt_t *p = malloc(sizeof(*p) + info->len);     // copy, don't process here
    p->ts = info->rx_ctrl.timestamp; p->rssi = info->rx_ctrl.rssi; p->len = info->len;
    p->first_word_invalid = info->first_word_invalid;
    memcpy(p->buf, info->buf, info->len);
    if (xQueueSend(q, &p, 0) != pdTRUE) free(p);       // never block the Wi-Fi task
}
void csi_init(const uint8_t *filter_mac) {
    ESP_ERROR_CHECK(esp_wifi_set_ps(WIFI_PS_NONE));
    ESP_ERROR_CHECK(esp_wifi_set_promiscuous(true));   // optional, more CSI
    wifi_csi_config_t cfg = { .lltf_en = true, .htltf_en = true, .stbc_htltf2_en = true,
        .ltf_merge_en = true, .channel_filter_en = true, .manu_scale = false, .shift = 0 };
    ESP_ERROR_CHECK(esp_wifi_set_csi_config(&cfg));
    ESP_ERROR_CHECK(esp_wifi_set_csi_rx_cb(csi_cb, (void*)filter_mac));
    ESP_ERROR_CHECK(esp_wifi_set_csi(true));
}
```

**Parsing to amplitude/phase in Python** (for 20 MHz LLTF, 128 B, order `0..31, -32..-1`):
```python
raw = np.array(buf, dtype=np.int8).reshape(-1, 2)       # [:,0]=imag, [:,1]=real
H = raw[:,1].astype(np.float32) + 1j*raw[:,0]
H = np.fft.fftshift(H[:64])                              # reorder to -32..31 (DC at index 32)
valid = np.r_[np.arange(32-26, 32), np.arange(33, 32+27)]   # -26..-1, +1..+26 (LLTF); use ±28 for HT-LTF
pilots = 32 + np.array([-21, -7, 7, 21])
valid = np.setdiff1d(valid, pilots)                      # optional: drop pilots
amp, phase = np.abs(H[valid]), np.unwrap(np.angle(H[valid]))
# if first_word_invalid: treat first 2 complex values (DC, +1 in native order) as missing
```
- ESPectre does the same rotation: "Classic-MAC parts deliver CSI in Espressif's native `0~31, -32~-1` order … the capture path rotates those payloads". It treats subcarrier +1 as missing when `first_word_invalid` is set — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md); [ESPectre CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

**Streaming choice:**
- Serial at 921600 baud is fine for ~100 pps with LLTF (128 B ≈ 400–600 ASCII chars per line). For higher rates or HT-LTF, use USB-Serial/JTAG on S3/C3/C6 or UDP/HTTP.
- ESPectre measured 100 pps over HTTP with zero drops on all chips.
- MQTT is suitable for publishing *decisions/scores* (ESPectre Native, HA Discovery), not raw CSI.

### Gaps
- I could not open the rendered esp_wifi API reference (docs.espressif.com blocked), so I report `CONFIG_ESP_WIFI_CSI_ENABLED` as the Kconfig symbol name from common knowledge of ESP-IDF. The menu path above is verbatim from the docs.
- The internals of `esp_radar` (how `waveform_wander`/`waveform_jitter` are computed) live in the binary/component published to the Espressif component registry. Its source was not at the paths I tried in esp-csi `components/`, so the exact formula is unconfirmed.
- I found no release tag/version list for esp-csi itself; its Releases section is empty.

---

## Q3. Signal-processing recipe for motion / presence detection

### Takeaway
The best-documented, validated recipe on ESP32 is ESPectre's:
1. Fixed 12 subcarriers.
2. Per-packet gain-invariant "turbulence" = std/mean (coefficient of variation) across subcarriers.
3. Hampel filter (window 7, 5×MAD).
4. 1 s sliding window at 100 pps with evaluation every 250 ms.
5. Features: lag-1 autocorrelation plus relative IQR.
6. Logistic fusion, then a threshold calibrated from 10 s of quiet room (q95-based).
7. Hysteresis of 4 consecutive hits to enter MOTION and 3 to leave.

Classic alternatives:
- Moving variance of amplitude per subcarrier with an empty-room baseline (esp-radar wander/jitter).
- PCA plus Butterworth band-pass for vital-sign bands (see Q5).

### Cited Findings
**ESPectre pipeline**
- Pipeline: "CSI packet → fixed 12-subcarrier amplitudes → CV turbulence (std / mean) → optional Hampel / low-pass filtering → … → thresholded motion state."
- "AGC stays on." Turbulence is gain-invariant: `CV(kA) = std(kA)/mean(kA) = std(A)/mean(A)`.
- Source: [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)

**Subcarrier choice (ESPectre)** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- Fixed set `[4, 8, 13, 18, 23, 28, 36, 41, 46, 51, 56, 60]`, i.e., subcarriers ±4, ±9, ±14, ±19, ±24, ±28, with bin 32 = DC.
- Rationale: "motion perturbation stays coherent over about 10 subcarriers while quiet noise is nearly independent per tone, so spreading the selected tones across the band provides independent observations."
- Channel-shape features use the full live band, bins 4..31 and 33..60 ("the 56 subcarriers left after the guard bands and the DC null").
- For LLTF, tones ±27/±28 are missing and are copied from ±26.
- Note: earlier ESPectre versions used NBVI-based per-session subcarrier selection and "MVS" (moving variance segmentation), as described in the ESPHome page and search snippets — [ESPHome ESPectre component (search snippet)](https://esphome.io/components/espectre/). The current release replaced per-session selection with the fixed set.

**Filters (ESPectre)** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- Hampel filter is on by default with `window=7`, `threshold=5.0` MAD (`MAD = median(|x_i − median(x)|)`). Outliers are replaced by the window median.
- Low-pass filter is off by default. It is a first-order Butterworth IIR with coefficients computed for a nominal 100 Hz sample rate.
- Troubleshooting advice: "Keep the Hampel filter on. Try the low-pass filter only after checking input, placement, threshold, and motion hits. A lower cutoff smooths more but can hide fast motion." — [TROUBLESHOOTING.md](https://github.com/francescopace/espectre/blob/main/docs/TROUBLESHOOTING.md)

**Windowing and temporal admission (ESPectre)** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- `window_slots = ceil(csi_target_pps * window_ms / 1000)`.
- At most one packet per 10 ms slot is admitted.
- Duplicate, stale and out-of-order timestamps are rejected.
- Detection becomes ready after one full window with ≥70% valid slots.
- "Do not use the window to tune false positives or latency; use the threshold and motion hits instead."

**Lightweight features (ESPectre)** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- `turb_autocorr`: lag-1 autocorrelation of the turbulence series.
- `turb_iqr_over_mean_aggr = (Q75 − Q25)/max(|mean|, 1e-6)` on turbulence computed from 5-bin-averaged amplitudes.
- Fusion: `logit = b + w_ac·z(turb_autocorr) + w_iqr·z(turb_iqr)`, then `p = sigmoid(logit)`, motion if `p > threshold`.

**Calibration (ESPectre Lightweight)** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- Reads 10 s of ready evaluations (~40). If a burst is detected, it extends in 5 s steps up to 30 s.
- Formula: `adapted_logit = logit(base_threshold) + 0.5*(startup_q95 − train_idle_q95)`.
- Bounds: the result is kept within [0.095, 0.987]. Fewer than 28 ready evaluations keeps the base threshold.
- A "settled-level" rule can only lower the threshold. It uses the median of 12 blocks of 20-evaluation maxima, with a 2.7-logit margin, which is about a 60 s quiet dwell.
- "Recalibrate after changing the room layout … After moving the device, restart it instead." — [TROUBLESHOOTING.md](https://github.com/francescopace/espectre/blob/main/docs/TROUBLESHOOTING.md)

**Debounce / hysteresis (ESPectre)** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- `motion_on_hits = 4` gives IDLE→MOTION in about 0.75–1.0 s.
- `motion_off_hits = 3` gives MOTION→IDLE in about 0.50–0.75 s.
- Evaluations happen every 250 ms.
- "Raise `motion_on_hits` if brief spikes trigger motion … Raise `motion_off_hits` if motion turns off during real movement." — [TROUBLESHOOTING.md](https://github.com/francescopace/espectre/blob/main/docs/TROUBLESHOOTING.md)

**Classic esp-radar heuristics**
- Robust statistics: trimmed mean for presence, median for motion.
- k-of-N outlier voting: 2 of 5.
- 3 s hold times.
- Empty-room training to set the thresholds.
- Source: [console_test/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/console_test/main/app_main.c)

**Generic CSI preprocessing (CSIKit example)** — [CSIKit README](https://github.com/Gi-z/CSIKit)
- `lowpass(x, 10, 100, 5)`: 10 Hz cutoff, 100 Hz sampling, order 5.
- `hampel(x, 10, 3)`: window 10, 3σ.
- `running_mean(x, 10)`.
- Install with `pip install csikit`. Readers: `get_reader()`, `IWLBeamformReader`, `NEXBeamformReader`, `CSVBeamformReader`, `PicoScenesBeamformReader`, `FeitCSIBeamformReader`. Amplitude via `csitools.get_CSI(csi_data, metric="amplitude")`.

**Phase handling** — [RuView signal crate README](https://github.com/ruvnet/wifi-densepose/blob/main/v2/crates/wifi-densepose-signal/README.md)
- RuView's signal crate implements "Conjugate Multiplication (`csi_ratio`) — SpotFi, SIGCOMM 2015", "Hampel Filter — WiGest 2015", and "Phase sanitization — Unwrapping, outlier removal, and smoothing".
- ESPectre found "Phase stayed at noise level, except a few tones on the strongest files" in its ESP32 stationary-presence probe — [ESPectre FEATURES.md](https://github.com/francescopace/espectre/blob/main/docs/FEATURES.md)

### Inferences
**Recommended hobby recipe** (composed from the cited parameters):
```python
FS = 100                       # pps
WIN = 100                      # 1 s
STEP = 25                      # evaluate every 250 ms
SUBC = [4,8,13,18,23,28,36,41,46,51,56,60]   # centered 64-bin indices
def turbulence(amp64):         # per packet
    a = amp64[SUBC]; return a.std() / max(a.mean(), 1e-6)
def hampel(x, k=7, t=5.0):
    med = np.median(x[-k:]); mad = np.median(np.abs(x[-k:]-med)) * 1.4826
    return med if abs(x[-1]-med) > t*mad else x[-1]
# calibration: collect 10–30 s of empty/quiet room -> metric values m_i
thr = np.quantile(m_quiet, 0.95) * margin     # margin ~1.2–2.0, tune per room
# runtime: metric = moving std (or lag-1 autocorr / IQR) of filtered turbulence over WIN
# state machine: 4 consecutive evals > thr -> MOTION; 3 consecutive < thr -> IDLE
```
- Use **amplitude only** on ESP32 for motion. Phase on single-antenna ESP32 is dominated by CFO/SFO/random offsets. Use conjugate multiplication only when two RX chains exist (Intel/Nexmon multi-core), or for advanced work.
- PCA is useful for vital signs and multi-subcarrier denoising: take the top 1–3 components of detrended amplitudes, then band-pass (Q5). For binary motion, the CV/variance approach is simpler and validated.
- Butterworth bands for a guide (from Q5 sources):

| Target | Band |
|---|---|
| Motion | ~0.5–10 Hz energy, or just variance |
| Breathing | 0.1–0.5 Hz (RuView) or 0.13–0.6 Hz (ESPectre analysis) |
| Heartbeat | 0.8–2.0 Hz (RuView) |

### Gaps
- No primary source compared Hampel parameters or PCA vs CV-turbulence on the same ESP32 data. ESPectre's FEATURES.md has extensive internal feature ablations, which I only skimmed.
- The exact trained logistic weights and train-idle statistics are in `ml_weights.*` / C++ sources, which I did not open.

---

## Q4. ML pipeline for activity / gesture / fall recognition and on-device (TinyML) inference

### Takeaway
For binary motion, a tiny MLP over hand-crafted, gain-invariant window features already gives about 99% F1 on ESPectre's multi-chip corpus. It has 529 parameters, ~5 KB RAM and microsecond inference, so you don't need a CNN.

For multi-class HAR, falls or gestures:
- Collect labeled 30–60 s single-label recordings over many sessions and rooms.
- Window them into 1–3 s segments.
- Use lineage-grouped cross-validation, with leave-room-out as the honest test.
- Start with SenseFi's model zoo (MLP/CNN/GRU/LSTM) on a PC.

On-device ESP32-S3 models in recent papers reach about 92% accuracy with ~230 ms latency. Cross-environment generalization remains the main failure mode.

### Cited Findings
**ESPectre High-Accuracy model** — [ESPectre ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- Topology: `Input(8) → Dense(24, ReLU) → Dense(12, ReLU) → Dense(1, Sigmoid)`, "Total parameter count: 529". Motion if p > 0.5.
- Features: `turb_iqr_over_mean_aggr, turb_autocorr, turb_zcr, l1_delta_lag_ratio, chan_shape_spread_subband, chan_shape_coherent_innovation_energy, chan_shape_excess_path, chan_shape_subband_kendall_lag_excess`. These are "gain-invariant ratio, correlation, crossing rate, or normalized channel-shape geometry". Inputs get log1p compression before inference.
- Host benchmark: 5,060 B persistent memory and 2.28 µs inference median, against 2,008 B / 0.95 µs for Lightweight — [ESPectre performance report](https://github.com/francescopace/espectre/blob/main/docs/performance/README.md)

**ESPectre data collection protocol** — [ESPectre ML_DATA_COLLECTION.md](https://github.com/francescopace/espectre/blob/main/docs/ML_DATA_COLLECTION.md)
- Labels: `empty`, `static_presence` (both map to IDLE) and `motion`.
- Commands: `./espectre collect --label empty --duration 60 --target <ip>`, and the same for the other labels.
- "Record `empty`, then `static_presence`, then `motion`. Aim for 30–60 seconds per recording and at least 10 recordings per label. Stay in one room per session, and vary your position and distance."
- "Use a label only if it is true for the whole recording; mixed recordings are not supported."
- Files are NPZ, one per device. Catalog fields: `environment`, `dataset_role` (`train` / `selection` / `holdout` / `exclude`), `low_rssi`, `long_recording`.
- Quality gate: the validator warns below 85% slot occupancy and fails below 70%.
- Privacy: "CSI contains no images or audio, but it is not anonymous."

**ESPectre training/evaluation methodology** — [ESPectre ML_TRAINING.md](https://github.com/francescopace/espectre/blob/main/docs/ML_TRAINING.md)
- Blocked, lineage-grouped cross-validation "so related recordings cannot cross folds".
- "Neighboring windows overlap almost entirely, so [a random] split checks convergence, not transfer to new sessions."
- "A claim about unseen rooms needs a room left out of all fitting and selection."
- Augmentation: rate scaling, loss, burst-loss and drift, used for fitting only.
- Promotion gates:

| Replay | Requirement |
|---|---|
| Paired replay | recall >95% and raw FP <5% |
| Short empty replay | zero effective alarms |
| Long empty replay | ≤2 alarms per recording |

- Leave-one-group-out diagnostics estimate transfer to unseen rooms or chips.

**ESPectre reported results** — [ESPectre performance report](https://github.com/francescopace/espectre/blob/main/docs/performance/README.md)
- Last update 2026-11-01. Corpus: 20 real paired datasets and 9 long quiet datasets across C3/C5/C6/ESP32/S3.
- Normal signal:
  - High Accuracy: recall 99.1–99.7%, precision 99.9–100%, FP 0.0–0.1%, F1 99.5–99.9% per chip.
  - Lightweight: F1 98.9–99.8% and FP up to 2.2% (max, C5).
- Holdout operational replay, Lightweight on a normal link: 8.56 idle alarms/h. One weak-link selection case reached 149 alarms/h. High Accuracy had 0 alarms/h. Max acquisition latency was about 1.8–2.3 s.
- Caveat stated by the author: "The holdout was inspected during development, so it is a regression set, not a sealed test."

**On-device HAR on ESP32-S3 (papers; abstract/snippet level)**
- A compact DenseNet variant on ESP32-S3 reached 92.43% accuracy at 232 ms inference latency — [MDPI Sensors 25(19):6220](https://www.mdpi.com/1424-8220/25/19/6220)
- STAR framework: ESP32-S3 used only for CSI acquisition, inference on a Rockchip RV1126 NPU. Reported 93.52% mean accuracy over seven activities and 99.11% presence detection with a 97.6k-parameter model — [arXiv 2510.26148](https://arxiv.org/pdf/2510.26148)
- A dataset uses four ESP32-S3-DevKitC-1 devices as transceiver pairs, covering 10 macro/micro movements with 166 subcarriers — [PMC11268129 (search snippet)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11268129)
- MambaLite-Micro: memory-optimized Mamba inference on MCUs (an option for sequence models) — [arXiv 2509.05488](https://arxiv.org/pdf/2509.05488)
- TensorFlow Lite Micro reference paper — [arXiv 2010.08678](https://arxiv.org/pdf/2010.08678)

**Benchmarks and model zoos**
- SenseFi (PyTorch) benchmarks MLP, LeNet, ResNet18/50/101, RNN, GRU, LSTM, BiLSTM, CNN+GRU and ViT on UT-HAR, NTU-Fi HAR, NTU-Fi HumanID and Widar. Run with `python run.py --model ResNet18 --dataset NTU-Fi_HAR`. Self-supervised: AutoFi. Paper: Yang et al., *Patterns* 4(3), 2023 — [SenseFi](https://github.com/xyanchen/WiFi-CSI-Sensing-Benchmark)
- Datasets listed in the Awesome WiFi CSI Sensing list — [Awesome-WiFi-CSI-Sensing](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing):

| Dataset | Content |
|---|---|
| MM-Fi | 40 subjects, CSI + RGB-D + LiDAR + mmWave |
| Widar 3.0 | 258K gesture instances, Intel 5300 |
| UT-HAR | 6 activities |
| NTU-Fi | 114 subcarriers, Atheros |
| WiAR | 16 activities |

**Fall detection**
- WiFall dataset: ESP32-S3, synchronized CSI + RSSI + timestamps, meeting room, 10 people, actions fall/jump/sit/stand/walk — [WiFall on Hugging Face](https://huggingface.co/datasets/RS2002/WiFall/blob/refs%2Fpr%2F1/README.md)
- A proof-of-concept ESP32 fall study uses two ESP32s with DWT and wavelet-scattering features. Accuracy is not given in the snippet — [arXiv 2611.15532](https://arxiv.org/pdf/2611.15532)
- Non-ESP32 references:
  - A Leeds deep-learning system reports >96% accuracy across four environments; FallDeFi reached a maximum of 88.9% — [White Rose eprint](https://eprints.whiterose.ac.uk/202278/8/Deep_Learning_Based_Fall_Detection_Using_WiFi_Channel_State_Information.pdf)
  - ENetFall (Intel 5300; 321 falls / 436 non-falls; 4 environments) — [ENetFall](https://github.com/yc541/ENetFall)

**Labeling tool:** Espressif `console_test` includes an "Action collection window" with target, delay, duration (e.g., 500 ms) and number fields. Data goes to `tools/data` — [console_test README](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/console_test/README.md)

**Camera-supervised labels:** RuView pairs MediaPipe (webcam) with ESP32 CSI for supervised fine-tuning — [RuView README](https://github.com/ruvnet/wifi-densepose)

### Inferences
**Suggested HAR pipeline for the guide:**
1. **Capture.** 100 pps HT20, amplitude of 52–56 data subcarriers, plus RSSI and the AGC/FFT gains where available (C5/C6 print `agc_gain`, `fft_gain`).
2. **Label.** Single-label 30–60 s recordings (ESPectre) or event-triggered clips (console_test style). For falls, use mattress-protected staged falls plus many daily-activity negatives (sit-down, lie-down, drop object). Optionally use a webcam with MediaPipe as ground truth.
3. **Preprocess.** Reorder (fftshift), drop guard/DC (optionally pilots), Hampel, normalize each packet by its L2 norm or use CV features (AGC robustness), then resample onto a fixed 100 Hz grid.
4. **Window.** 1–3 s windows with 50–75% overlap. Never split overlapping windows across train/test.
5. **Model.**
   - Baseline: features (variance, IQR, autocorr, zero-crossing rate, band energies, Doppler/FFT bins) → MLP or gradient boosting.
   - End-to-end: 1D-CNN or GRU on [time × subcarriers] (SenseFi zoo).
   - For ESP32-S3: an int8-quantized small CNN, exported to TFLite Micro or ESP-DL.
6. **Evaluate.** Leave-one-room-out and leave-one-session-out. Report per-class precision/recall/F1, false alarms per hour on long empty recordings, and detection latency.
- Accuracies in single-room papers (90–99%) should be expected to drop substantially in unseen rooms. Budget for per-room fine-tuning or calibration; RuView ships per-node LoRA adapters for this reason.

### Gaps
- I did not find a fully open, reproducible ESP32-S3 on-MCU TFLite-Micro CSI HAR repository with published accuracy. The papers found either offload inference or do not state the framework in accessible text.
- I found no reliable published ESP32 fall-detection accuracy that was evaluated cross-environment.

---

## Q5. Vital signs (breathing rate) extraction and realistic accuracy

### Takeaway
Breathing-rate estimation is feasible on ESP32 with a cooperative, **stationary single subject** close to the link. The usual chain is amplitude, detrend, PCA, a 0.1–0.5 Hz band-pass, then FFT peak or zero-crossing over a 20–60 s window.

A clinical validity study with off-the-shelf ESP32s at 100 Hz reported agreement within roughly ±1–1.3 BPM over 12–28 BPM. But ESPectre's own attempt to detect still presence from breathing on ordinary router links was weak and unstable (AUC ≈ 0.6). Expect breathing to work only in controlled geometry. Heart rate on hobby hardware should be treated as experimental.

### Cited Findings
**Clinical validity study (Alzaabi, Arslan, Polydorides, IEEE Access 2024)** — [DOAJ](https://doaj.org/article/af6425956d774801bfa35efac1f160c1); [IEEE DataPort](https://ieee-dataport.org/node/9552)
- Off-the-shelf ESP32, validated against a Neulog NUL-236 respiration belt.
- Validity of "[1.29, 1.06] BPM across 12 to 28 BPM" from Bland-Altman analysis. The notation is ambiguous in the abstract; likely limits of agreement.
- Protocol: 2-minute readings, 100 samples/s. Repeatability was tested at 14 BPM (30 readings).

**Other breathing studies**
- PulseFi (arXiv 2510.24744) reports best results with 20 s windows: MAE 0.09 breaths/min, MAPE 0.59%. It notes that 20 s contains 4–6 respiratory cycles. These are abstract-level figures, likely in controlled conditions — [PulseFi](https://arxiv.org/pdf/2510.24744)
- VitalCSI, on Raspberry Pi rather than ESP32: r² = 0.93, MAE = 1.20 brpm against an airflow reference — [Oxford Intelligent Earth](https://intelligent-earth.ox.ac.uk/node/4785291)
- COVID-Beat: ESP32 CSI amplitude for a stationary subject, "accuracy as high as 99.6%" (metric definition unclear) — [J. Comput. Des. Eng. 9(3):992](https://academic.oup.com/jcde/article/9/3/992/6590610)
- Sleep respiration with ESP32, 8 participants, against a Vernier respiration belt — [Applied Sciences 14(15):6458](https://mdpi.com/2076-3417/14/15/6458)

**RuView vital-sign chain** (vendor README, self-described) — [RuView README](https://github.com/ruvnet/wifi-densepose)
- Breathing: "Bandpass 0.1–0.5 Hz on wrapped phase, circular variance, zero-crossing BPM | 6–30 BPM".
- Heart rate: "Bandpass 0.8–2.0 Hz, zero-crossing BPM | 40–120 BPM".
- The README also says "Device-reported vitals are labelled as unvalidated."

**ESPectre negative evidence (2026-10/11)** — [ESPectre FEATURES.md](https://github.com/francescopace/espectre/blob/main/docs/FEATURES.md)
- Method: profiles normalized by L2 norm, 10 Hz bins, 60 s windows every 10 s, linear detrend per tone. Features: the fraction of 0.05–5 Hz power in the 0.13–0.6 Hz band over the top 3 PCs, plus a peak-concentration feature.
- Results:
  - Pooled window AUC was 0.63, ranging per chip from 0.42 (C6) to 0.79 (C3/S3).
  - "Only 8 of 50 presence files exceeded the empty-window q95."
  - The strongest files showed plausible 10–16 breaths/min.
  - In paired same-session tests, AUC was 0.93 (S3 hobby room) and 0.75 (ESP32 living room). With 30 s windows the ESP32 AUC fell to 0.62 / 0.51.
- Decision: "Not decidable from current data."

**Limitation statement (ESPectre):** "if you sit perfectly still, it will eventually report 'no motion' (like a PIR sensor would)" — [HA community thread / search summary](https://community.home-assistant.io/t/espectre-wi-fi-motion-detection-for-home-assistant/961251)

### Inferences
**Breathing pipeline for the guide** (composed from the parameters above):
1. Capture at 100 Hz from a dedicated TX→RX link (ESP-NOW or Null Data at a fixed MCS0 rate) with the subject 1–3 m from the link line and seated or lying still.
2. Take amplitude of the data subcarriers and normalize each packet by its L2 norm (AGC).
3. Decimate to 10–20 Hz.
4. Detrend linearly per subcarrier over a 30–60 s window, stepping every 5–10 s.
5. Run PCA and keep PC1–PC3, choosing the PC with the highest 0.1–0.5 Hz power fraction.
6. Apply a 4th-order Butterworth band-pass at 0.1–0.5 Hz (or 0.13–0.6 Hz).
7. Estimate the rate from the FFT/Welch peak (×60 = BPM), or from peak counting / zero crossings.
8. Gate the output with a motion detector (discard windows with motion) and a quality metric (peak concentration, SNR).

**Realistic hobby accuracy:**
- About ±1–2 BPM for a still, single, cooperative subject in good geometry (Alzaabi/VitalCSI-class results).
- It degrades sharply with distance, body orientation, other moving people, pets or fans, and weak links. ESPectre's AUC of about 0.6 on general router links illustrates this.
- Heart rate (0.8–2 Hz) on single-antenna ESP32 is near the noise floor and not validated in the sources found.

### Gaps
- I could not access full texts (arxiv/ncbi blocked) for exact filter orders, window lengths and degradation curves (distance, orientation, multiple people) in the breathing papers. The BreatheSmart paper (PMC9830631) characterizes these factors but could not be fetched.
- I found no validated ESP32 heart-rate accuracy figure.

---

## Q6. Practical pitfalls and tips (AGC, congestion, power save, antennas, obstacles, pets/fans, multiple people, time sync, channel selection, BLE)

### Takeaway
The biggest real-world killers are:
- packet-supply problems: routers that rate-limit ping, client isolation, BLE coexistence, mesh roaming, congested channels;
- AGC gain jumps;
- moving the device after calibration.

Mitigations:
- Use gain-invariant features or esp-csi gain compensation.
- Monitor slot occupancy (aim ≥85–90%).
- Pin the AP/BSSID and channel.
- Disable power save and roaming scans.
- Use external antennas.
- Recalibrate on layout changes.
- Treat periodic movers (fans, curtains, pets) as unsolved by binary motion detectors.

### Cited Findings
**AGC**
- ESPectre keeps AGC on and requires that "features must not depend on signal scale". It uses CV, ratios and correlations — [ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- esp-csi records the AGC/FFT gain baseline over the first 100 packets, then compensates or optionally forces the gain — [csi_recv/main/app_main.c](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv/main/app_main.c)
- ESPectre notes current callbacks expose "no selected per-packet scale", so exact hardware-gain correction is not available across chips — [FEATURES.md](https://github.com/francescopace/espectre/blob/main/docs/FEATURES.md)
- A WiSense write-up warns that AGC can make naive variance detectors mistake noise for motion — [wisense on PyPI (search snippet)](https://pypi.org/project/wisense/)

**Packet supply**
- "The most common cause [of stalled calibration] is a router that blocks or rate-limits ping. The log then shows `tx` near 100 but `rx` near zero." Fix: switch to `wifi_raw`, `dns` or `dns_tcp`.
- Also check client isolation, guest-network rules and VLANs — [TROUBLESHOOTING.md](https://github.com/francescopace/espectre/blob/main/docs/TROUBLESHOOTING.md)

**Busy channels**
- "On a busy channel, packets can arrive in back-to-back pairs after short gaps." Fix: set `csi_sample_spacing: distinct` — [TROUBLESHOOTING.md](https://github.com/francescopace/espectre/blob/main/docs/TROUBLESHOOTING.md)
- esp-csi: `ESP_ERR_ESPNOW_NO_MEM` means a congested channel; change channel. The examples default to channel 11 ("LESS_INTERFERENCE_CHANNEL") — [get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)

**Mesh Wi-Fi / roaming**
- "Roaming between access points changes the radio path and can make detection unstable. Pin the device to one access point … A fixed access-point channel helps."
- The ESPectre ESPHome component "always stops ESPHome's periodic roaming scans, because each one takes the radio off-channel for seconds" — [TROUBLESHOOTING.md](https://github.com/francescopace/espectre/blob/main/docs/TROUBLESHOOTING.md); [ESPHome README](https://github.com/francescopace/espectre/blob/main/src/cpp/frontend/esphome/README.md)

**Bluetooth coexistence** (measured on one ESP32-S3, `wifi_raw` at 100 pps) — [ESPectre ESPHome README](https://github.com/francescopace/espectre/blob/main/src/cpp/frontend/esphome/README.md)

| Setting | CSI occupancy |
|---|---|
| BLE disabled | ~89–94% |
| BLE scanning with coexistence on | ~52–57% |
| Passive 5 ms/100 ms scans with ESP-IDF software coexistence off (`CONFIG_ESP_COEX_SW_COEXIST_ENABLE: n`) | ~91–93% |

**Power save:** Espressif examples call `esp_wifi_set_ps(WIFI_PS_NONE)` on both TX and RX — [csi_send](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_send/main/app_main.c); [csi_recv](https://github.com/espressif/esp-csi/blob/master/examples/get-started/csi_recv/main/app_main.c). ESPectre: "Disabling Wi-Fi power save keeps the receiver awake and increases device power consumption" — [CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

**Antennas:** external IPEX/u.FL antennas beat PCB antennas, which have directivity and board interference — [esp-csi](https://github.com/espressif/esp-csi); [get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md). Seeed: XIAO ESP32S3 "can support 100m+ remote communication when connected with U.FL antenna" — [Seeed XIAO ESP32S3](https://www.seeedstudio.com/XIAO-ESP32S3-p-5627.html)

**Metal/obstacles:** keep the sensor out of metal enclosures and away from heavy obstacles — [SETUP.md](https://github.com/francescopace/espectre/blob/main/docs/SETUP.md)

**Hardware errors / bad frames**
- Drop frames with nonzero `rx_state`; on C5/C6 also nonzero `rxend_state` or cleared `rx_channel_estimate_info_vld`.
- `first_word_invalid` zeros the DC bin and +1 on classic layouts — [CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

**Chip-specific bug:** on ESP32-C6 rev 0.1 with ESP-IDF 5.5.5, received ACKs gave invalid CSI after Null Data/ESP-NOW transmissions ([esp-idf#19062](https://github.com/espressif/esp-idf/issues/19062)). So `wifi_raw` is unavailable on C6. C6 can still use received unicast ESP-NOW or padded Null Data (26-byte frame + FCS) at HT20 MCS0 — [CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

**5 GHz:** "ESP32-C5 also supports 5 GHz, but detection quality on 5 GHz has not been measured yet, so start with 2.4 GHz." — [SETUP.md](https://github.com/francescopace/espectre/blob/main/docs/SETUP.md)

**What motion detectors cannot do:** "ESPectre detects changes in the radio environment. It does not identify people, count them, prove a room is empty, or replace safety-certified security, medical, or emergency systems." — [ESPectre README](https://github.com/francescopace/espectre)

**Time sync**
- ESP32 clocks are unsynchronized. ESP32-CSI-Tool appends host timestamps (`serial_append_time.py`), supports `SETTIME:`, and has the AP push its time to STAs — [ESP32-CSI-Tool](https://github.com/StevenMHernandez/ESP32-CSI-Tool)
- ESPectre relies on per-packet RX timestamps and rejects duplicate/stale/out-of-order ones — [ALGORITHMS.md](https://github.com/francescopace/espectre/blob/main/docs/ALGORITHMS.md)
- RuView reports 99.56% ESP-NOW sync match for a dual-node C6 setup — [RuView README](https://github.com/ruvnet/wifi-densepose)

**Calibration hygiene**
- "If you moved the device after the first boot, restart it in its final position. Keep the room quiet until … calibration is complete." — [SETUP.md](https://github.com/francescopace/espectre/blob/main/docs/SETUP.md)
- Espressif: "Test in an unmanned environment." — [esp-csi](https://github.com/espressif/esp-csi)

**Pets in vehicles:** the RapidPD research system detects both humans and pets in vehicles using CSI across subcarriers — [arXiv 2504.00678](https://arxiv.org/html/2504.00678v1)

### Inferences
- **Pets, fans, curtains, robot vacuums:** a binary CSI motion detector will fire on any moving scatterer. Mitigations:
  - placement, so the link avoids the fan or curtain;
  - longer `motion_on_hits`;
  - spectral gating (periodic fan motion shows a narrow spectral line);
  - or an ML class for "non-human motion" trained on local data.
  None of the hobby sources document validated pet or fan rejection.
- **Multiple people:** simple detectors saturate. Counting or separating people needs multiple links or ML and is not provided by ESPectre.
- **Channel selection:**
  - Pick a fixed, least-congested 2.4 GHz channel (1/6/11) on the AP.
  - Disable auto-channel and band steering for the sensing SSID if possible.
  - Use a dedicated IoT SSID without client isolation.

### Gaps
- No source quantified false alarms from pets or ceiling fans on ESP32 CSI.
- No measured numbers on multi-person degradation for hobby builds.

---

## Q7. Open-source end-to-end projects and tutorials (CSI and RSSI), with reproducibility notes

### Takeaway
- **Most reproducible ESP32 path in late 2026:** ESPectre. It is ~9.9k GitHub stars, has a web flasher, an ESPHome built-in component, MQTT and Matter, and publishes a dataset, models and a performance report.
- **Official reference code:** Espressif esp-csi.
- **Legacy research path:** ESP32-CSI-Tool plus CSIKit.
- **RuView (ruvnet):** ambitious and popular, but self-reports retracted and unvalidated claims. Use it with caution.
- **RSSI-only:** simple variance-threshold scripts and research papers exist, but no polished OpenWrt or Home Assistant package was found.

### Cited Findings
**ESPectre (francescopace/espectre)** — [GitHub](https://github.com/francescopace/espectre); [HA community thread](https://community.home-assistant.io/t/espectre-wi-fi-motion-detection-for-home-assistant/961251); [Seeed guide](https://wiki.seeedstudio.com/xiao-esp32--series-espresense/)
- Repo stats: 9.9k stars, 749 forks, 959 commits, GPLv3.
- Flash it, provision Wi-Fi, keep the room quiet during calibration, walk-test, then stand-still test.
- Includes a dataset (`data/dataset_info.json`), model weights (`ml_weights.h/.py`), a feature analysis and ADRs.
- A Home Assistant Traffic Generator add-on (64-bit HA OS) or a Docker image can supply external traffic.
- Espressif lists ESPectre as a community project in esp-csi.
- Adafruit has an "ESPectre Human Detector for Feather" guide — [Adafruit Learn](https://learn.adafruit.com/espectre-human-detector-for-feather.md?view=all)

**Espressif esp-csi** — [GitHub](https://github.com/espressif/esp-csi)
- `get-started` (`csi_send`, `csi_recv`, `csi_recv_router`, plotting tool).
- `esp-radar/console_test` (GUI, calibration, labeling).
- `connect_rainmaker` (cloud reporting).
- `wifi_sensing_demo` (`esp_wifi_sensing` FSM, Web Serial tuning).
- Points to the Awesome-WiFi-CSI-Sensing paper list.

**ESP32-CSI-Tool** (Hernandez; ESP-IDF v4.3; active_sta / active_ap / passive; CSV over serial or SD; Python/MATLAB utilities) — [GitHub](https://github.com/StevenMHernandez/ESP32-CSI-Tool); [site](https://stevenmhernandez.github.io/ESP32-CSI-Tool/)

**CSIKit** (Python parsing/processing for Atheros, Intel IWL5300/AX200/AX210, Nexmon, ESP32, FeitCSI, PicoScenes) — [GitHub](https://github.com/Gi-z/CSIKit). Public datasets: [CSI-Data](https://github.com/Gi-z/CSI-Data)

**RuView / wifi-densepose (ruvnet)** — [GitHub README](https://github.com/ruvnet/wifi-densepose)
- Claims: presence, breathing, heart rate, pose; Home Assistant via MQTT discovery; Matter; ESP32-S3 at "$9" per node; an ESP32 mesh at ~$54.
- CLI: `npx @ruvnet/ruview@0.9.1 esp32 --watch`.
- Caveats in its own README:
  - The "older '100% presence' figure was measured on a single-class recording and has been retracted".
  - It now reports "82.3% held-out temporal-triplet accuracy".
  - "Device-reported vitals are labelled as unvalidated."
  - The CSI-only 17-keypoint pose model is "still first-cut".
  - The Docker quick start "runs with simulated data".
  - Its "unified RF world model" accuracy "is still synthetic until real-data validation".

**SenseFi** (benchmark, PyTorch) — [GitHub](https://github.com/xyanchen/WiFi-CSI-Sensing-Benchmark); paper list — [Awesome-WiFi-CSI-Sensing](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing)

**RSSI-only examples**
- RuView's Windows quick start reads RSSI via `netsh` and uses an RSSI-variance presence threshold (0.3 in its example). It notes 1 dBm quantization makes breathing impossible, and that walking between laptop and router causes 3–10+ dBm swings — [RuView issue #36](https://github.com/ruvnet/RuView/issues/36) (via search snippet)
- RuView's hardware table lists "Any WiFi … laptop, $0, RSSI-only: coarse presence and motion" — [RuView README](https://github.com/ruvnet/wifi-densepose)
- Riley Tuttle's ELE 543 report uses a moving variance of RSSI, with the threshold chosen by inspecting motion vs no-motion values — [report PDF](https://rileytuttle.github.io/pdfs/WifiMotionFinalReport.pdf)
- A Habr article tracks an RSSI baseline as a moving average from `iw dev` output on Linux — [Habr 536992](https://habr.com/en/articles/536992)
- "Blind Eye" (2025) detects motion and obstacles from Wi-Fi RSSI variations — [arXiv 2502.07493](https://arxiv.org/html/2502.07493v1)
- A Python project uses RSSI plus latency and says consumer RSSI is often stable, so it relies mainly on latency variance — [nishant1199816/WiFi-Based-Human-Detection](https://github.com/nishant1199816/WiFi-Based-Human-Detection-through-Signal-Analysis)
- HA forum: "Use WiFi RSSI to detect motion" — [HA community](https://community.home-assistant.io/t/use-wifi-rssi-to-detect-motion/907781). Another post says router-based Wi-Fi sensing "might not be implemented in, for example, OpenWrt for a long time" — [HA community: Wi-Fi sensing in Home Assistant](https://community.home-assistant.io/t/wi-fi-sensing-in-home-assistant/1022831) (search snippet)
- Hackaday (2026-01-28) covered an ESP32 person sensor needing "no special hardware". It notes that movement produces variance spikes much more detectable than RSSI changes alone — [Hackaday](https://hackaday.com/2026/01/28/make-your-own-esp32-based-person-sensor-no-special-hardware-needed) (search snippet; page not fetchable here)

**BLE alternative (not WiFi sensing, needs a carried device):** ESPresense ESP32 nodes scan BLE, report RSSI over MQTT to HA `mqtt_room`, and use fingerprinting and a Kalman filter. Users report room-to-room flicker and Apple background-tracking limits — [HA mqtt_room](https://www.home-assistant.io/integrations/mqtt_room/); [Seeed ESPresense guide](https://wiki.seeedstudio.com/xiao-esp32c3-espresense/)

**Standards / commercial context**
- IEEE 802.11bf-2025 (WLAN Sensing) was published on 26 September 2025 and approved on 28 May 2025 — [IEEE 802.11 announcement](https://grouper.ieee.org/groups/802/11/email/stds-802-11/msg09024.html); [ANSI webstore](https://webstore.ansi.org/standards/ieee/ieee80211bf2025)
- An experience paper on scaling WiFi sensing to millions of commodity home devices — [arXiv 2506.04322](https://arxiv.org/html/2506.04322v1) (title only)

### Inferences
**RSSI-only recipe for the guide:**
1. Sample the RSSI of one fixed link at ≥10 Hz:
   - ESP32 `rx_ctrl.rssi` on received ping replies;
   - the ESPHome `wifi_signal` sensor (much slower);
   - on Linux/OpenWrt, `iw dev wlan0 station dump` per station or `iw dev wlan0 link`.
2. Compute a moving variance over 2–5 s windows.
3. Set the threshold at μ+kσ of a 1–5 min empty-room baseline (k ≈ 3–5).
4. Debounce with k-of-N and hold timers.
5. Publish to HA via MQTT.

Expect walk-through detection only: no breathing, poor small-motion sensitivity, and AGC/rate-adaptation artifacts.

### Gaps
- No maintained OpenWrt package or HA integration for RSSI-variance motion was found. Nor was an ESPresense-style RSSI motion mode found.
- I could not fetch the Hackaday article to identify the exact project it covered.

---

## Q8. Secondary hardware paths: Raspberry Pi + Nexmon CSI, Intel AX200/AX210 (FeitCSI / PicoScenes)

### Takeaway
- **Raspberry Pi 3B+/4B/5 (bcm43455c0):** Nexmon CSI runs on Raspberry Pi OS Trixie/Bookworm with kernel 6.12 via `Makefile.rpi`.
  - It works in passive monitor mode only, so the Pi can't be on a network while sniffing.
  - A separate transmitter (ESP32/phone/router) must send frames on a known channel and MAC.
  - It gives up to 80 MHz CSI (256 subcarriers).
- **Intel AX200/AX210 (FeitCSI or PicoScenes on Linux):** gives 802.11a/g/n/ac/ax CSI up to 160 MHz, including 6 GHz.
- CSIKit parses all of these formats.

### Cited Findings
**nexmon_csi** — [nexmon_csi README](https://github.com/seemoo-lab/nexmon_csi)
- Supported chips:

| Chip | Firmware | Device |
|---|---|---|
| bcm43455c0 | 7_45_189 | Raspberry Pi 3B+/4B/5 |
| bcm4339 | — | Nexus 5 |
| bcm4358 | — | Nexus 6P |
| bcm4366c0 | 10_10_122_20 | Asus RT-AC86U |

- Up to 80 MHz, 802.11a/g/n/ac.
- Workflow:
  1. `makecsiparams -c 157/80 -C 1 -N 1 -m <macs> -b 0x88`
  2. `pkill wpa_supplicant`
  3. `ifconfig wlan0 up`
  4. `nexutil -Iwlan0 -s500 -b -l34 -v<base64>`
  5. Monitor mode (bcm43455c0: `iw phy … interface add mon0 type monitor`)
  6. `tcpdump -i wlan0 dst port 5500`
- UDP payload: magic `0x1111` (2 bytes, changed by PR #256), source MAC (6), sequence (2), core/stream (2), chanspec (2), chip version (2), then CSI. CSI is 64/128/256 × 4 bytes for 20/40/80 MHz. On bcm43455c0 it is interleaved int16 real/imag.

**Recent kernels and Pi 5** (maintainer tutorial in discussion #395) — [nexmon_csi discussion #395](https://github.com/seemoo-lab/nexmon_csi/discussions/395)
- Pi 5: set `kernel=kernel8.img` (disable the 16k-page kernel).
- On aarch64: add armhf libs plus the `libisl.so.10`/`libmpfr.so.4` symlinks, and install python2.7.
- Build nexutil with `make install USE_VENDOR_CMD=1`, then `setcap cap_net_admin+ep /usr/bin/nexutil`.
- `make -f Makefile.rpi install-firmware`, then `unmanage`, then `reload-full`.
- `nexutil -s500 -b -l34 -v<config>`, then `nexutil -m1`, then `tcpdump -i wlan0 dst port 5500`.
- Tested on Raspberry Pi OS Lite 64-bit Trixie (24.11.2025). Also reported on Bookworm with kernel 6.12.
- "Monitor mode disconnects the interface from any network."
- `make -f Makefile.rpi restore-wifi` restores normal Wi-Fi.
- One Pi 4B user reported a lock-up on the nexutil command, with no resolution in the thread.

**CSIKit:** a Nexmon reader exists, and a modified nexmon_csi fork (mzakharo/nexmonster) adds RSSI and Frame Control fields — [CSIKit README](https://github.com/Gi-z/CSIKit)

**FeitCSI** — [FeitCSI GitHub](https://github.com/KuskoSoft/FeitCSI); docs at [feitcsi.kuskosoft.com](https://feitcsi.kuskosoft.com/)
- "First open-source tool that enables CSI extraction and injection frames for all formats (802.11a/g/n/ac/ax) in all bandwidths (20/40/80/160 MHz) from commodity intel NICs AX200/AX210."
- Supports 6 GHz (5945–7125 MHz), depending on the NIC.
- Runs on Linux (x86-64, ARM).
- Distributed as source/binary, a VM image and a live USB.

**PicoScenes** supports Intel AX200/AX210 and USRP SDRs — [PicoScenes](https://ps.zpj.io/) (via [CSIKit](https://github.com/Gi-z/CSIKit))

**Driver/firmware notes:** Intel does not support CSI extraction officially; research groups use modified iwlwifi drivers. AX210 firmware `ty-a0-gf-a0-59.ucode` and kernel ≥5.10 are reported — [Intel community thread](https://community.intel.com/t5/Wireless/Looking-for-Driver-and-Firmware-Documentation-for-the-AX210/m-p/1596471)

**Research NIC price:** RuView lists Intel 5300 / Atheros AR9580 research NICs at about $50–100 with 3×3 MIMO CSI — [RuView README](https://github.com/ruvnet/wifi-densepose)

### Inferences
- **Choose the Pi/Nexmon path** when you need 80 MHz bandwidth (finer multipath resolution) and a Linux host for Python processing. Pair it with an ESP32 or phone transmitting at fixed rate on the configured channel and MAC filter.
- **Choose the AX210 path** for 160 MHz / Wi-Fi 6/6E research, injection, and two RX chains, which enable conjugate-multiplication phase cleaning.
- Both are poorer than ESP32 for low-cost, always-on deployment: higher power and cost, firmware fragility on kernel updates, and monitor-mode exclusivity.

### Gaps
- FeitCSI CLI flags and current release version could not be read (docs site not fetched; the GitHub page shows no releases).
- I found no measured maximum CSI rate for Nexmon on Pi 5.

---

## Q9. Suggested bill of materials (approx. USD) and phased roadmap

### Takeaway
- **Minimal motion sensor:** one ESP32 board (~$5–10) on the existing router. ESP32-C6, C5 or S3 is preferred, ideally with a u.FL antenna.
- **Robust pair:** two to three boards (~$20–30).
- **Research rigs:** add a Pi 4/5 (Nexmon) or an AX210 laptop.
- **Roadmap:**
  1. Raw CSI plotting.
  2. Calibrated presence/motion with HA integration.
  3. Labeled datasets and HAR models.
  4. Breathing on a dedicated link.
  5. Fall detection or on-device ML last.

### Cited Findings
**Board and kit prices**
- Seeed XIAO ESP32-S3: USD 7.49 (pin-header package), with U.FL antenna support — [Seeed](https://www.seeedstudio.com/XIAO-ESP32S3-p-5627.html)
- XIAO ESP32-C6: listed at £5.20–£9.60 at The Pi Hut (conflicting listings) and $21.99 at Newegg (ships from China). DigiKey notes "U.FL Antenna(s) Not Included" — [The Pi Hut](https://thepihut.com/products/seeed-xiao-esp32c6); [Newegg](https://www.newegg.com/p/3D0-0052-000B7); [DigiKey](https://www.digikey.ca/en/products/detail/seeed-technology-co-ltd/113991254/24613066)
- RuView price claims: ESP32-S3 "$9" per node, ESP32-C6-DevKit "$6–10", 3–6 node mesh "~$54", ESP32 plus Cognitum Seed "~$140" — [RuView README](https://github.com/ruvnet/wifi-densepose)

**Chip recommendations**
- Espressif recommends C5/C6 and external antennas — [get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)
- ESPectre supports ESP32/S2/S3/C3/C5/C6. Its performance report shows all of C3/C5/C6/ESP32/S3 achieving ≥98.9% recall with the Lightweight profile on normal links — [ESPectre performance](https://github.com/francescopace/espectre/blob/main/docs/performance/README.md)

**Phase-2 acceptance targets used by ESPectre:** recall >95% and FP rate <5%; zero effective alarms in short empty replays — [ESPectre performance](https://github.com/francescopace/espectre/blob/main/docs/performance/README.md); [ML_TRAINING.md](https://github.com/francescopace/espectre/blob/main/docs/ML_TRAINING.md)

### Inferences
**Suggested BOM.** Prices are approximate. Items without a source citation are my estimates, flagged "est."

| Item | Qty | Approx. USD | Note |
|---|---|---|---|
| ESP32-S3 (XIAO) or ESP32-C6/C5 dev board | 1–3 | 7.5 each (S3, Seeed) | C6/C5 preferred by Espressif |
| 2.4 GHz u.FL/IPEX external antenna | 1–3 | est. 2–5 each | not sourced |
| USB-C cables plus 5 V USB power supplies | 1–3 | est. 5–10 each | not sourced |
| Existing Wi-Fi router (2.4 GHz, 802.11n) | 1 | 0 | fix channel, allow ICMP |
| Optional: Home Assistant host (existing) | — | 0 | ESPHome / MQTT |
| Optional research: Raspberry Pi 4/5 (Nexmon) | 1 | est. 50–80 | not sourced |
| Optional research: Intel AX210 M.2 card | 1 | est. 20–35 | not sourced |
| Optional: tripod mounts / 3D-printed enclosure (non-metal) | — | est. 5 | |

**Phased roadmap:**
1. **Phase 0 (1–2 days): raw CSI.**
   - Flash esp-csi `csi_send` and `csi_recv` (or `csi_recv_router`).
   - Plot with `csi_data_read_parse.py`.
   - Verify ~100 pps, occupancy, and visible amplitude changes when walking.
2. **Phase 1 (1 week): reliable motion/presence.**
   - Flash ESPectre (ESPHome or Native/MQTT) or implement the Q3 recipe.
   - Calibrate an empty-room baseline and tune `motion_on_hits`/threshold.
   - Measure false alarms per hour over a ≥10 min (ideally overnight) empty recording, plus recall on scripted walk-throughs.
   - Integrate with HA automations.
3. **Phase 2 (2–6 weeks): activity recognition.**
   - Collect ≥10 recordings × 30–60 s per class per room across sessions.
   - Train feature+MLP, then a CNN/GRU (SenseFi).
   - Evaluate leave-one-room-out.
   - Deploy a quantized model on ESP32-S3 or run inference on a hub.
4. **Phase 3 (research): vital signs.**
   - Dedicated TX–RX link at 100 Hz and a still subject.
   - Breathing pipeline (Q5), validated against a respiration belt with Bland–Altman.
   - Heart rate only as an experiment.
5. **Phase 4: falls / safety.**
   - Staged falls dataset (WiFall-style), event-level metrics, alarm escalation logic.
   - Never market it as a certified safety device, per ESPectre's own disclaimer.

### Gaps
- No authoritative late-2026 prices for ESP32-C5/C6 DevKitC, external antennas, Raspberry Pi 5 or AX210 were retrieved. The table marks these as estimates.

---

## Q10. Application angle: WiFi sensing for occupant safety and health in a small confined habitat (cabin, vehicle, space-analog)

### Takeaway
No published WiFi-CSI study in space habitats or habitat analogs was found. The closest evidence:
- **In-vehicle child-presence detection** with WiFi CSI (DeepCPD, RapidPD, a Wi-Fi Alliance industry demo).
- **NASA/TRISH-adjacent contactless RF / radar vital-sign work.**

A confined, metal-rich cabin is plausibly favorable for presence and breathing (short distances, strong multipath) but hostile to false-alarm control: fans, pumps and life-support equipment vibrate constantly. Any such application needs a site-specific dataset and conservative alarm logic.

### Cited Findings
**In-vehicle child-presence detection**
- DeepCPD (May 2025) uses the CSI autocorrelation function with a deep network. It reports a 91.45% child detection rate at a 6.14% false-alarm rate, and notes prior approaches struggle to distinguish adults from children — [arXiv 2505.08931](https://arxiv.org/html/2505.08931v1)
- RapidPD (Apr 2025) uses CSI across subcarriers to detect humans and pets in vehicles, implemented on commercial Wi-Fi chipsets and tested in real vehicles — [arXiv 2504.00678](https://arxiv.org/html/2504.00678v1)
- Wi-Fi Alliance describes a child-presence demo by Murata, NXP and Origin Wireless: "when the car is unoccupied … the CSI does not fluctuate" — [Wi-Fi Alliance](https://www.wi-fi.org/node/38885)
- A USPTO filing describes in-vehicle wireless sensing with presence detection, seat occupancy, and child/adult classification modules — [USPTO 12352844](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12352844)

**Space and analog habitats**
- Baylor College of Medicine's TRISH lists an innovation project on "non-contact sleep, vitals and behavior sensing to predict and protect astronaut health" (title-level evidence only) — [BCM Center for Space Medicine / TRISH](https://bcm.edu/academic-centers/space-medicine/translational-research-institute/research/trish-innovations/non-contact-sleep-vitals-and-behavior-sensing-to-predict-and-protect-astronaut-health)
- A 2007 Italian feasibility study modeled a UWB radar on or under a spacesuit to track breathing and heart rate without skin contact. It was a design study, not a crew trial — [SPIE News](https://www.spie.org/news/5321-new-sensors-could-evaluate-astronauts-vital-signs-in-flight)
- NASA Spinoff describes an RF monitor (licensed to Advanced TeleSensors) that measures heart rate and breathing from several feet away, aimed at clinical use — [NASA Spinoff](https://spinoff.nasa.gov/node/11530)
- The Analog Astronaut Training Centre (Poland) is a 57 m² analog habitat covered in a 2024 preprint on remote sensing in analog missions. Contactless vital sensing is not shown in the excerpts — [Preprints.org 202409.2138](https://www.preprints.org/manuscript/202409.2138)
- A 2026 Frontiers review covers astronaut vital-sign monitoring techniques; radar/WiFi not confirmed in the excerpts — [Frontiers in Physiology 2026](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2026.1956853/full)
- A 2023 review of radar contactless vital-sign monitoring — [arXiv 2307.09101](https://arxiv.org/pdf/2307.09101)

**Safety disclaimer precedent:** ESPectre explicitly does not "replace safety-certified security, medical, or emergency systems" — [ESPectre README](https://github.com/francescopace/espectre)

### Inferences
**Design notes for a confined-cabin build:**
- Use a **dedicated TX/RX pair** (ESP-NOW or Null Data) rather than a router link, so sensing doesn't depend on habitat network traffic. Use multicast or one transmitter with several receivers for multiple zones (bunk, galley, hygiene).
- **Calibrate per operating mode:** life-support fans on/off, hatch positions. Record long "empty-but-machinery-running" baselines to measure alarms per hour, as in ESPectre's long-quiet gate.
- **Fall detection:** combine a sudden high-energy CSI event, then sustained stillness, then no recovery within N seconds, with escalation to a voice check or wearable. Use breathing presence (if validated in that geometry) as a "person still alive / present" corroborator, not a medical measurement.
- **Use 2.4 GHz HT20 first**, where ESPectre's validation exists. Check RF compatibility and EMC with other habitat systems.
- **Privacy advantage over cameras** is a key selling point in crewed confined spaces. Note ESPectre's caution that CSI "is not anonymous".

### Gaps
- No peer-reviewed WiFi-CSI deployment in a spacecraft, ISS, HERA, or Mars/Moon analog habitat was found.
- No data on CSI behavior in all-metal small enclosures (e.g., resonance, very strong static multipath) from hobby sources. The vehicle studies are the closest proxy.
