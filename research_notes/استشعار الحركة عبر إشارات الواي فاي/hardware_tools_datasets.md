# DIY WiFi Motion Sensing: Hardware, CSI Firmware Tools, Open-Source Software and Public Datasets (state as of early December 2026)

Research method note (for the report writer): I read primary sources directly where I could: GitHub READMEs, raw ESP-IDF documentation source, GitHub commit/release pages and discussions, and PyPI metadata. Three official sites could not be reached from the research environment: docs.espressif.com, ps.zpj.io (PicoScenes) and feitcsi.kuskosoft.com. Facts about those come from the same content mirrored on GitHub (the ESP-IDF docs source) or from web-search snippets, and I mark them that way. The GitHub API was also blocked, so I could not collect star counts. Maintenance dates come from commit and release pages, changelogs and PyPI.

---

## 1. ESP32 family (Espressif esp-csi, ESP-IDF CSI API, chips, community projects, cost)

### Takeaway
Every current ESP32 chip can capture CSI through the official ESP-IDF API: ESP32, S2, S3, C3, C5, C6 and C61. It is the cheapest (about $8–30 per board) and easiest route. It also has the most active maintenance: Espressif's esp-csi was updated in April 2026, and ESPectre had releases through November 2026. The catches are a single antenna, 20 MHz in practice, the int8 data format and some chip-specific quirks. Wi-Fi 6 HE-LTF CSI (245 subcarriers at 20 MHz) is documented for the ESP32-C5. Espressif itself now recommends the C5 and C6 as the best chips for CSI.

### Cited Findings
**Official repository and examples**
- Espressif's esp-csi repository says: "All ESP32 series support CSI, including ESP32 / ESP32-S2 / ESP32-C3 / ESP32-S3 / ESP32-C5 / ESP32-C6 / ESP32-C61." License: Apache-2.0. — [espressif/esp-csi](https://github.com/espressif/esp-csi)
- esp-csi examples:
  - `get-started`: `csi_recv` (receiver), `csi_send` (sender), `csi_recv_router` (a router is the sender, triggered by ESP32 ping) and `tools/csi_data_read_parse.py` (a live graphical viewer).
  - `esp-radar`: `connect_rainmaker` (uploads CSI to Espressif's RainMaker cloud), `console_test` (an interactive console for CSI capture and human-activity detection) and `wifi_sensing_demo`. The last one does "motion and human presence detection on top of the `esp_wifi_sensing` component, with on-site training, LED feedback, and a browser-based Web Serial monitor." — [esp-csi README](https://github.com/espressif/esp-csi)
- The `wifi_sensing_demo` uses a sensing finite-state machine (FSM): `esp_wifi_sensing_fsm_create()`. It monitors three channels (the connected AP plus two fixed peer MAC addresses), registers ACTIVE/INACTIVE callbacks, and can keep CSI traffic flowing with `esp_wifi_sensing_fsm_ping_router_start()`. — [wifi_sensing_demo README](https://github.com/espressif/esp-csi/blob/master/examples/esp-radar/wifi_sensing_demo/README.md)
- Espressif documents three ways to get CSI:
  1. The ESP32 pings the router and measures CSI on the reply. One board is enough, but results depend on where the router is and which Wi-Fi protocol it uses.
  2. Two ESP32s ping the router and one measures the other's packets.
  3. A dedicated sender broadcasts while hopping channels and several ESP32s receive. Espressif calls this "the highest detection accuracy and reliability." — [esp-csi README](https://github.com/espressif/esp-csi)
- Espressif's hardware advice:
  - "The effect of external IPEX antenna is better than PCB antenna, PCB antenna has directivity."
  - Test in an unmanned environment.
  - The get-started guide recommends the ESP32-C5 ("supports dual-band Wi-Fi … one of the best RF chips available") or the ESP32-C6 ("the best RF chip among the currently released models").
  - Use an external antenna and keep the two boards more than 1 m apart.
  - Flash at 921600 baud. — [esp-csi README](https://github.com/espressif/esp-csi); [get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)
- Output format: CSV lines `CSI_DATA,id,mac,rssi,rate,sig_mode,mcs,bandwidth,smoothing,not_sounding,aggregation,stbc,fec_coding,sgi,noise_floor,ampdu_cnt,channel,secondary_channel,local_timestamp,ant,sig_len,rx_state,len,first_word,data`. ESP32-C5 and C6 use a different field set that adds `fft_gain` and `agc_gain`. "The order of LTF is: LLTF, HT-LTF, STBC-HT-LTF." — [get-started README](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)
- Espressif ranks chips for CSI as ESP32-C5 > ESP32-C6 > ESP32-C3 ≈ ESP32-S3 > ESP32. This comes from a web-search summary of Espressif's ESP-Techpedia page, which I could not open. — [ESP-CSI Solution (Espressif Techpedia)](https://docs.espressif.com/projects/esp-techpedia/en/latest/esp-friends/solution-introduction/esp-csi/esp-csi-solution.html)
- Maintenance:
  - Latest esp-csi commits: Apr 22, 2026 ("update_csi_viewer_html & add esp wifi sensing example"), Mar 18, 2026, Mar 3, 2026 ("update readme for new chip") and Feb 14, 2026 (README now recommends ESPectre).
  - The Releases section is empty, so versions are not tagged. — [esp-csi commits](https://github.com/espressif/esp-csi/commits/master); [esp-csi](https://github.com/espressif/esp-csi)

**ESP-IDF CSI API (wifi_csi_config_t and callbacks)**
- Configuration steps:
  1. Enable `CONFIG_ESP_WIFI_CSI_ENABLED`.
  2. Register a callback with `esp_wifi_set_csi_rx_cb()`.
  3. Configure with `esp_wifi_set_csi_config()` (`wifi_csi_config_t`).
  4. Enable with `esp_wifi_set_csi()`.
- The callback "runs from Wi-Fi task. So, do not do lengthy operations in the callback function." Post the data to a queue instead.
- Because a connected station only receives packets from its AP, "it is suggested to enable sniffer mode to receive more CSI data by calling `esp_wifi_set_promiscuous()`." — [ESP-IDF docs source, wifi-vendor-features.rst](https://github.com/espressif/esp-idf/blob/master/docs/en/api-guides/wifi-driver/wifi-vendor-features.rst) (rendered at [docs.espressif.com](https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/wifi.html#wi-fi-channel-state-information))

**Classic chips (ESP32, S2, C3, S3): 802.11n only**
- Each subcarrier value is 2 bytes of signed int8: imaginary part first, then real.
- Total CSI bytes per packet:
  - non-HT 20 MHz (LLTF only): 128 bytes (64 subcarrier indices).
  - HT20 (LLTF + HT-LTF): 256 bytes.
  - HT20 with STBC (adds STBC-HT-LTF): 384 bytes.
  - HT40: 384 bytes, or 612 bytes with STBC.
- If `first_word_invalid` is true, "the first four bytes of CSI data is invalid due to a hardware limitation."
- Usable subcarriers: 802.11a/g "52 total, 48 usable"; 802.11n 20 MHz "56 total, 52 usable"; 802.11n 40 MHz "114 total, 108 usable." — [ESP-IDF docs source](https://github.com/espressif/esp-idf/blob/master/docs/en/api-guides/wifi-driver/wifi-vendor-features.rst)

**ESP32-C5: Wi-Fi 6 / HE, dual-band**
- Each packet carries either LLTF or HT/VHT/HE-LTF CSI, not both. The choice is made by `acquire_csi_force_lltf` in `wifi_csi_acquire_config_t`.
- Byte counts:
  - LLTF: 106 bytes (53 subcarriers).
  - HT20 / VHT20: 114 bytes (57 subcarriers); 228 bytes with STBC.
  - HT40: 234 bytes; 468 bytes with STBC.
  - HE20 SU: 490 bytes. The subcarrier range is −122 to +122: "245 total, 242 usable."
- `acquire_csi_he_stbc_mode` selects HE-LTF1, HE-LTF2, or even sampling across both.
- `rx_channel_estimate_info_vld` = 1 means the CSI is valid.
- The ESP-IDF master docs have CSI sections only for esp32/s2/c3/s3 and esp32c5. There is no separate ESP32-C6 or C61 section, even though esp-csi lists both chips as supported. This is my own observation from the doc source. — [ESP-IDF docs source](https://github.com/espressif/esp-idf/blob/master/docs/en/api-guides/wifi-driver/wifi-vendor-features.rst)

**ESPectre (most mature community motion-sensing project, 2025–2026)**
- What it is: "Turn an ESP32 into a private, local Wi-Fi motion sensor." It ships ready-to-flash firmware, an embeddable C++ SDK, an Arduino library, a MicroPython version, browser tools (a flasher that needs desktop Chrome 151+), a host CLI, an open dataset and open model weights. — [francescopace/espectre](https://github.com/francescopace/espectre)
- Hardware and integrations:
  - Supported boards: ESP32-C6, C5, C3, S3, S2 and classic ESP32. It needs "a normal Wi-Fi 4 (802.11n) network on 2.4 GHz."
  - Integrates with Home Assistant (through ESPHome or MQTT discovery) and appears as a standard Matter occupancy sensor. Matter is tested with Google Home, Apple Home and Home Assistant.
  - Offers a local HTTP API. "One board covers one area, so plan on one board per room."
  - It "does not identify people, count them, prove that a room is empty." — [ESPectre README](https://github.com/francescopace/espectre)
- License: GPLv3, plus an optional commercial license for closed-source firmware (the ESPHome frontend stays GPLv3-only). Espressif lists it in esp-csi as a recommended community project. ESPectre also upstreamed CSI methods into mainline MicroPython `network.WLAN` (PR #18460). — [ESPectre README](https://github.com/francescopace/espectre)
- Maintenance: 3.0.0 on 2026-10-07 ("Wi-Fi sensing SDK, standalone firmware, and browser tools"), 3.1.0 on 2026-11-01, 3.2.0 on 2026-11-11 (Arduino library), 3.2.2 on 2026-11-25. 3.0.0-rc3 (2026-09-26) added ESP-IDF 6 support. — [ESPectre CHANGELOG](https://github.com/francescopace/espectre/blob/main/docs/CHANGELOG.md)
- **Measured ESP32 CSI packet rates (ESPectre's own lab tests):**
  - At 100 UDP markers/s, the ESP32, C3, C5, C6 and S3 each delivered about 100.0 CSI/s with zero device drops.
  - Highest rate with less than 1% drops: ESP32 about 498/s over HTTP; C3 about 992/s, C5 about 1,736/s, C6 about 1,242/s and S3 about 3,218/s, all over USB.
  - Larger buffers (16/64) improve throughput at a cost of about 11 KB of RAM. — [ESPectre CSI guide](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)
- **Airtime cost of active sensing:**
  - At 100 cycles/s, ping traffic uses about 4.2% airtime per device (a projected 42% for 10 devices on one channel).
  - Null-data `wifi_raw` uses about 1.3%; true multicast UDP uses 1.5% no matter how many devices listen. — [ESPectre CSI guide](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)
- **Pitfalls documented by ESPectre:**
  - On ESP32-C6 revision 0.1 with ESP-IDF 5.5.5, ACKs gave invalid CSI ([esp-idf#19062](https://github.com/espressif/esp-idf/issues/19062)), so `wifi_raw` mode is disabled on C6.
  - Broadcast traffic "does not give reliable HT20 CSI".
  - `first_word_invalid` hits the DC bin and subcarrier +1.
  - ESPectre accepts only the 20 MHz lltf20, ht20 and vht20 layouts: "HE20 and wider channels are rejected."
  - If the station sends no uplink, the AP changes how it transmits and an empty room can look like motion. — [ESPectre CSI guide](https://github.com/francescopace/espectre/blob/main/docs/CSI.md)

**Other ESP32 tools**
- ESP32-CSI-Tool (Steven M. Hernandez):
  - Three sub-projects: `active_sta`, `active_ap` and `passive` (listens on channel 3 by default). Output goes to serial and an SD card.
  - "Requires version (v4.3) of ESP-IDF". Baud rates of 921600 or more are recommended ("The higher baud rate the better!"). — [ESP32-CSI-Tool README](https://github.com/StevenMHernandez/ESP32-CSI-Tool)
  - Last commit Mar 29, 2023, so it is effectively unmaintained. — [ESP32-CSI-Tool commits](https://github.com/StevenMHernandez/ESP32-CSI-Tool/commits/master)
- Wi-ESP (Muhammad Atif et al., WRL Lab at KIST, South Korea): an ESP32 802.11n CSI tool that can run standalone. Published 2020 in the Journal of Computational Design and Engineering (DOI 10.1093/jcde/qwaa048). — [Wi-ESP project page](https://wrlab.github.io/Wi-ESP); [wrlab/Wi-ESP](https://github.com/wrlab/Wi-ESP)
- RuView / "WiFi DensePose" (ruvnet), a viral 2025–2026 project:
  - Claims presence, people counting, breathing and heart rate, pose (17 keypoints) and "see through walls" sensing from ESP32 CSI. Integrates with Home Assistant, Matter and Apple Home. — [ruvnet/RuView](https://github.com/ruvnet/RuView)
  - CNX Software reports a controversy ("some claim it's fake"). Commenters called it "AI slop", reported randomly generated values in an older `csi_extractor.py` and found no video demos.
  - Project materials reportedly admit pose accuracy is limited (2.5% PCK@20) and that classic ESP32 and C3 are not supported. — [CNX Software, 2026-03-26](https://www.cnx-software.com/2026/03/26/ruview-project-leverages-esp32-nodes-for-presence-detection-pose-estimation-and-breathing-heart-rate-monitoring/); [Home Assistant forum thread](https://community.home-assistant.io/t/has-anyone-actually-gotten-ruview-wifi-densepose-to-work-in-real-world/1002053)
- There is also a Rust crate, esp-csi-rs (v0.6.2). — [docs.rs esp-csi-rs](https://docs.rs/crate/esp-csi-rs/0.6.2)
- A 2025–2026 proof-of-concept fall-detection study used ESP32 CSI. — [arXiv 2611.15532](https://arxiv.org/pdf/2611.15532)

**Cost**
- Espressif's ESP32-C5-DevKitC-1 (dual-band Wi-Fi 6) launched at about $15 on AliExpress in April 2025; Newegg resellers charge about $47. — [Hackster](https://www.hackster.io/news/espressif-s-dual-band-esp32-c5-finally-lands-on-the-15-esp32-c5-devkitc-1-development-board-549233d8db52); [CNX Software](https://cnx-software.com/2025/04/30/esp32-c5-mass-production-esp32-c5-devkitc-1-board/?amp=1)
- Boards with an external antenna:
  - Waveshare ESP32-C5 Mini with external FPC antenna: $7.99–8.99.
  - Waveshare ESP32-C5-WIFI6-KIT: $9.99–13.99.
  - DFRobot FireBeetle 2 ESP32-C5-U: $10.40.
  - DFRobot ESP32-S3-DevKitC-1: $29.
  - (prices from web-search snippets) — [Waveshare ESP32-C5 Mini](https://www.waveshare.com/product/esp32-related/boards-kits/esp32-c5/esp32-c5-mini-kit.htm); [Waveshare C5 kit](https://www.waveshare.com/product/esp32-c5-wifi6-kit-n16r4.htm); [DFRobot search](https://www.dfrobot.com/search-esp32%20c5%20devkitc%201.html)

### Inferences
- For a beginner building a room motion or presence sensor in late 2026, the best path is an ESP32-C5 or C6 with an external antenna, running ESPectre (Home Assistant or Matter) or Espressif's `esp_wifi_sensing` / `wifi_sensing_demo`. Hardware costs about $10–30 per room.
- ESP32 is a single-antenna (SISO) receiver. CSI is int8, and subcarriers number 52–64 (HT20) up to 114 (HT40) on classic chips, or 245 (HE20) on the C5. That is enough for motion and presence detection and simple activity recognition. It is weaker than multi-antenna NICs (network interface cards) for angle of arrival or fine-grained tasks.
- ESP32-CSI-Tool appears in many papers but is pinned to ESP-IDF v4.3 and frozen since 2023. New projects should use esp-csi or ESPectre.
- RuView should be described as unverified and controversial, not as a reference implementation.

### Gaps
- I could not confirm the exact CSI layout table for ESP32-C6 and C61. The ESP-IDF docs source has no section for them, and docs.espressif.com was unreachable.
- I could not confirm whether any ESP32 exposes HE40 or 5 GHz 40 MHz CSI in practice. ESPectre limits itself to 20 MHz.
- I found no official ESPHome core CSI component. The Home Assistant route goes through ESPectre's ESPHome frontend, an external component.

---

## 2. Raspberry Pi / Broadcom: Nexmon CSI (seemoo-lab)

### Takeaway
Nexmon CSI patches Broadcom firmware to extract per-frame CSI (802.11a/g/n/ac, up to 80 MHz). It supports four chips: bcm43455c0 (Raspberry Pi 3B+/4B/5), bcm4339 (Nexus 5), bcm4358 (Nexus 6P) and bcm4366c0 (Asus RT-AC86U, 4x4). A December 2025 maintainer tutorial (`Makefile.rpi`) removed the need for a patched kernel driver, and it is confirmed working on Pi 5 with kernel 6.12. Setup is still fiddly: monitor mode only, no injection, and traffic must come from another device. The Pi's chip is 1x1.

### Cited Findings
- Supported chips and firmware:
  - bcm4339, firmware 6_37_34_43 (Nexus 5)
  - bcm43455c0, firmware 7_45_189 (Raspberry Pi 3B+/4B/5)
  - bcm4358, firmware 7_112_300_14_sta (Nexus 6P)
  - bcm4366c0, firmware 10_10_122_20 (Asus RT-AC86U)
  - Extracts "CSI of OFDM-modulated Wi-Fi frames (802.11a/(g)/n/ac) on a per frame basis with up to 80 MHz bandwidth." — [seemoo-lab/nexmon_csi](https://github.com/seemoo-lab/nexmon_csi)
- Workflow:
  1. `makecsiparams` builds a base64 configuration (for example `-c 157/80 -C 1 -N 1 -m <MAC filter> -b 0x88`).
  2. `nexutil` loads it.
  3. Monitor mode is enabled.
  4. CSI arrives as UDP packets on port 5500 (source 10.10.10.10), one packet per core and spatial stream per frame.
  - CSI payload is 64, 128 or 256 × 4 bytes for 20, 40 or 80 MHz. bcm4339 and bcm43455c0 use int16 real/imag; bcm4358 and bcm4366c0 use a custom floating-point format.
  - MATLAB readers are provided. — [nexmon_csi README](https://github.com/seemoo-lab/nexmon_csi)
- Breaking change: merging PR #256 changed the magic bytes from 0x11111111 to 0x1111, so older parsers break. — [nexmon_csi README](https://github.com/seemoo-lab/nexmon_csi)
- Old setup paths:
  - The Pi path documented for kernels 4.19, 5.4 and 5.10 needs the patched firmware build plus libisl and libmpfr workarounds.
  - Nexus phones need "Android NDK r11c (use exactly this version!)".
  - The RT-AC86U needs an aarch64 cross-toolchain. — [nexmon_csi README](https://github.com/seemoo-lab/nexmon_csi)
- **Pi 5 and recent kernels:**
  - Maintainer jlinktu posted Discussion #395 on Dec 1, 2025. It was tested on a Pi 5 with Raspberry Pi OS Lite 64-bit Trixie (image of 24 Nov 2025). Setup requires `kernel=kernel8.img` (a non-16k-page kernel) and uses the 7_45_189 patch.
  - Confirmed on kernel 6.12 (Dec 17, 2025) and on Pi 4B (Jul 2026). A Bookworm image needed an earlier version of Makefile.rpi.
  - Stated limits: monitor mode means wlan0 cannot join a network while capturing, and packet injection is not part of nexmon_csi. — [nexmon_csi Discussion #395](https://github.com/seemoo-lab/nexmon_csi/discussions/395)
- FAQ pitfalls:
  - CSI is extracted only when traffic is present. A frame-injecting transmitter or `iperf` traffic between two devices is recommended.
  - On Pi 3B+/4B, listen on `wlan0`, not `mon0`.
  - Stop wpa_supplicant.
  - Check the chanspec with `nexutil -k`. — [nexmon_csi README](https://github.com/seemoo-lab/nexmon_csi)
- Porting: "If your device features a Broadcom/Cypress Wi-Fi chip chances are high that this project can be ported to it." — [nexmon_csi README](https://github.com/seemoo-lab/nexmon_csi)
- Community forks offer prebuilt binaries: nexmonster/nexmon_csi and nexmon_csi_bin. — [nexmonster/nexmon_csi](https://github.com/nexmonster/nexmon_csi)
- Related pitfall: on Raspberry Pi OS Trixie (kernel 6.12.47, Pi 5), BCM43455 firmware crashes in concurrent STA+AP mode. — [raspberrypi/linux#7092](https://github.com/raspberrypi/linux/issues/7092)
- Example research use: "Motion Detection using CSI from Raspberry Pi 4". — [arXiv 2111.09091](https://arxiv.org/pdf/2111.09091)

### Inferences
- Choose a Pi with Nexmon when you need 40/80 MHz CSI (128–256 subcarrier bins, much finer than ESP32), 5 GHz operation and a Linux host in one box. The Pi's bcm43455c0 is still single-antenna. Of the supported devices, only the RT-AC86U (bcm4366c0, 4x4) gives multi-antenna MIMO CSI, and it has been discontinued for years, so expect to buy it used.
- Plan on a second device as transmitter (another Pi, a phone or an AP running iperf, or a nexmon injector). Plan also on separate network connectivity for the Pi (Ethernet), because wlan0 is in monitor mode.
- Difficulty: medium to hard. The Dec 2025 Makefile.rpi lowered the barrier a lot, but the project remains research-grade.

### Gaps
- I did not verify that 80 MHz capture works on the Pi 5 specifically. The tutorial does not state it, although the chip table supports 80 MHz for bcm43455c0.
- I did not obtain the date of the last commit to nexmon_csi. The latest dated activity I found is the Dec 2025 tutorial and replies through Oct 2026.
- AX-CSI (University of Brescia) reportedly extends CSI extraction to Broadcom 802.11ax routers. I could not verify its chips or bandwidths; a PDF exists at [ans.unibs.it/assets/documents/axcsi.pdf](https://ans.unibs.it/assets/documents/axcsi.pdf).

---

## 3. Intel NICs: Linux 802.11n CSI Tool (IWL5300), and AX200/AX210 via FeitCSI, VesperCSI and PicoScenes

### Takeaway
The classic Intel 5300 tool (2011) reports 30 subcarrier groups × 3 antennas (802.11n, 20/40 MHz). It underpins most legacy datasets (Widar3.0, SignFi, UT-HAR, WiAR), but it is tied to old kernels and old cards. Modern Intel Wi-Fi 6/6E cards (AX200/AX210) can export CSI for 802.11a/g/n/ac/ax at up to 160 MHz, including 6 GHz on the AX210. Three tools do this: FeitCSI (free, open-source), its 2026 GPL-3.0 redesign VesperCSI, and PicoScenes (free core with paid SDR features).

### Cited Findings
- Linux 802.11n CSI Tool (Halperin et al.):
  - "The IWL5300 provides 802.11n channel state information in a format that reports the channel matrices for 30 subcarrier groups." These are spread across the 56 subcarriers of a 20 MHz channel or the 114 of a 40 MHz channel.
  - Uses "the Intel WiFi Link 5300 wireless NIC with 3 antennas".
  - Firmware debug mode "records CSI for each correctly received 802.11n packet." — [Linux 802.11n CSI Tool](https://dhalperi.github.io/linux-80211n-csitool/); [FAQ](https://dhalperi.github.io/linux-80211n-csitool/faq.html)
- Kernel constraints: the official install checks out a tag matching the kernel's major.minor version. Community ports were tested on Ubuntu 16.04/18.04 with kernel 4.15. — [installation](https://dhalperi.github.io/linux-80211n-csitool/installation.html); [spanev/linux-80211n-csitool](https://github.com/spanev/linux-80211n-csitool)
- A typical 5300 deployment (from the WiAR dataset): "T400 laptop, 5300 card. Sample rate: 30Hz. Three antennae." — [WiAR](https://github.com/linteresa/WiAR)
- **FeitCSI** (Hutar, Brida, Machaj, University of Žilina; cited as 2023):
  - Describes itself as "the first open-source tool that enables CSI extraction and injection frames for all formats (802.11a/g/n/ac/ax) in all bandwidths (20/40/80/160 MHz) from commodity intel NIC AX200, AX210." Supports 6 GHz (5945–7125 MHz) depending on the NIC. Offers a CLI, a GUI, a live USB image and a VM image.
  - It is "unlocked for all supported bands", and users are responsible for legal compliance. — [KuskoSoft/FeitCSI](https://github.com/KuskoSoft/FeitCSI)
- FeitCSI releases:
  - v1.0.0: first release.
  - v1.1.0: UDP socket output and TX antenna selection.
  - v2.0.0: Fine Timing Measurement (FTM), an "upgrade iwlwifi driver to support new kernel versions", host timestamps and custom MAC.
  - The release page does not show years. — [FeitCSI releases](https://github.com/KuskoSoft/FeitCSI/releases)
- FeitCSI's README criticises PicoScenes. Treat this as a competitor's claim:
  - PicoScenes "work only on CPU with SSE4.2 or AVX2 and you need to have Ubuntu 20.04 LTS".
  - Its EULA requires affiliation details and collects hardware and file statistics.
  - FeitCSI, by contrast, runs on any Linux architecture (x86-64, ARM) with a PCIe slot. — [FeitCSI README](https://github.com/KuskoSoft/FeitCSI)
- **VesperCSI** (arXiv 2610.22581, Oct 2026):
  - An open-source, GPL-3.0 redesign of FeitCSI for Intel AX200/AX210 on amd64 and aarch64 Linux, with a loadable plugin interface.
  - On Raspberry Pi CM4 receivers at a 2,500 frames/s burst target, it kept about 99.0–99.1% of frames versus about 44–47% for FeitCSI (search summary of the paper). — [VesperCSI arXiv 2610.22581](https://arxiv.org/html/2610.22581v1)
- AX210 160 MHz limit: an Intel support technician said AX210 160 MHz works only on channels 36–64 and 100–128, not 169–177 (UNII-4). — [Intel community](https://community.intel.com/t5/Wireless/AX210-is-not-able-to-connect-to-the-network-which-operates-on-5/m-p/1723100)
- Wi-Fi 7 Intel BE200: OpenWrt users warn that BE200 is constrained by Intel LAR (location-aware regulatory) for 320 MHz. — [OpenWrt forum](https://forum.openwrt.org/t/banana-bpi-r4-wifi7-status/201051/484)
- **Cross-platform study** "Same Signal, Different Story" (Portner, Gringoli, Hollick, Asadi; arXiv 2605.26836, May 2026; IEEE IoT Journal, DOI 10.1109/JIOT.2026.3667804):
  - Compares IWL5300, AX210, Qualcomm Atheros, Broadcom, ESP32 and USRP X310 receiving identical precoded signals.
  - Finds automatic gain control (AGC) and consistent subcarrier nonlinearities are the main sources of cross-device differences. A gain-alignment step recovers "up to 75%" of the accuracy lost in cross-device HAR. Data and code are released. — [arXiv 2605.26836](https://arxiv.org/abs/2605.26836)

### Inferences
- AX210 + FeitCSI (or VesperCSI) on a Linux PC or Pi CM4 is the best value for researchers who want wide-band CSI: 160 MHz, about 2,000 subcarriers at HE160, 2 antennas and 6 GHz. Card cost is low (a guess, not checked: roughly $15–30 for an M.2 module), but you need an M.2/PCIe host.
- The Intel 5300 matters mainly for reproducing legacy datasets. The cards are discontinued, the tool needs old kernels (around 4.15 / Ubuntu 18.04 or older), and it is 802.11n only.
- Expect a dataset collected on one card to transfer poorly to another without calibration (per arXiv 2605.26836).

### Gaps
- I could not reach feitcsi.kuskosoft.com, so I could not confirm FeitCSI's exact OS/kernel matrix, AX211/BE200 support or release years.
- I could not find authoritative figures on maximum CSI packet rate for the AX210 or 5300, apart from VesperCSI's 2,500 fps test.
- No source confirmed CSI export from Intel BE200 (Wi-Fi 7).

---

## 4. Qualcomm Atheros: Atheros CSI Tool (ath9k) and OpenWrt options

### Takeaway
The Atheros CSI Tool extracts 802.11n CSI from ath9k chips (AR9580, AR9590, AR9344, QCA9558) on Ubuntu or OpenWrt routers. It gives 56 subcarriers (20 MHz) or 114 (40 MHz) per antenna pair, with up to 3x3 MIMO. This is finer than the Intel 5300, and it is the hardware behind NTU-Fi and MM-Fi. It is legacy 802.11n hardware. CSI from newer Qualcomm drivers (ath10k/ath11k) is mentioned on forums but poorly documented.

### Cited Findings
- Atheros-CSI-Tool (Yaxiong Xie, WANDS group, Prof. Mo Li):
  - "Research-grade Wi-Fi CSI extraction for commodity Atheros 802.11n (ath9k) NICs on Linux." Validated chipsets: AR9580, AR9590, AR9344, QCA9558. License: GPL.
  - Documentation covers Ubuntu and OpenWRT. A separate user-space capture app exists. — [xieyaxiongfly/Atheros-CSI-Tool](https://github.com/xieyaxiongfly/Atheros-CSI-Tool); [project site](https://wands.hk/external/wifi/AtherosCSI/index.html); [user-space app](https://github.com/xieyaxiongfly/Atheros-CSI-Tool-UserSpace-APP)
- Parsing example: csiread reads Atheros files with `tones=56` (20 MHz) and up to 3 RX × 2 TX. — [citysu/csiread](https://github.com/citysu/csiread)
- NTU-Fi was "collected using Atheros CSI Tool and has a higher resolution of subcarriers (114 per pair of antennas)". — [SenseFi repo](https://github.com/xyanchen/WiFi-CSI-Sensing-Benchmark); [Awesome-WiFi-CSI-Sensing](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing)
- MM-Fi's CSI came from TP-Link N750 APs running Atheros CSI Tool firmware: 5 GHz, 40 MHz, 1 TX × 3 RX, 114 subcarriers. — [arXiv 2410.16303](https://arxiv.org/pdf/2410.16303) (secondary); [MM-Fi paper](https://arxiv.org/abs/2305.10345)
- An OpenWrt forum thread remarks that CSI "is supported by the ath9k/ath10k and ath11k drivers". This is only a brief comment. Another user asking how to get CSI from a QCA9984 (ath10k) router got no answer. — [OpenWrt forum: CSI for Wi-Fi sensing](https://forum.openwrt.org/t/csi-for-wi-fi-sensing/190521)
- PicoScenes also supports the QCA9300 (AR9300 family) and can measure several NICs at once (QCA9300 + IWL5300 + SDR). — [PicoScenes paper arXiv 2010.10233](https://arxiv.org/html/2010.10233)

### Inferences
- A cheap route is a used TP-Link router with an ath9k chip, or an AR9580/AR9590 mini-PCIe card in a PC, running the Atheros CSI Tool. It needs custom kernel or OpenWrt builds and is an old platform. Use it mainly to stay comparable with NTU-Fi and MM-Fi.

### Gaps
- I found no documented, working CSI extraction procedure for ath10k or ath11k (Wi-Fi 5/6 Qualcomm).
- I could not confirm the date of the last commit to the Atheros-CSI-Tool repository. The README was clearly rewritten recently (new badges and wands.hk links), but its date is unknown.

---

## 5. PicoScenes platform

### Takeaway
PicoScenes (Zhiping Jiang et al.) is the broadest CSI middleware. It handles Intel AX200/AX210 (Tx, Rx, CSI and injection, including 6 GHz and 160 MHz), Intel 5300, Qualcomm QCA9300, and SDRs (USRP and others) concurrently. The core is closed-source under a EULA. Most features are free, but advanced SDR features need a paid Pro license.

### Cited Findings
- Licensing:
  - "The majority of features are available free of charge, while a license fee is required for certain advanced features, only for SDR frontends."
  - The paid "Pro" license unlocks all features and adds support.
  - NI (China) collaborates with PicoScenes so that a PSLP-PRO-DBL license is provided "free of charge for each USRP Series SDR" (terms truncated in the snippet).
  - A 2023 license update reportedly "removed all limitations for COTS NICs (6 GHz band, 11ax 80/160 MHz CBW packet injection and more)."
  - All of this is from web-search snippets of the official pages, which I could not open directly. — [PicoScenes Features & License](https://ps.zpj.io/manual/features_pricing.html); [ps.zpj.io](https://ps.zpj.io/); [wifisensing.io PicoScenes page](https://www.wifisensing.io/building-applications/platforms/picoscenes)
- PicoScenes is described as "the exclusive platform that supports packet injection (Tx), receiving, and CSI measurement on Intel AX210/AX200 NIC". FeitCSI later contested this by claiming its own injection support. — [wifisensing.io](https://www.wifisensing.io/building-applications/platforms/picoscenes); [FeitCSI](https://github.com/KuskoSoft/FeitCSI)
- Open parts: the Plugin Development Kit (wifisensing/PicoScenes-PDK) is GPL-3.0, with Demo, EchoProbe and Packet Forwarder plugins. General issues go to a GitLab tracker. The VesperCSI paper describes the core as licensed, with only the PDK open. — [PicoScenes-PDK](https://github.com/wifisensing/PicoScenes-PDK); [wifisensing GitHub org](https://github.com/wifisensing); [VesperCSI](https://arxiv.org/html/2610.22581v1)
- OS and CPU constraints claimed by a competitor: Ubuntu 20.04 LTS and a CPU with SSE4.2/AVX2. — [FeitCSI README](https://github.com/KuskoSoft/FeitCSI)
- Python parsing: CSIKit and csiread (experimental) parse PicoScenes formats. — [CSIKit](https://github.com/Gi-z/CSIKit); [csiread](https://github.com/citysu/csiread)

### Inferences
- PicoScenes fits labs mixing COTS NICs and SDRs, or needing multi-NIC synchronized capture. For a hobbyist, FeitCSI or VesperCSI (AX210) avoids EULA and OS lock-in. Privacy-sensitive users should read the EULA.

### Gaps
- ps.zpj.io was unreachable, so I could not confirm the current (2026) version, Ubuntu versions, Pro price, BE200 / Wi-Fi 7 support or HackRF support. HackRF support in particular is unverified.

---

## 6. Software-defined radio (USRP, WARP, openwifi) and mmWave alternatives

### Takeaway
SDRs give complete PHY control and access to raw CSI, but at much higher cost and complexity. openwifi (Zynq FPGA + AD9361) is the open full-stack Wi-Fi option with built-in CSI and "CSI radar" side channels. The USRP X310 serves as a reference receiver in 2026 cross-platform studies. mmWave radar is mainly a companion modality in multimodal datasets (XRF55, MM-Fi), and 802.11bf now standardizes 60 GHz sensing.

### Cited Findings
- openwifi:
  - Dual-licensed: AGPLv3, or a commercial license for advanced or closed use.
  - App notes cover CSI (CSI, frequency offset and equalizer output through a `side_ch.ko` side-channel module), a CSI fuzzer, and "CSI radar: Moving detection. Joint radar and communication" using self-Tx CSI in full-duplex.
  - Supported boards: Xilinx ZC706/ZC702/ZCU102/ZedBoard + FMCOMMS2/3/4, ADRV9361-Z7035, ADRV9364-Z7020, MicroPhase antsdr (enhanced ADALM-PLUTO) and antsdr_e200, sdrpi, and low-cost Zynq 7020 + AD9361 boards (neptunesdr, LibreSDR, PlutoSky R2). Some boards need a Vivado license.
  - A remote testbed (w-iLab.t) is available. — [open-sdr/openwifi](https://github.com/open-sdr/openwifi); [openwifi CSI app note](https://github.com/open-sdr/openwifi/blob/master/doc/app_notes/csi.md)
- "Software Defined Radio (SDR) platforms, such as USRP and WARP, provide CSI measurements at 2.4GHz, 5GHz, and 60GHz." — [Awesome-WiFi-CSI-Sensing](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing)
- A USRP X310 was the SDR reference in the 2026 cross-platform receiver study. — [arXiv 2605.26836](https://arxiv.org/abs/2605.26836)
- PicoScenes supports USRP SDRs as frontends; advanced SDR features are paid. — [PicoScenes features](https://ps.zpj.io/manual/features_pricing.html)
- mmWave in datasets: XRF55 uses a 60–64 GHz mmWave radar alongside WiFi and RFID. MM-Fi includes mmWave radar, LiDAR, RGB-D and WiFi CSI. — [XRF55](https://aiotgroup.github.io/XRF55); [MM-Fi](https://github.com/ybhbingo/MMFi_dataset)
- IEEE 802.11bf-2025 covers sensing below 7.125 GHz and above 45 GHz (60 GHz DMG sensing). — [IEEE 802.11bf (ANSI webstore)](https://webstore.ansi.org/standards/ieee/ieee80211bf2025); [IEEE Beyond Standards](https://standards.ieee.org/beyond-standards/ieee-802-11bf-aims-to-enable-a-new-application-of-wlan-technology-wlan-sensing)

### Inferences
- SDR routes suit PHY or ISAC research, not motion sensors. Rough costs (my estimate, not checked): low-cost Zynq+AD9361 boards about $200–500; USRP B210 about $2k+; USRP X310 and Xilinx dev kits several thousand dollars. Difficulty is very hard because of FPGA images, Vivado and timing.
- For pure motion or presence sensing, a 60 GHz mmWave radar module is a non-WiFi alternative with better spatial resolution, but it is a different product category.

### Gaps
- I did not check current USRP or openwifi board prices.
- I could not confirm WARP's maintenance status; WARP v3 is generally considered legacy.

---

## 7. Routers/APs with CSI, Wi-Fi 6/7 chipsets, commercial sensing and 802.11bf

### Takeaway
The newest DIY trend (2025–2026) is CSI from MediaTek Filogic routers on OpenWrt through mt76 driver patches, with no firmware patching: MT7981 (OpenWrt One, Xiaomi AX3000T) and MT7986 (GL.iNet GL-MT6000). These give Wi-Fi 6, 80 MHz, 256-subcarrier CSI over several chains. Commercially, WiFi motion is sold as router software (Cognitive Systems on Broadcom, Plume, Comcast, Origin AI on NXP). IEEE 802.11bf was published in September 2025, but I found no confirmed consumer chipset exposing an 802.11bf sensing API to DIY users.

### Cited Findings
- MtkCSIdump: CSI extraction on MediaTek chips "done purely through mt76 driver patches, with no firmware changes". It provides squashfs images for two MT7981 routers (OpenWrt One and Xiaomi Mi AX3000T) and notes that Wi-Fi 7 cards might need a different CSI interpretation. — [OpenWrt forum: CSI Extraction for MediaTek based Wi-Fi chipsets](https://forum.openwrt.org/t/csi-extraction-for-mediatek-based-wi-fi-chipsets/244703)
- ekstra-csi:
  - An Apache-2.0 library tested on OpenWrt 24.10. It reads the mt76 netlink vendor interface directly and keeps source MAC, RSSI, SNR and sequence numbers, which MtkCSIdump discards.
  - On an OpenWrt One (MT7981B) at BW80, the author reports 256 subcarriers across up to 6 chains. — [OpenWrt forum: ekstra-csi](https://forum.openwrt.org/t/ekstra-csi-full-metadata-csi-extraction-for-mt76-on-openwrt/247100)
- GL-MT6000 Router CSI Toolkit: runs on an MT7986 router with OpenWrt and an existing mt76 CSI patch. A small daemon streams 80 MHz, 256-subcarrier 5 GHz CSI over UDP to a host. The scripts are MIT-licensed. A 10-minute test produced 57,293 per-chain records (about 95.5 records/s). — [RTL-SDR.com](https://www.rtl-sdr.com/router-csi-toolkit-capturing-80-mhz-wi-fi-channel-state-information-from-a-gl-mt6000-router/)
- ZTECSITool: an MT7916-based 802.11ax CSI tool for a commercial AP, supporting Linux and Windows. — [arXiv 2506.16957](https://arxiv.org/pdf/2506.16957)
- Broadcom routers through Nexmon: Asus RT-AC86U (bcm4366c0, 80 MHz, 4x4). — [nexmon_csi](https://github.com/seemoo-lab/nexmon_csi)
- **IEEE 802.11bf-2025** was published on 26 September 2025 as Amendment 4, "Enhancements for Wireless LAN Sensing". It modifies the MAC and the HE and EHT PHY service interfaces for sensing at 1–7.125 GHz and above 45 GHz, supporting bistatic and multistatic sensing. — [ANSI webstore](https://webstore.ansi.org/standards/ieee/ieee80211bf2025); [DIN Media](https://www.dinmedia.de/en/standard/ieee-802-11bf/396264893); [overview arXiv 2310.17661](https://arxiv.org/pdf/2310.17661)
- Commercial sensing:
  - Cognitive Systems' WiFi Motion is "standard for customers developing products using Broadcom's new Wi-Fi 6/6E mesh and access point systems". — [Lightwave](https://www.lightwaveonline.com/broadband/article/55031708/cognitive-systems-brings-motion-sensing-to-broadcoms-wi-fi-6-6e-access-points)
  - Plume announced Motion Aware (powered by WiFi Motion) at CES 2020. Comcast folded WiFi Motion into Xfinity Shield in August 2026. — [Wikipedia: WiFi Sensing](https://www.Wikipedia.org/wiki/WiFi_Sensing)
  - Origin AI launched a "Compatible With Origin" SoC program in January 2026 that mentions 802.11bf, and announced an NXP collaboration (i.MX 9 and tri-radio Wi-Fi). — [finanzen.net press release](https://www.finanzen.net/nachricht/aktien/origin-ai-launches-compatible-with-origin-program-to-meet-industry-demand-for-scalable-wifi-sensing-and-accelerate-integration-across-global-soc-platforms-15389258); [iConnect007](https://iconnect007.com/article/148444/origin-ai-nxp-team-up-to-accelerate-embedded-wifi-sensing-for-the-smart-home/148441/ein)
  - A November 2026 market brief claims Qualcomm and MediaTek are "reported to be embedding" 802.11bf. This is unconfirmed by the vendors. — [Meticulous Research brief](https://www.meticulousresearch.com/meticulous-next/wi-fi-sensing-outlook-2026-2033)

### Inferences
- For a DIY user wanting Wi-Fi 6 multi-antenna CSI at 80 MHz from a cheap off-the-shelf box, an MT7981 or MT7986 OpenWrt router with ekstra-csi, MtkCSIdump or the GL-MT6000 toolkit is now the most interesting option. My unverified price guess: roughly $30–150 per router. These projects are young forum-level tools (2025–2026), so expect rough edges.
- Commercial "WiFi Motion" products (ISP routers, Plume, Comcast) give presence and motion alerts without coding, but expose no raw CSI.

### Gaps
- I found no primary Qualcomm, MediaTek or Broadcom announcement of an end-user 802.11bf sensing API.
- I did not obtain GitHub links or commit dates for MtkCSIdump and ekstra-csi; only the forum threads are cited.

---

## 8. Python / ML software libraries and frameworks

### Takeaway
For parsing, use CSIKit (all major formats, including ESP32, FeitCSI and PicoScenes) or csiread (fast Cython). Both are lightly maintained: last releases were Feb 2024 and Oct 2024. For deep learning, SenseFi (PyTorch, 2023) is the standard benchmark. 2025–2026 research has moved to WiFi foundation models pretrained on millions of CSI samples, but I could not verify that their code is public.

### Cited Findings
- CSIKit:
  - `pip install csikit`, Python 3.8+. Parses "Atheros, Intel (IWL5300/AX200/AX210), Nexmon, ESP32, FeitCSI and PicoScenes (USRP, etc) formats". Offers processing and visualisation, CSV/JSON export and a CLI (`csikit --graph …`).
  - The companion CSI-Data repository collects public datasets. — [Gi-z/CSIKit](https://github.com/Gi-z/CSIKit)
  - Latest PyPI release: 2.5 on 2024-02-02. — [PyPI csikit](https://pypi.org/project/csikit/)
- csiread:
  - A fast Cython parser for Intel 5300, Atheros, nexmon_csi and ESP32-CSI-Tool; PicoScenes support is "experimental". Claims "at least 15 times faster than the implementation in Matlab" and offers real-time plotting. MIT license.
  - Latest PyPI release: 1.4.1 on 2024-10-12. — [citysu/csiread](https://github.com/citysu/csiread); [PyPI csiread](https://pypi.org/project/csiread/)
- SenseFi (Yang et al., Patterns, Cell Press 2023):
  - "The first open-source benchmark and library for WiFi CSI human sensing, implemented by PyTorch."
  - Models: MLP, LeNet, ResNet18/50/101, RNN, GRU, LSTM, BiLSTM, CNN+GRU and ViT. Datasets: UT-HAR, NTU-Fi HAR, NTU-Fi HumanID and Widar.
  - Supports supervised and self-supervised training. Pre-trained weights are on Google Drive. It uses PyTorch 1.12, and Windows needs path edits. — [xyanchen/WiFi-CSI-Sensing-Benchmark](https://github.com/xyanchen/WiFi-CSI-Sensing-Benchmark); [arXiv 2207.07859](https://arxiv.org/abs/2207.07859)
- Awesome-WiFi-CSI-Sensing: a curated list of papers, datasets and code. — [Marsrocky/Awesome-WiFi-CSI-Sensing](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing)
- Vendor and tool-specific helpers:
  - Espressif `csi_data_read_parse.py` (PyQt live viewer). — [esp-csi get-started](https://github.com/espressif/esp-csi/blob/master/examples/get-started/README.md)
  - ESPectre's host CLI (`./espectre collect`), feature-analysis docs and published ML weights in C++ and Python. — [ESPectre](https://github.com/francescopace/espectre)
  - Nexmon MATLAB readers. — [nexmon_csi](https://github.com/seemoo-lab/nexmon_csi)
- **Foundation models (2025–2026):**
  - "Scale What Counts, Mask What Matters" (arXiv 2511.18792, Nov 2025) pretrains masked-autoencoder models on more than 1.3 M samples from 14 datasets (4 devices, 2.4/5/6 GHz). It finds that a larger model gives only marginal cross-domain gains, so data is the bottleneck. — [arXiv 2511.18792](https://arxiv.org/abs/2511.18792v1)
  - AM-FM (arXiv 2602.11200, 2026) is "the first foundation model for ambient intelligence and sensing through WiFi", pretrained on 9.2 M unlabeled CSI samples and evaluated on 9 downstream tasks. — [arXiv 2602.11200](https://arxiv.org/html/2602.11200)
  - WiFo-2 (arXiv 2511.22222) is a generalist wireless model pretrained on 11.6 billion CSI points from 8 sources, covering 12 communication and sensing tasks. — [arXiv 2511.22222](https://arxiv.org/pdf/2511.22222)
  - Related language-grounded or multimodal work: HoloLLM (arXiv 2505.17645), "Talk is Not Always Cheap" text-prompted sensing (arXiv 2504.14621) and Zero-Fi zero-shot HAR (arXiv 2607.26381). — [HoloLLM](https://arxiv.org/pdf/2505.17645); [arXiv 2504.14621](https://arxiv.org/pdf/2504.14621); [Zero-Fi](https://arxiv.org/pdf/2607.26381)
- Cross-device calibration code: the "Same Signal, Different Story" collection and processing code is released as open source. — [arXiv 2605.26836](https://arxiv.org/abs/2605.26836)

### Inferences
- Practical pipeline in 2026: capture (ESP32 / Nexmon / AX210) → parse with CSIKit (broad) or csiread (fast) → train a baseline with SenseFi models → for cross-environment robustness, consider foundation-model pretraining recipes once their code is released.
- Both parsers are ageing. Expect breakage with new formats, such as Nexmon after PR #256 or the ESP32-C5/C6 CSV layout; you may need custom parsers.

### Gaps
- I could not confirm GitHub repositories or released weights for AM-FM, "Scale What Counts" or WiFo-2.
- I found no "OpenRF" toolkit relevant to WiFi CSI sensing.
- I did not obtain the date of SenseFi's last commit.

---

## 9. Public datasets

### Takeaway
Most classic WiFi sensing benchmarks use Intel 5300 (30 subcarriers × 3 antennas: Widar3.0, SignFi, UT-HAR, WiAR) or Atheros (114 subcarriers × 3: NTU-Fi, MM-Fi). Newer datasets are multimodal (MM-Fi, XRF55, OPERAnet) or large in-the-wild collections from commercial devices (CSI-Bench, NeurIPS 2025, 461+ hours). Few public datasets come from ESP32, the hardware DIY users actually have. ESPectre's dataset is one exception.

### Cited Findings
- **Widar3.0** (Tsinghua; MobiSys 2019, "Zero-Effort Cross-Domain Gesture Recognition with Wi-Fi"):
  - "258K instances of hand gestures with a duration of totally 8,620 minutes and from 75 domains", collected with an Intel 5300 (30 subcarriers).
  - IEEE DataPort hosts BVP.zip (384 MB) and CSI and DFS archives (DFS about 221 GB). Some raw .dat files are empty.
  - SenseFi's subset has 22 gesture classes, 34,926 train and 8,726 test samples.
  - A third-party wrapper page gives conflicting figures (6 classes, 12,000 samples); do not rely on it. — [IEEE DataPort Widar3.0](https://ieee-dataport.org/open-access/widar-30-wifi-based-activity-recognition-dataset); [Awesome list](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing); [SenseFi](https://github.com/xyanchen/WiFi-CSI-Sensing-Benchmark); [conflicting wrapper page](https://yuanhao-cui.github.io/SDP-Sensing-Data-Protocol-for-Scalable-Wireless-Sensing/datasets/widar)
- **SignFi** (Ma et al., IMWUT 2018): sign-language recognition from CSI captured with the Intel 5300 802.11n CSI Tool. — [yongsen/SignFi](https://github.com/yongsen/SignFi)
  - 276 sign words in a lab: 5,520 instances by 1 user, downlink and uplink (about 1.4 GB each).
  - 276 words at home: 2,760 instances (1.37 GB).
  - 150 words in the lab: 7,500 instances by 5 users (1.93 GB).
- **UT-HAR** (Yousefi et al., IEEE Communications Magazine 2017):
  - Intel 5300, 30 subcarriers × 3 antennas, amplitude and phase. The raw dataset is about 4 GB. — [ermongroup/Wifi_Activity_Recognition](https://github.com/ermongroup/Wifi_Activity_Recognition)
  - SenseFi version: 7 classes, shape 1×250×90, 3,977 train and 996 test samples. — [SenseFi paper](https://arxiv.org/pdf/2207.07859)
- **NTU-Fi HAR / NTU-Fi HumanID** (NTU Singapore): Atheros CSI Tool, 114 subcarriers per antenna pair. HAR has 6 activities; HumanID has 14 subjects (gait). — [SenseFi](https://github.com/xyanchen/WiFi-CSI-Sensing-Benchmark); [Awesome list](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing)
- **MM-Fi** (NeurIPS 2023 Datasets & Benchmarks):
  - "Over 320k synchronized frames of five modalities from 40 human subjects in four domains", 27 action categories (14 daily, 13 rehabilitation).
  - Modalities: RGB(-D), depth, LiDAR, mmWave radar, WiFi CSI. CSI sample shape is 297×3×114.
  - Available on Google Drive and Baidu. — [ybhbingo/MMFi_dataset](https://github.com/ybhbingo/MMFi_dataset); [arXiv 2305.10345](https://arxiv.org/abs/2305.10345); [project page](https://ntu-aiot-lab.github.io/mm-fi)
- **XRF55**:
  - About 42.9K RF samples from 39 subjects, 55 indoor actions, about 59.6 hours.
  - Sensors: 9 Wi-Fi links at 5.64 GHz, 23 RFID tags at 922.38 MHz, a 60–64 GHz mmWave radar and an Azure Kinect.
  - Some papers use subsets (for example 19,800 sequences in HoloLLM). — [XRF55 project page](https://aiotgroup.github.io/XRF55); [HoloLLM](https://arxiv.org/pdf/2505.17645)
- **XRF V2**: action summarization with Wi-Fi plus IMUs in phones, watches, earbuds and glasses. — [arXiv 2501.19034](https://arxiv.org/pdf/2501.19034)
- **WiAR**: 16 activities (coarse activities and gestures) by 10 volunteers, 30 repetitions each. Only 3 volunteers are listed in the public release. Intel 5300 on a T400 laptop, 30 Hz, 3 antennas. — [linteresa/WiAR](https://github.com/linteresa/WiAR)
- **OPERAnet**: about 8 hours of annotated data from 2 rooms, 6 participants and 6 daily activities. Includes WiFi CSI, passive WiFi radar, UWB and Kinect (vision plus infrared). — [Heriot-Watt research portal](https://researchportal.hw.ac.uk/en/publications/operanet-a-multimodal-activity-recognition-dataset-acquired-from-/); [Zenodo record](https://zenodo.org/records/14212401)
- **CSI-Bench** (NeurIPS 2025 Datasets & Benchmarks):
  - 26 indoor environments, 35 real users, more than 461 hours, more than 231k samples, 7 tasks (fall detection, breathing, localization, motion source recognition, and identity/activity/proximity).
  - Recorded on 16 commercial device types from Broadcom, Qualcomm, MediaTek, Espressif and NXP. Data on Kaggle, code on GitHub. — [arXiv 2505.21866](https://arxiv.org/html/2505.21866v2); [NeurIPS 2025 proceedings](https://proceedings.neurips.cc/paper_files/paper/2025/hash/f7c68372b3d39e8d7a093eb2edaaad87-Abstract-Datasets_and_Benchmarks_Track.html)
- **WiFi-80MHz**: two Netgear X4S AC2600 802.11ac routers, 256 subcarriers (242 usable), 10 subjects, 3 applications. — [Awesome list](https://github.com/Marsrocky/Awesome-WiFi-CSI-Sensing); [IEEE](https://ieeexplore.ieee.org/abstract/document/10144501/)
- **ESP32 data**:
  - ESPectre publishes ESP32 CSI recordings of empty rooms, static presence and motion, with provenance metadata. — [ESPectre data/](https://github.com/francescopace/espectre)
  - The "Same Signal" study releases multi-platform CSI that includes ESP32, AX210, 5300, QCA, Broadcom and USRP. — [arXiv 2605.26836](https://arxiv.org/abs/2605.26836)
- Dataset collections: Gi-z/CSI-Data. — [CSIKit README](https://github.com/Gi-z/CSIKit)

### Inferences
- Models trained on Intel 5300 or Atheros datasets will not transfer directly to ESP32 or AX210 data. The subcarrier count, quantization and AGC behaviour differ (see arXiv 2605.26836). DIY builders should plan to collect their own data or use CSI-Bench or ESPectre data for commodity devices.
- For motion and presence specifically, the most relevant public sets are CSI-Bench (in-the-wild, commercial devices) and ESPectre (ESP32). Widar3.0, SignFi and XRF55 target fine-grained gestures and actions.

### Gaps
- I did not verify the subject and room counts for Widar3.0 or the total sizes of NTU-Fi and CSI-Bench.
- OPERAnet's exact WiFi hardware was not confirmed in the sources I read.

---

## 10. Per-option summary: cost, difficulty, best use, pitfalls

### Takeaway
There are four practical tiers:
1. ESP32 (C5/C6), $10–30. Easiest and actively maintained; best for room motion and presence.
2. Raspberry Pi + Nexmon or MediaTek OpenWrt routers, roughly $35–150. Wider bandwidth (80 MHz); medium-hard setup.
3. Intel AX210 + FeitCSI/VesperCSI/PicoScenes on a Linux PC. Up to 160 MHz, 6 GHz, 2x2; research-grade.
4. Legacy research NICs (Intel 5300, Atheros ath9k) and SDRs (openwifi, USRP). Reproducing datasets or PHY research only.

### Cited Findings
- ESP32: about $8–30 per board; all chips support CSI; maintained in 2026; up to about 1,000–3,000 CSI/s on C3/C6/S3/C5 over USB; 20 MHz, single antenna. — [esp-csi](https://github.com/espressif/esp-csi); [ESPectre CSI.md](https://github.com/francescopace/espectre/blob/main/docs/CSI.md); [Hackster C5 $15](https://www.hackster.io/news/espressif-s-dual-band-esp32-c5-finally-lands-on-the-15-esp32-c5-devkitc-1-development-board-549233d8db52)
- Nexmon: up to 80 MHz (64/128/256 bins); Pi 5 / kernel 6.12 working since Dec 2025; monitor mode only. — [nexmon_csi](https://github.com/seemoo-lab/nexmon_csi); [Discussion #395](https://github.com/seemoo-lab/nexmon_csi/discussions/395)
- AX210 tools: 802.11a/g/n/ac/ax, 20–160 MHz, 6 GHz; VesperCSI reaches about 99% retention at 2,500 fps. — [FeitCSI](https://github.com/KuskoSoft/FeitCSI); [VesperCSI](https://arxiv.org/html/2610.22581v1)
- MediaTek OpenWrt: 80 MHz, 256 subcarriers, up to 6 chains (MT7981B); about 95.5 records/s in the GL-MT6000 test. — [ekstra-csi thread](https://forum.openwrt.org/t/ekstra-csi-full-metadata-csi-extraction-for-mt76-on-openwrt/247100); [RTL-SDR.com](https://www.rtl-sdr.com/router-csi-toolkit-capturing-80-mhz-wi-fi-channel-state-information-from-a-gl-mt6000-router/)
- Intel 5300: 30 groups × 3 antennas, 802.11n; old kernels. Atheros: 56/114 subcarriers, ath9k. — [Linux 802.11n CSI Tool](https://dhalperi.github.io/linux-80211n-csitool/); [Atheros-CSI-Tool](https://github.com/xieyaxiongfly/Atheros-CSI-Tool)

### Inferences
Comparison table. Prices marked "~" without a source are my own unverified estimates.

| Option | Hardware cost (USD) | Standards / BW | Subcarriers (per link) | Antennas | Packet rate (reported) | OS / host | Ease | Maintenance (late 2026) | License | Best use | Key pitfalls |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ESP32-C5/C6 + esp-csi / esp_wifi_sensing | $8–15/board (sourced) | C5: 11a/g/n/ac/ax, 2.4+5 GHz; C6: 2.4 GHz Wi-Fi 6; 20 MHz (HT40 on some) | LLTF 53, HT20 57, HE20 245 (C5) | 1 | ~1,250 (C6) – 1,750 (C5) CSI/s (<1% drop, USB) | ESP-IDF on Linux/macOS/Windows host | Easy | Active (esp-csi Apr 2026) | Apache-2.0 | Presence and motion, smart home | C6 ACK-CSI bug; int8; first word invalid; needs steady traffic |
| ESP32 classic / S3 / C3 | $5–30 (S3 DevKitC $29 sourced) | 11b/g/n 2.4 GHz, 20/40 MHz | 64 (LLTF) to 128+ (HT40) bins; 52–108 usable | 1 | ESP32 ~500, C3 ~1,000, S3 ~3,200 CSI/s | ESP-IDF | Easy | Active | Apache-2.0 | Cheap multi-node motion | PCB antenna directivity; serial bandwidth limits |
| ESPectre (firmware on ESP32) | same as ESP32 | 2.4 GHz Wi-Fi 4 network required; 20 MHz | normalized to 64 | 1 | 100 pps default | Browser flasher, HA / Matter | Very easy | Very active (v3.2.2 Nov 2026) | GPLv3 + commercial | Off-the-shelf HA motion sensor | One board per room; no counting or ID |
| ESP32-CSI-Tool (Hernandez) | ESP32 | 11n 2.4 GHz | as ESP32 | 1 | baud-limited | ESP-IDF v4.3 only | Medium | Stale (last commit Mar 2023) | (not checked) | Reproducing older papers | Old IDF |
| Raspberry Pi 3B+/4/5 + Nexmon CSI | ~$35–80 Pi + SD (unverified) | 11a/g/n/ac, up to 80 MHz | 64/128/256 bins | 1 (1x1) | traffic-dependent | Raspberry Pi OS (Trixie, kernel 6.12 OK) | Medium-hard | Maintainer active (Dec 2025 tutorial) | (not checked) | 80 MHz single-antenna sensing on Linux | Monitor mode only; needs external TX; PR #256 format change |
| Asus RT-AC86U + Nexmon | used only (~$50–100, unverified) | 11ac 80 MHz | 256 bins | 4x4 | traffic-dependent | router firmware + aarch64 toolchain | Hard | Legacy device | — | MIMO CSI at low cost | Discontinued; cross-compilation |
| MediaTek MT7981/MT7986 OpenWrt (MtkCSIdump, ekstra-csi, GL-MT6000 toolkit) | ~$30–150 router (unverified) | Wi-Fi 6, 80 MHz | 256 | up to 6 chains (reported) | ~95.5 records/s per chain (GL-MT6000 test) | OpenWrt 24.10 | Medium-hard | New (2025–2026 forum projects) | Apache-2.0 (ekstra-csi), MIT (GL toolkit) | Wi-Fi 6 MIMO CSI from a commodity AP | Young code; custom images |
| Intel AX200/AX210 + FeitCSI | ~$15–30 card (unverified) + PC | 11a/g/n/ac/ax, 20–160 MHz, 6 GHz (AX210) | up to ~2k at HE160 (inferred) | 2 | FeitCSI ~44–47% retention at 2,500 fps bursts (per VesperCSI) | Linux (x86-64, ARM) | Medium | Released v2.0.0 | (not checked) | Wideband research, 6 GHz | Regulatory responsibility; 160 MHz channel limits |
| AX210 + VesperCSI | same | same | same | 2 | ~99% retention at 2,500 fps | Linux amd64/aarch64 | Medium | New (Oct 2026 paper) | GPL-3.0 | High-rate edge capture (Pi CM4) | New and unproven at scale |
| PicoScenes | NIC or SDR | 11a/g/n/ac/ax; 5300, QCA9300, AX200/AX210, USRP | device-dependent | device-dependent | not found | Ubuntu (20.04 per competitor claim) | Medium | Unknown (site unreachable) | Closed core, EULA; PDK GPL-3.0; paid Pro for SDR | Multi-NIC / SDR labs | EULA data collection; OS lock-in |
| Intel 5300 + Linux 802.11n CSI Tool | used card, cheap (unverified) + old laptop | 11n, 20/40 MHz | 30 groups | 3 | traffic-dependent (WiAR 30 Hz) | old kernels (~4.15) | Hard | Legacy | (not checked) | Reproducing Widar / SignFi / UT-HAR | Obsolete OS and kernel |
| Atheros ath9k + Atheros CSI Tool | used router/card (unverified) | 11n, 20/40 MHz | 56/114 | up to 3x3 | traffic-dependent | Ubuntu / OpenWrt custom | Hard | Legacy | GPL | Reproducing NTU-Fi / MM-Fi | Old hardware |
| openwifi (Zynq + AD9361) | ~$200–$thousands (unverified) | 11a/g/n | full PHY access | 1–2 (board-dependent) | n/a | Embedded Linux on FPGA board | Very hard | Active project (no date checked) | AGPLv3 + commercial | PHY / ISAC research, CSI radar | Vivado and FPGA expertise |
| USRP (B210 / X310) | ~$2k–8k+ (unverified) | any (SDR) | full | 1–4 | n/a | GNU Radio / PicoScenes / MATLAB | Very hard | — | — | Reference measurements | Cost, complexity |
| Commercial WiFi Motion (Cognitive, Plume, Origin) | bundled with ISP router | Wi-Fi 6/6E/7 | none exposed | — | — | vendor cloud/app | Plug and play | Active | Proprietary | End-user alerts | No raw CSI; vendor lock-in |

- General pitfalls across platforms:
  1. CSI only arrives with traffic. Active traffic costs airtime: about 4% per device at 100 pps ping.
  2. AGC and hardware quirks hurt cross-device generalization.
  3. Phase needs sanitization because of CFO/SFO offsets on all COTS devices (widely known; not specifically sourced here).
  4. Antenna placement and PCB-antenna directivity matter.
  5. Legal and privacy duties apply: ESPectre and FeitCSI both warn about consent and regulatory responsibility. — [ESPectre](https://github.com/francescopace/espectre); [FeitCSI](https://github.com/KuskoSoft/FeitCSI)

### Gaps
- Unverified costs: Raspberry Pi, Intel 5300 and AX210 cards, used RT-AC86U, MediaTek routers, USRP and openwifi boards.
- Maximum packet rates for Nexmon, Intel 5300 and Atheros were not found in primary sources.
- Licenses for nexmon_csi, ESP32-CSI-Tool, Linux 802.11n CSI Tool and FeitCSI were not checked (GitHub API blocked).
- Sites that must be allowed to fill these gaps: docs.espressif.com, ps.zpj.io, feitcsi.kuskosoft.com.
