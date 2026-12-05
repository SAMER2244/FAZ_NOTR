# WiFi-Based Motion Sensing: Scientific/Technical Fundamentals and Academic State of the Art (as of December 2026)

*Method note for the report writer: in this session, direct page fetching was blocked by network policy (arxiv.org and ri.cmu.edu were unreachable), so every finding below comes from search-engine results and summaries of the cited pages, not from reading the full text. Headline numbers that several sources agree on (e.g., Widar3.0, SpotFi, WiSee, FarSense, DensePose-from-WiFi, SenseFi, BFId, 802.11bf dates) are reliable. Single-source numbers are flagged. Results are dated by publication year: "2013–2019" is the classic era, "2022–2023" the deep-learning/pose era, and "2025–2026" the foundation-model/standardization era.*

## 1. Physical principle: how human bodies perturb WiFi propagation

### Takeaway
Indoors, a WiFi signal reaches the receiver over many paths at once: the direct (line-of-sight) path plus reflections off walls, furniture and people. A human body reflects, absorbs and scatters 2.4/5/6 GHz signals. When a person moves, the lengths of the body-reflected paths change. That shifts their phase, adds a Doppler shift, and changes how all the paths add up at each subcarrier frequency, so CSI amplitude and phase fluctuate over time in patterns tied to the speed, direction and location of the motion. Two models dominate the theory: the Fresnel-zone model (from the Daqing Zhang/Dan Wu line of work at Peking University) and the CSI-speed / Doppler model (CARM, Widar).

### Cited Findings
- **Doppler + multipath as the sensing basis:** WiSee (University of Washington, 2013) recognized gestures "using Doppler shifts and multi-path distortions" caused by human motion, without instrumenting the user or using cameras — [WiSee paper (Pu, Gupta, Gollakota, Patel)](https://wisee.cs.washington.edu/wisee_paper.pdf); [SIGCOMM'13 version](https://conferences.sigcomm.org/sigcomm/2013/papers/sigcomm/p485.pdf)
- **CSI-speed model (CARM, 2015):** CARM proposed a "CSI-speed model" that quantifies how CSI dynamics relate to human movement speed, plus a "CSI-activity model" that links the speeds of different body parts to specific activities. An HMM classifier sits on top, and CARM reported 96% recognition accuracy, robust to environmental changes — [JCDE survey, model-based CSI sensing](https://academic.oup.com/jcde/article/8/2/510/6137731); [Wu & Zhang et al., Device-Free WiFi Human Sensing: From Pattern-Based to Model-Based Approaches](https://www.semanticscholar.org/paper/Device-Free-WiFi-Human-Sensing:-From-Pattern-Based-Wu-Zhang/b99c601b6f3d6ac5b1e2d00cd1291b8141e88aa6)
- **Fresnel-zone model:** The space between a transmitter and a receiver is divided into concentric ellipsoids (Fresnel zones) with the Tx and Rx at the foci. When a person (or a breathing chest) crosses zone boundaries, the reflected-path length changes, so the received signal alternates between constructive and destructive interference. Chest movement maps to a phase change of the reflected path — [ResearchGate: From Fresnel Diffraction Model to Fine-grained Human Respiration Sensing](https://www.researchgate.net/publication/324049773_From_Fresnel_Diffraction_Model_to_Fine-grained_Human_Respiration_Sensing_with_Commodity_Wi-Fi_Devices); [Toward Centimeter-Scale Human Activity Sensing with Wi-Fi Signals](https://www.researchgate.net/publication/312108423_Toward_Centimeter-Scale_Human_Activity_Sensing_with_Wi-Fi_Signals); [Application of Fresnel Zone Model in Wireless Sensing Field](https://www.researchgate.net/publication/387063588_Application_of_Fresnel_Zone_Model_in_Wireless_Sensing_Field)
- **Location and orientation matter (blind spots):** For amplitude-based respiration sensing, the best position is the middle of a Fresnel zone and the worst is a zone boundary. This produces "blind spots" where breathing is barely visible in CSI amplitude — [JCDE survey](https://academic.oup.com/jcde/article/8/2/510/6137731); [WiFi CSI-based vital signs monitoring (ResearchGate)](https://www.researchgate.net/publication/355081312_WiFi_CSI-based_vital_signs_monitoring)
- **Fresnel model is debated (2026):** A 2026 preprint argues that real respiration-induced CSI is only partly consistent with the Fresnel-zone theory used in prior WiFi sensing work, and proposes a "human-reflection model" instead — [High-Fidelity and Location-Robust Respiratory Waveform Monitoring with Single-Antenna WiFi (arXiv 2604.20397)](https://arxiv.org/pdf/2604.20397)
- **Body-coordinate velocity:** Widar3.0 (Tsinghua, 2019) models the relationship between gesture motion and CSI through Doppler shift. It argues that each gesture has a unique velocity profile in the body's own coordinate system, whatever the domain (room, position, orientation) — [Widar3.0 MobiSys 2019 paper](https://tns.thss.tsinghua.edu.cn/~yangzheng/papers/Zheng-Widar3-MobiSys2019.pdf); [Widar3.0 TPAMI version](https://tns.thss.tsinghua.edu.cn/widar3.0/data/TPAMI_Widar3.0_paper.pdf)
- **Sampling-rate requirement from Doppler:** To avoid Doppler aliasing, the packet (sampling) rate must be at least twice the maximum Doppler frequency. A worked example: a target moving at 3 m/s at 7 GHz needs a sampling interval below about 3.5 ms, i.e. roughly 280 Hz or more — [US patent 12724106 (wireless human/non-human motion detection)](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12724106)
- **Human motion frequencies:** Limb oscillations during walking sit at about 1–3 Hz. A multi-link mesh sampling at 1.4 Hz falls below Nyquist for these and aliases — [Less is More: The Dilution Effect in Multi-Link Wireless Sensing (arXiv 2602.10823)](https://arxiv.org/html/2602.10823)

### Inferences
- **Doppler magnitude (my own calculation from basic physics, not quoted from a source):** For a reflected path, f_D ≈ (1/λ)·d(path length)/dt, and the path length changes by up to 2v for a person moving at speed v. At 5.8 GHz (λ ≈ 5.2 cm), walking at 1 m/s therefore gives up to about 40 Hz of Doppler; at 2.4 GHz (λ ≈ 12.5 cm), up to about 16 Hz. This is why classic CSI systems sample at hundreds of packets per second or more, and why ~100 Hz is about the minimum for walking-speed Doppler. It agrees with the patent's worked example above.
- **Why both phase and amplitude matter:** A path-length change of one wavelength (5–12 cm) rotates the reflected path's phase by 2π. So millimetre-scale chest motion (breathing) and centimetre-scale gestures can be seen as phase changes, and as amplitude changes when the reflected path interferes with the static paths. The blind-spot phenomenon shows that amplitude alone depends on position, which is why later systems combine amplitude and phase (e.g., FarSense; see Section 3).

### Gaps
- I could not get primary-source quantitative attenuation figures (dB loss through a human body, or human radar cross-section at 2.4/5 GHz) because the needed pages could not be fetched.
- I did not verify the original venue and year of the Fresnel-zone papers (Wang/Zhang/Wu, UbiComp 2016 and related) from primary text.

## 2. RSSI vs CSI: what they are, granularity, and what RSSI-only sensing can do

### Takeaway
RSSI is one coarse power number per packet, averaged over the whole channel. Multipath fading and quantization (usually 1 dB) make it noisy. CSI is the complex channel frequency response (amplitude and phase) for every OFDM subcarrier and every Tx–Rx antenna pair, so one packet can carry tens to thousands of complex values. CSI is the standard for fine-grained sensing. RSSI still gives usable presence and motion detection and coarse gesture recognition. Since 2025, a third source has emerged: plaintext beamforming feedback (BFI), which any standard device can read.

### Cited Findings
- **Reference surveys:** Y. Ma, G. Zhou, S. Wang, "WiFi Sensing with Channel State Information: A Survey," *ACM Computing Surveys* 52(3), Article 46 (2019), is the canonical CSI-sensing survey — [ACM DL](https://dl.acm.org/doi/10.1145/3310194); [PDF](https://dl.acm.org/doi/pdf/10.1145/3310194). Its cross-domain follow-up is "Cross-Domain WiFi Sensing with Channel State Information: A Survey," ACM CSUR (~2023) — [ACM DL 10.1145/3570325](https://dl.acm.org/doi/10.1145/3570325)
- **Intel 5300 (the classic research NIC):** It exposes 802.11n CSI for 30 subcarrier groups. Each group covers 2 adjacent subcarriers at 20 MHz or 4 at 40 MHz — [Same Signal, Different Story: Demystifying Receiver Effects in Wi-Fi CSI (arXiv 2605.26836)](https://arxiv.org/pdf/2605.26836); [Tsinghua Wireless Sensing Tutorial: CSI data collection tools](https://tns.thss.tsinghua.edu.cn/wst/docs/tools/)
- **802.11ax / Wi-Fi 6 tools:** PicoScenes (2022) supports 802.11ax at up to 160 MHz with 2×2 MIMO and up to 1992 subcarriers on Intel AX200/AX210 (and also supports the IWL5300) — [CMC 2025 survey (TechScience), tool table](https://cdn.techscience.cn/files/cmc/2025/TSP_CMC-86-1/TSP_CMC_71047/TSP_CMC_71047.pdf). FeitCSI is described as the first open-source tool for Intel AX200/AX210, working in the 2.4/5/6 GHz bands at up to 160 MHz (one source quotes "up to 512 subcarriers" at 16-bit precision). 160 MHz is the maximum channel width of the AX210 generation — [VesperCSI (arXiv 2610.22581)](https://arxiv.org/pdf/2610.22581); [Path to Diversity: A Primer on ISAC-izing Commodity Wi-Fi (arXiv 2601.12980)](https://arxiv.org/pdf/2601.12980). CSIKit parses Atheros, Intel, Nexmon, ESP32, FeitCSI and PicoScenes formats — [CSIKit GitHub](https://github.com/Gi-z/CSIKit)
- **OFDM numerology behind subcarrier counts:**
  - **802.11n/ac (pre-ax):** 312.5 kHz subcarrier spacing, 3.2 µs symbol, 64-point FFT at 20 MHz — [IJET throughput comparison 802.11ax vs ac](https://ijet.pl/index.php/ijet/article/view/10.24425-ijet.2019.126286/570); [US patent 10785772](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/10785772)
  - **802.11ax:** 256 tones per 20 MHz, 78.125 kHz spacing, 12.8 µs symbol, i.e. 4× the legacy tone density — [IEEE 802.11ax overview (arXiv 1806.05908)](https://arxiv.org/pdf/1806.05908); [ShareTechNote 802.11ax](https://www.sharetechnote.com/html/WLAN_802_11ax.html)
  - **802.11ax resource units (RUs):** 26, 52, 106, 242, 484 and 996 tones. A 242-tone RU has 234 data + 8 pilot subcarriers; a 996-tone RU has 980 data + 16 pilot subcarriers — [ShareTechNote OFDMA](https://www.sharetechnote.com/html/WLAN_OFDMA.html); [US patent 11968069](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11968069)
- **RSSI-only results:**
  - WiGest (RSSI-based gestures) reached 87.5% accuracy with 1 AP and 96% with 3 APs — [Wi-Fi Sensing: Applications and Challenges (arXiv 1901.00715)](https://arxiv.org/pdf/1901.00715)
  - A commodity-IoT RSSI motion-detection study reported mean cross-validation accuracy of up to 99.7% in line-of-sight and 97.8% through-the-wall — [IEEE: ML Approach to Passive Human Motion Detection Using WiFi Measurements from Commodity IoT Devices](https://ieeexplore.ieee.org/document/10122883/)
  - Earlier WLAN work reported about 83% average motion-detection accuracy and noted that prior RSSI-only features reached at most about 75% on its dataset — [Muthukrishnan et al., Inferring Motion and Location Using WLAN RSSI](https://ris.utwente.nl/ws/files/5393714/melt09-CR.pdf)
  - A 2.4 GHz RSSI-distribution method with an autonomous threshold reported 100% on its own (small) test set — [MDPI Electronics 15(2):491](https://www.mdpi.com/2079-9292/15/2/491)
  - An analogous Bluetooth RSSI survey found simple thresholding reached about 90%, while algorithms on raw RSSI fell to about 62–70% — [A Perspective on Passive Human Sensing with Bluetooth (MDPI Sensors)](https://www.mdpi.com/1424-8220/22/9/3523)
- **"Rethinking RSSI for WiFi sensing" (2026, Nature portfolio journal):** RSSI-based tracking works but is noisier than CSI. CSI trajectories follow mmWave ground truth more closely, and CSI features (e.g., Doppler-delay SRCC) scored best, with accuracy 0.939 on Widar3.0 — [Nature portfolio article s44459-026-00053-y](https://www.nature.com/articles/s44459-026-00053-y); [arXiv 2602.14004](https://arxiv.org/pdf/2602.14004)
- **Beamforming feedback (BFI) as a third measurement:** IEEE 802.11 requires beamformee clients to send Compressed Beamforming Reports (CBR) to the AP in plaintext. Any nearby sniffer can therefore capture a compressed form of the channel matrix without firmware hacks — [BFI Privacy Risk explainer](https://shankarwifi.com/bfi-privacy/); [NDSS 2025: Lend Me Your Beam](https://www.ndss-symposium.org/wp-content/uploads/2025-5-paper.pdf). A 2026 paper shows BFI supports "versatile human sensing" — [Enabling Versatile Human Sensing through Wi-Fi Beamforming Feedback (arXiv 2611.16185)](https://arxiv.org/pdf/2611.16185)

### Inferences
- **Subcarrier counts per bandwidth.** These are standard textbook values that I could not confirm against the IEEE text in this session; they are consistent with the confirmed spacings, RU sizes and PicoScenes' 1992 maximum.
  - **802.11n/ac (312.5 kHz spacing):** about 56 occupied subcarriers at 20 MHz (52 data + 4 pilot), 114 at 40 MHz, 242 at 80 MHz, and 484 at 160 MHz (ac only).
  - **802.11ax (78.125 kHz spacing):** 242 at 20 MHz, 484 at 40 MHz, 996 at 80 MHz, and 1992 (2×996) at 160 MHz.
  - **What tools actually export:** firmware often reports fewer values than the standard defines. The Intel 5300 reports 30 grouped values at both 20 and 40 MHz; ESP32 and Nexmon export raw FFT bins (64/128/256), including null subcarriers.
- **Why CSI beats RSSI:**
  - **Frequency diversity:** dozens to thousands of subcarriers, each with its own fading behaviour, so motion that cancels out in the overall power still shows up on some subcarriers.
  - **Spatial diversity:** several antennas, which allows AoA estimation and antenna-ratio tricks.
  - **Phase:** RSSI has no phase at all, so Doppler, ToF and AoA cannot be estimated from it.
  - RSSI is therefore enough for "is something moving?" but not for fine-grained recognition.
- **Hardware and access shift:** BFI makes CSI-like sensing possible on unmodified Wi-Fi 5/6/7 devices. Researchers no longer need the patched firmware (Intel 5300, Atheros, Nexmon, ESP32) that limited classic CSI research.

### Gaps
- I did not verify the ESP32 subcarrier count (64 FFT bins, 52 usable at HT20, is commonly cited) or Nexmon's exact counts from primary documentation.
- One survey table is the only source for PicoScenes' "1992 subcarriers"; it should be checked against PicoScenes documentation.
- Wi-Fi 7 (802.11be, 320 MHz, about 3984 tones) CSI extraction tools: I found no source in this session.

## 3. Signal-processing pipeline

### Takeaway
Raw commodity CSI phase is unusable as-is. Carrier frequency offset (CFO), sampling frequency offset (SFO), symbol timing offset / packet-detection delay (STO/PDD) and automatic gain control (AGC) add random phase and amplitude terms to every packet. Standard pipelines therefore:
- **Sanitize the phase:** fit and remove a linear phase slope across subcarriers, or cancel common offsets by working on ratios or conjugate products between antennas on the same NIC.
- **Denoise the amplitude:** Hampel outlier removal, then Butterworth low-pass, wavelet or Savitzky–Golay smoothing.
- **Reduce dimensions:** PCA or subcarrier selection.
- **Extract features:** time–frequency features (STFT/DWT spectrograms, Doppler frequency shift profiles) or domain-independent features such as Widar3.0's BVP.

### Cited Findings
- **Phase errors (FarSense, 2019):** raw CSI phase is corrupted by SFO, CFO and packet-detection delay, so it "is not directly usable for sensing." Prior work calibrated out SFO and CFO — [FarSense (arXiv 1907.03994)](https://arxiv.org/pdf/1907.03994); [FarSense HTML](https://arxiv.org/html/1907.03994v3)
- **CSI-ratio model (FarSense):**
  - FarSense divides the CSI of one antenna by that of another on the same NIC. The ratio's phase is the difference of the two raw phases, and the shared offsets (CFO/SFO/PDD) and much of the amplitude noise cancel.
  - Combining the amplitude and phase of the CSI ratio removes respiration "blind spots" and extends range.
  - A survey lists FarSense's smoothing as a Savitzky–Golay filter.
  - Sources: [FarSense ResearchGate](https://www.researchgate.net/publication/334361077_FarSense_Pushing_the_Range_Limit_of_WiFi-based_Respiration_Sensing_with_CSI_Ratio_of_Two_Antennas); [JCDE survey](https://academic.oup.com/jcde/article/8/2/510/6137731)
- **Conjugate multiplication:** random phase offsets are identical across antennas on one NIC. Multiplying one antenna's CSI by the complex conjugate of another's removes them and keeps the Doppler of the moving-body path.
  - The method was first proposed in WiDance, then used in IndoTrack (Doppler-MUSIC + Doppler-AoA trajectory estimation) and Widar2.0 (single-link passive tracking, MobiSys 2018).
  - Known drawback: conjugate multiplication amplifies noise. The later "CSI-quotient" approaches claim better noise cancellation.
  - Sources: [WiFi-CSI Difference Paradigm (ResearchGate)](https://www.researchgate.net/publication/380610918_WiFi-CSI_Difference_Paradigm_Achieving_Efficient_Doppler_Speed_Estimation_for_Passive_Tracking); [Widar2.0 paper](https://tns.thss.tsinghua.edu.cn/~qiankun/files/MobiSys18_Widar2.0_paper.pdf); [IndoTrack (ResearchGate)](https://www.researchgate.net/publication/319641925_IndoTrack_Device-Free_Indoor_Human_Tracking_with_Commodity_Wi-Fi)
- **Typical amplitude pre-processing:** a 2025 ACM survey on WiFi human identification lists the common steps as Butterworth filtering, Hampel filtering, normalization, linear interpolation and subcarrier selection, with the CSI ratio as the conventional way to remove phase offsets — [ACM CSUR 10.1145/3708323](https://dl.acm.org/doi/10.1145/3708323)
- **Concrete parameter examples:**
  - Hampel filter: window 15, threshold 3 (median absolute deviation). Butterworth low-pass: 5th order, 10 Hz cutoff — [Transformer-Based Person Identification via Wi-Fi CSI (arXiv 2507.12854)](https://arxiv.org/html/2507.12854v1)
  - A zero-phase 4th-order Butterworth at 20 Hz, on the reasoning that human motion lies well below 20 Hz — [wifi-csi-har GitHub](https://github.com/baalsaify/wifi-csi-har)
  - Wavelet thresholding to denoise each subcarrier — [arXiv 2502.07246](https://arxiv.org/pdf/2502.07246)
  - DWT applied to down-sample — [WiFi-TCN (arXiv 2305.18211)](https://arxiv.org/pdf/2305.18211)
  - Zero-phase Butterworth followed by PCA, averaging the first two principal components — [AirKey (arXiv 2608.03151)](https://arxiv.org/pdf/2608.03151)
  - Linear interpolation to resample CSI to a uniform 60 Hz — [Can We Monitor Breathing During Sleep via Wi-Fi on Smartphone? (arXiv 1905.02411)](https://arxiv.org/pdf/1905.02411)
  - An open-source ESP32 motion detector chains Butterworth, then wavelet, then Hampel, then Savitzky–Golay — [ESPectre GitHub](https://github.com/Passw/francescopace-espectre)
- **Phase sanitization in DensePose-from-WiFi (CMU):**
  - It has a dedicated phase-sanitization stage (Section 3.1), computed over F = 30 subcarriers, before a "Modality Translation Network" with separate amplitude and phase encoders.
  - Its input is 5 consecutive CSI samples (sampled at 100 Hz) × 30 subcarriers × 3×3 antennas, i.e. one 150×3×3 amplitude tensor and one 150×3×3 phase tensor.
  - Source: [DensePose From WiFi (arXiv 2301.00250)](https://arxiv.org/pdf/2301.00250)
- **BVP (Widar3.0):**
  - The Body-coordinate Velocity Profile describes "power distribution over different velocities, at which body parts are involved in the gesture movements."
  - It is derived from Doppler frequency shift (DFS) profiles measured on multiple links and projected into the person's own coordinate system, so it is independent of location and orientation.
  - The public Widar3.0 dataset ships both BVP and DFS features.
  - Sources: [Widar3.0 paper](https://tns.thss.tsinghua.edu.cn/~yangzheng/papers/Zheng-Widar3-MobiSys2019.pdf); [Widar 3.0 dataset, IEEE DataPort](https://ieee-dataport.org/open-access/widar-30-wifi-based-activity-recognition-dataset)
- **Receiver effects:** a 2026 paper specifically studies how receiver hardware changes CSI for the same physical channel (device heterogeneity) — [Same Signal, Different Story (arXiv 2605.26836)](https://arxiv.org/pdf/2605.26836)

### Inferences
- **Canonical 2026 pipeline:**
  1. Capture at 100–1000 packets/s.
  2. Sanitize the phase: linear fit across subcarriers, or antenna ratio / conjugate multiplication.
  3. Remove outliers with a Hampel filter.
  4. Low-pass filter (5–20 Hz for motion; about 0.1–0.5 Hz bands for breathing and about 0.8–2 Hz for heart rate).
  5. Apply PCA or subcarrier selection.
  6. Build time–frequency features (STFT spectrogram / DFS, or BVP).
  7. Classify with ML/DL.
- **Raw-input deep learning is growing:** deep-learning and foundation-model work (Section 4) increasingly feeds lightly pre-processed amplitude (and sometimes phase) straight to networks.

### Gaps
- No primary source in this session documents the "linear phase fitting" sanitization (Sen et al./PhaseFi-style removal of slope and offset across subcarrier index) by name. It is widely used, but the original citation is not verified here.
- No source described a full STFT stage end-to-end. STFT/DFS spectrograms are implied by WiSee, CARM and Widar, but parameters (window length, overlap) were not retrieved.
- The exact vital-sign band-pass cutoffs above are typical values, not cited.

## 4. Detection and recognition approaches, and the cross-domain problem

### Takeaway
Approaches have moved through four stages:
1. **Threshold/variance detectors** (presence/motion).
2. **Classical ML on hand-crafted features** (SVM, random forest, HMM; ~2014–2017).
3. **Deep learning** (CNN, LSTM/BiLSTM, ResNet, ViT/Transformers; ~2018–2024).
4. **Self-supervised "foundation models" and LLM-based reasoning** (2025–2026).

The core unsolved problem is domain shift: models trained in one room, position, orientation, person or device lose a lot of accuracy elsewhere. The generalization techniques are domain-independent physical features (BVP, CSI ratio), domain adaptation/adversarial training, meta/few-shot learning, data augmentation and, most recently, large-scale pre-training.

### Cited Findings
- **Classical ML example (WiFall):** a one-class SVM gave about 90% fall-detection precision with 15% false alarms; a random forest gave about 94% precision with 13% false alarms — [WiFall, IEEE](https://ieeexplore.ieee.org/document/7458186/)
- **HMM on physics-derived features:** CARM used CSI-speed features with an HMM classifier and reached 96% — [JCDE survey](https://academic.oup.com/jcde/article/8/2/510/6137731)
- **SenseFi benchmark (Yang et al., *Patterns* 2023; first released 2022), the standard deep-learning benchmark:**
  - It compares MLP, CNN-5, ResNet-18/50/101, RNN, GRU, LSTM, BiLSTM, CNN+GRU and ViT on four datasets: UT-HAR, NTU-Fi HAR, NTU-Fi Human-ID and Widar.
  - On UT-HAR, ResNet-18 was best at 98.11% and CNN-5 second.
  - Models exceeded 93% on NTU-Fi Human-ID but only about 63% on Widar, where the deep ResNet-18 "fails to generalize."
  - BiLSTM was best on both NTU-Fi benchmarks. Very deep ResNets did no better than a simple CNN on NTU-Fi.
  - In the unsupervised/transfer setting, CNN-5 reached 97.62%.
  - Accuracy is the mean of three runs.
  - Sources: [SenseFi (Cell Patterns)](https://www.cell.com/patterns/fulltext/S2666-3899(23)00040-5); [PMC full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC10028433/); [arXiv 2207.07859](https://arxiv.org/pdf/2207.07859)
  - Later re-implementations report slightly different numbers (e.g., ResNet-18 98.00%, CNN 97.61% on UT-HAR) — [Wi-Spike (arXiv 2603.14475)](https://arxiv.org/pdf/2603.14475)
- **Lightweight models (2026):** a physics-guided attention TCN claims to match prior UT-HAR / NTU-Fi accuracy with about 20% of the parameters — [arXiv 2606.01834](https://arxiv.org/pdf/2606.01834)
- **Zero-effort cross-domain via physical features:** Widar3.0 trains its DNN once and applies it to new domains without new data or retraining. It reports 92.7% in-domain and 82.6–92.4% cross-domain accuracy across new environments, locations and orientations — [Widar3.0 (ACM)](https://dl.acm.org/doi/pdf/10.1145/3307334.3326081); [Springer chapter](https://link.springer.com/chapter/10.1007/978-981-16-5658-3_9)
- **Generalizability survey (2025; IEEE COMST 2026 per citing works):** systematically reviews generalization studies from 2014–2025 across device deployment, signal processing, feature learning and model deployment, and catalogues public datasets by domain diversity — [A Survey on Wi-Fi Sensing Generalizability (arXiv 2503.08008)](https://arxiv.org/html/2503.08008v2)
- **Open challenges per a 2025 survey:** domain generalization, model deployment, multimodal fusion and semantic-level sensing — [Deep Learning-Enhanced Human Sensing with CSI: A Survey (CMC 2025)](https://cdn.techscience.cn/files/cmc/2025/TSP_CMC-86-1/TSP_CMC_71047/TSP_CMC_71047.pdf)
- **Size of the cross-domain drop:** WiFi fall-detection accuracy can drop to about 80% when training and test domains differ (vs. 87–95% in-domain) — [Towards a Robust WiFi-based Fall Detection with Adversarial Data Augmentation (arXiv 2005.11932)](https://arxiv.org/pdf/2005.11932)
- **Foundation models / large-scale pre-training (2025–2026):**
  - **CSI-Bench (May 2025):** a large-scale "in-the-wild" multi-task dataset from 26 indoor environments and 35 users, with standard splits and single-/multi-task baselines — [arXiv 2505.21866](https://arxiv.org/html/2505.21866v1)
  - **"Scale What Counts, Mask What Matters" (Jiang, Yan, Wang, Chou, Hu; Nov 2025):**
    - Method: a masked-autoencoder (ViT on 2D time-frequency CSI) pre-trained on pooled public CSI datasets.
    - Results: pre-training improves zero-shot cross-domain accuracy by 2.2%–15.7% over a supervised baseline, and unseen-domain performance grows log-linearly with pre-training data.
    - Conclusions: data diversity matters as much as scale, and model capacity is the current bottleneck.
    - Sources: [arXiv 2511.18792](https://arxiv.org/abs/2511.18792); [ResearchGate](https://www.researchgate.net/publication/397934015_Scale_What_Counts_Mask_What_Matters_Evaluating_Foundation_Models_for_Zero-Shot_Cross-Domain_Wi-Fi_Sensing)
  - **AM-FM / AmbientFM (arXiv 2602.11200, 2026):**
    - Pre-training data: 9.2 million unlabeled CSI samples collected over 439 days from 20 device types in 11 environments.
    - Objectives: contrastive learning, masked reconstruction and physics-informed autocorrelation prediction.
    - Input: CSI amplitude from 802.11n/ac packets.
    - Results: evaluated on 9 downstream tasks, with better data efficiency.
    - A 2026 survey describes it as transferring one backbone to nine tasks and so reducing labeling needs.
    - Sources: [AM-FM v1](https://arxiv.org/html/2602.11200v1); [AmbientFM v2](https://arxiv.org/html/2602.11200v2); [Wireless Foundation Models: State-of-the-Art and Open Challenges (arXiv 2609.04707)](https://arxiv.org/html/2609.04707v1)
  - **Other 2026 self-supervised encoders:**
    - CSI-JEPA: a frozen encoder pre-trained by masked latent prediction, then lightweight adapters — [arXiv 2605.14171](https://arxiv.org/html/2605.14171)
    - UniCSI: a "universal Wi-Fi CSI encoder" — [arXiv 2610.09559](https://arxiv.org/html/2610.09559)
    - WiFi-JEPA, for 3D pose — [arXiv 2607.11064](https://arxiv.org/pdf/2607.11064)
    - CSI-BERT2, BERT-style CSI prediction and classification — [arXiv 2412.06861](https://arxiv.org/pdf/2412.06861)
    - WiSenseNet (ICASSP 2025) is cited as a unified foundation model for diverse Wi-Fi sensing tasks (abstract not retrieved) — [cited in arXiv 2511.18792](https://arxiv.org/html/2511.18792)
  - **Parameter-efficient adaptation:** self-supervised pre-training plus adapter modules for cross-domain crowd counting — [arXiv 2601.02203](https://arxiv.org/pdf/2601.02203)
- **LLMs for WiFi sensing (2025–2026):**
  - **Wi-Chat (MobiSys '25 poster; arXiv 2502.12421):** feeds CSI amplitude plus physics knowledge in the prompt to an LLM, with no signal processing or training. It reports about 90% zero-shot HAR accuracy, while CARM/SVM/CNN baselines scored roughly 0.23–0.27 in the zero-shot setting — [arXiv 2502.12421](https://arxiv.org/pdf/2502.12421); [ACM](https://dl.acm.org/doi/abs/10.1145/3742460.3742979)
  - **WirelessSenseLLM (arXiv 2605.14070, 2026):** a CSI-to-language adapter for unsegmented streams and multi-person reasoning. It reportedly reaches up to 92% zero-shot accuracy, a figure from a secondary summary — [arXiv 2605.14070](https://arxiv.org/abs/2605.14070)
  - **CSI-Agent (arXiv 2609.31990):** LLM-planned few-shot cross-domain adaptation — [arXiv 2609.31990](https://arxiv.org/pdf/2609.31990)

### Inferences
- **Accuracy trajectory:** in-domain HAR accuracy on standard datasets has been saturated (>95%) since about 2020. Research is now aimed at the cross-domain gap, often 10–35 percentage points: e.g., about 63% on Widar in SenseFi vs. 98% on UT-HAR, and fall detection dropping from about 90% to about 80%.
- **Foundation models help, but modestly:** the 2025–2026 pre-trained models give real but limited zero-shot gains (+2–16 points), and the "model capacity is the bottleneck" finding suggests further scaling is expected.
- **LLM results are early:** LLM-based zero-shot HAR (~90%) has so far been shown on small, constrained activity sets and should be treated as preliminary.

### Gaps
- I could not retrieve the per-dataset tables for SenseFi on Widar and NTU-Fi, the pooled dataset list or the per-task numbers for "Scale What Counts," or AM-FM's per-task scores, because arxiv.org could not be fetched.
- I found no independent replication of the foundation-model or LLM claims.

## 5. Tasks and achieved performance

### Takeaway
Reported accuracies are mostly from controlled labs with researcher-chosen setups, so they are not comparable across papers. They are typically:
- **Presence/motion:** about 92–99% (one large real-home deployment reached 92.6%).
- **Occupancy counting:** about 87–99% depending on headcount and environment.
- **Device-free localization:** decimetre-level median error with antenna arrays in the best case; 1–3 m in independent tests.
- **Activity recognition:** about 90–98% in-domain.
- **Gestures:** about 92–94% in-domain, 82–92% cross-domain.
- **Falls:** about 87–95% precision/sensitivity, with 10–18% false alarms.
- **Breathing:** errors under 0.6 bpm.
- **Heart rate:** errors of about 1–4 bpm.
- **Person identification:** up to 99.5% (BFI, 197 people).
- **Pose estimation:** feasible, but well below camera accuracy.

### Cited Findings
- **Presence/motion (real-world scale):**
  - A 2025 experience paper reports 92.61% human-motion detection accuracy across uncontrolled homes (a two-year study with 280 edge devices in 15 homes across 11 US states, plus lessons from deploying on "millions of devices").
  - Pets, robot vacuums and oscillating appliances caused false positives in 63.1% of detection events; a gait-based classifier cut non-human false alarms to 8.4%.
  - It ran at about 100 Hz CSI, which caused negligible interference on home networks.
  - Sources: [arXiv 2506.04322](https://arxiv.org/abs/2506.04322); [ResearchGate](https://www.researchgate.net/publication/392466529_Experience_Paper_Scaling_WiFi_Sensing_to_Millions_of_Commodity_Devices_for_Ubiquitous_Home_Monitoring)
  - A secondary review describes the deployment as spanning more than 10 million products — [ISAC review (arXiv 2510.14358)](https://arxiv.org/pdf/2510.14358)
- **Occupancy/crowd counting:**
  - A DNN on CSI counted a crowd of 34 to within ±1 person in 97.7% of cases and within ±2 in 99.3% — [Zhou et al., Device-free crowd counting with WiFi CSI and DNNs](https://www.semanticscholar.org/paper/Device-free-crowd-counting-with-WiFi-channel-state-Zhou-Lu/6c4497f9e2150a4ba41a77f92b11ca238dc6df95)
  - Room-level occupancy averaged 87.3% in a five-room home with three residents; cross-room interference and domain shift were the main errors — [ScienceDirect 2025](https://www.sciencedirect.com/science/article/abs/pii/S2352710225013920)
  - WiFi passive radar determined room occupancy with 99.5% accuracy — [UCL](https://discovery.ucl.ac.uk/10102047/1/Conference%20Paper_accepted.pdf)
  - Other reported figures (the search summary did not map these precisely to a paper): WiCount at 92.8% mean accuracy for up to 10 people; per-count accuracy of 98.12%, 96.88%, 95.75%, 92.25% and 87.88% for 1–5 people — [CSI-Based People Counting in WiFi Networks (IEEE)](https://ieeexplore.ieee.org/document/10796139/); [RSSI-Assisted CSI-Based Passenger Counting (arXiv 2410.11400)](https://arxiv.org/pdf/2410.11400)
- **Localization/tracking:**
  - SpotFi (SIGCOMM 2015; Intel 5300; joint AoA+ToF from CSI across subcarriers and antennas) reported a 40 cm median error and a 1.8 m 80th-percentile error. It outperformed ArrayTrack (1.8 m median), and in heavy NLoS reached 1.6 m vs. ArrayTrack's 3.5 m — [SpotFi paper](https://web.stanford.edu/~skatti/pubs/sigcomm15-spotfi.pdf); [SIGCOMM PDF](https://conferences.sigcomm.org/sigcomm/2015/pdf/papers/p269.pdf)
  - An independent re-test found a 1.9 m median for SpotFi (3.3 m in NLoS-heavy conditions) — [MoLA study (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9143096/)
  - Note: SpotFi localizes a WiFi *device*. Device-free tracking uses Doppler/AoA, as in IndoTrack and Widar2.0 (single link).
  - MIT's WiTrack (custom FMCW radio, 2013–2014) tracked people in 3D through walls to within 10–20 cm; WiTrack2.0 tracked multiple people with 7–18 cm median accuracy — [WiTrack paper](https://witrack.csail.mit.edu/witrack-paper.pdf); [WiTrack2.0 paper](https://witrack.csail.mit.edu/witrack2-paper.pdf); [ScienceDaily 2013](https://www.sciencedaily.com/releases/2013/12/131211131832.htm)
- **Human activity recognition (HAR):** CARM reached 96% — [JCDE survey](https://academic.oup.com/jcde/article/8/2/510/6137731). SenseFi reported up to 98.11% on UT-HAR, but only about 63% on the harder Widar — [SenseFi](https://pmc.ncbi.nlm.nih.gov/articles/PMC10028433/)
- **Gesture recognition:**
  - WiSee: 9 whole-body gestures at 94% average accuracy across LoS, NLoS and through-the-wall, tested in an office and a two-bedroom apartment (prototype) — [WiSee](https://wisee.cs.washington.edu/wisee_paper.pdf)
  - WiGest (RSSI): 87.5% with 1 AP, 96% with 3 APs — [arXiv 1901.00715](https://arxiv.org/pdf/1901.00715)
  - Widar3.0: 92.7% in-domain, 82.6–92.4% cross-domain — [Widar3.0](https://tns.thss.tsinghua.edu.cn/~yangzheng/papers/Zheng-Widar3-MobiSys2019.pdf)
- **Fall detection:**
  - WiFall: about 90% precision with 15% false alarms (one-class SVM) and about 94% with 13% (random forest). It is often cited elsewhere as 87% precision with 18% false alarms in-domain — [WiFall](https://ieeexplore.ieee.org/document/7458186/); [arXiv 2005.11932](https://arxiv.org/pdf/2005.11932)
  - RT-Fall: 14% higher sensitivity and 10% higher specificity than WiFall, i.e. about 91% sensitivity and 92% specificity — [RT-Fall IEEE](https://ieeexplore.ieee.org/document/7458198/)
  - Cross-domain accuracy can fall to about 80% — [arXiv 2005.11932](https://arxiv.org/pdf/2005.11932)
- **Vital signs (breathing, heart rate) and sleep:**
  - PhaseBeat (Auburn): median breathing error 0.25 breaths/min; median heart-rate error 1.19 bpm, worst case 10.02 bpm — [PhaseBeat (ACM Trans. Computing for Healthcare 2020)](https://www.eng.auburn.edu/~szm0001/papers/PhaseBeat_ACMHealth20.pdf)
  - Other commodity-WiFi studies report mean breathing errors of about 0.43–0.58 bpm and mean heart-rate errors of about 2.15–3.9 bpm. Heart rate is harder because the cardiac signal in CSI is much weaker than breathing, and errors vary with sleep posture — [WiFi-based Real-time Breathing and Heart Rate Monitoring during Sleep (arXiv 1908.05108)](https://arxiv.org/html/1908.05108.pdf); [Wital (arXiv 2305.14490)](https://arxiv.org/pdf/2305.14490); [Liu et al. 2015, Tracking Vital Signs During Sleep Leveraging Off-the-shelf WiFi](https://mosis.eecs.utk.edu/publications/liu2015tracking.pdf); [PMC11013971 non-contact HR via CSI](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11013971/); [Sleep Monitoring Using WiFi Signal (Wang, Yang, Mao)](https://www.eng.auburn.edu/~szm0001/papers/sleep-monitoring_chapter.pdf)
  - "In the wild" evaluation: housemate motion caused false positives in WiFi sleep and vital-sign monitoring — [On Goodness of WiFi based Monitoring of Vital Signs in the Wild (arXiv 2003.09386)](https://arxiv.org/pdf/2003.09386)
  - Range: FarSense (IMWUT 2019) raised respiration-sensing range to about 8–9 m (house-level), with 100% detection up to 8 m across 12 volunteers per a survey — [FarSense](https://arxiv.org/pdf/1907.03994); [House-level respiration (ResearchGate)](https://www.researchgate.net/publication/334441249_A_CSI-ratio_Model_Based_House-level_Respiration_Monitoring_System_Using_COTS_WiFi_Devices); [JCDE survey](https://academic.oup.com/jcde/article/8/2/510/6137731)
  - Single-antenna blind-spot-free respiration — [SA-WiSense (arXiv 2507.17623)](https://arxiv.org/html/2507.17623)
- **Through-wall sensing:**
  - WiSee classified gestures through walls (94% average across scenarios) — [WiSee](https://wisee.cs.washington.edu/wisee_paper.pdf)
  - MIT Wi-Vi (2013) detected and tracked people through walls; WiTrack is described as much more accurate than Wi-Vi and able to track in 2D/3D — [Fadel Adib (Wikipedia)](https://en.wikipedia.org/wiki/Fadel_Adib); [WiTrack (Wikipedia)](https://en.wikipedia.org/wiki/WiTrack)
  - RF-Capture (2015) recovered a coarse 3D human figure through walls (no cm figure found) — [yage.ai through-wall review (2026)](https://yage.ai/share/wifi-through-wall-sensing-en-20260406.html)
- **Pose estimation:**
  - **RF-Pose (MIT, CVPR 2018):** a custom radio transmitting about 1000× less power than WiFi (not commodity CSI). It reached an average precision of 58.1 for 2D keypoints in through-wall scenes, where a vision baseline fails completely, and 83.4% top-1 person identification in visible scenes — [CVPR 2018 paper](https://openaccess.thecvf.com/content_cvpr_2018/papers/Zhao_Through-Wall_Human_Pose_CVPR_2018_paper.pdf)
  - **WiPose (MobiCom 2020):** the first single-person 3D WiFi pose system (CNN-LSTM). A news write-up reports an average joint error of 2.83 cm and 35% better accuracy than prior work (unverified against the paper) — [GIGAZINE](https://gigazine.net/gsc_news/en/20200827-wifi-3d-human-pose-wipose/); [Towards Robust and Realistic Human Pose Estimation via WiFi (arXiv 2501.09411)](https://arxiv.org/pdf/2501.09411)
  - **DensePose From WiFi (CMU; Geng, Huang, De la Torre; MS thesis Aug 2022, arXiv Dec 31, 2022):**
    - Hardware: two TP-Link AC1750 routers (3 antennas each, 3×3), 30 subcarriers at 2.4 GHz ±20 MHz, CSI sampled at 100 Hz.
    - Results: WiFi DensePose reached AP 43.5 and AP@50 87.2, vs. AP 84.7 and AP@50 94.4 for an image-based model. The WiFi data had no manual labels (pseudo ground truth from images).
    - Limits: performance is limited by scarce public training data, especially under different layouts.
    - Sources: [arXiv 2301.00250](https://arxiv.org/abs/2301.00250); [CMU RI thesis](https://www.ri.cmu.edu/app/uploads/2022/08/jiaqigen_msr_thesis.pdf); [InfoQ 2023](https://www.infoq.com/news/2023/02/human-detection-wifi/)
  - **2024–2026 pose work:** Person-in-WiFi 3D (end-to-end multi-person 3D pose, CVPR 2024) — [ResearchGate](https://www.researchgate.net/publication/384235671_Person-in-WiFi_3D_End-to-End_Multi-Person_3D_Pose_Estimation_with_Wi-Fi); VST-Pose (2025) — [arXiv 2507.09672](https://arxiv.org/pdf/2507.09672); RePos for cross-environment 3D pose (2026) — [arXiv 2607.02986](https://arxiv.org/pdf/2607.02986); RFPose-OT — [arXiv 2301.13013](https://arxiv.org/pdf/2301.13013)
- **Person identification:**
  - **BFId (ACM CCS 2025, KIT):** identifies people from plaintext beamforming feedback with 99.5% ± 0.38% accuracy over 197 participants, using standard WiFi devices; the person does not need to carry a device — [ACM DL](https://dl.acm.org/doi/epdf/10.1145/3719027.3765062); [unpaywall](https://unpaywall.org/10.1145/3719027.3765062); [TechExplorist coverage](https://www.techexplorist.com/standard-wifi-identify-individuals-near-perfect-accuracy/103068/)
  - SenseFi's NTU-Fi Human-ID (gait-based) exceeded 93% accuracy — [SenseFi](https://pmc.ncbi.nlm.nih.gov/articles/PMC10028433/)
  - An ACM survey on WiFi human identification (2025) — [ACM CSUR 10.1145/3708323](https://dl.acm.org/doi/10.1145/3708323)

### Inferences
- **Commodity vs. custom radios:** the most striking demonstrations (through-wall pose with RF-Pose, cm-level 3D tracking with WiTrack) used custom FMCW radios with GHz-scale bandwidth, not commodity WiFi CSI. Commodity-WiFi results (DensePose-from-WiFi, WiPose, Person-in-WiFi) are mostly same-room, and accuracy drops in new layouts.
- **Lab vs. real homes:** the gap shows in presence detection: the large real-home deployment reached 92.6% against 97–99% lab claims, with pets and appliances the main error source until a dedicated classifier was added.

### Gaps
- **E-eyes (MobiCom 2014) accuracy:** not found in this session.
- **Person-in-WiFi 3D numbers:** one search summary attributed "92.61% accuracy in real homes, 280 devices, two years" to Person-in-WiFi 3D. Those figures actually belong to the 2025 "Scaling WiFi Sensing" paper (arXiv 2506.04322), so they should NOT be attributed to Person-in-WiFi 3D. The same summary's "62.01 mm joint error" and "mPCK 0.90@20px / 0.98@50px through-wall" also could not be confirmed as Person-in-WiFi 3D results.
- **WiPose's 2.83 cm figure:** only seen in a news write-up.
- **RF-Pose visible-scene AP:** not confirmed.
- **Other missing sources:** sleep-stage classification accuracy from WiFi CSI (MIT's sleep-staging work used custom radios), and keystroke inference (WiKey) numbers, were not searched.

## 6. Landmark papers, research groups, and 2024–2026 advances

### Takeaway
The field grew out of a handful of labs: UW (WiSee), MIT CSAIL Katabi/Adib (Wi-Vi, WiTrack, RF-Capture, RF-Pose), Stanford Katti (SpotFi), Peking University Daqing Zhang (Fresnel zone, FarSense), Tsinghua Zheng Yang (Widar 1/2/3), Michigan State / Nanjing (CARM), Auburn Shiwen Mao (PhaseBeat), NTU Singapore (SenseFi/NTU-Fi) and CMU De la Torre (DensePose-from-WiFi). The main 2025–2026 milestones are:
- **Standard:** IEEE 802.11bf, approved May 2025 and published Sept 2025.
- **Foundation models:** AM-FM, CSI-JEPA, UniCSI, plus the Scale-What-Counts study.
- **LLM-based sensing:** Wi-Chat, WirelessSenseLLM.
- **Wi-Fi 6/7 tooling and BFI:** 802.11ax CSI at 160 MHz on AX200/AX210, and BFI-based sensing/attacks on unmodified devices.
- **Real-world scale:** a deployment at the scale of millions of devices.

### Cited Findings
- **Timeline of landmark systems (year, venue, headline):**
  - **2013, WiSee (UW):** Doppler-based whole-home gestures, 94% for 9 gestures — [paper](https://wisee.cs.washington.edu/wisee_paper.pdf)
  - **2013–2015, Wi-Vi / WiTrack / WiTrack2.0 / RF-Capture (MIT, Adib & Katabi):** through-wall detection and 10–20 cm 3D tracking — [WiTrack](https://witrack.csail.mit.edu/witrack-paper.pdf); [Fadel Adib](https://en.wikipedia.org/wiki/Fadel_Adib)
  - **2014/2017, WiFall:** fall detection, 90–94% precision — [IEEE](https://ieeexplore.ieee.org/document/7458186/)
  - **2015, CARM:** CSI-speed model, 96% HAR — [JCDE survey](https://academic.oup.com/jcde/article/8/2/510/6137731)
  - **2015, SpotFi (Stanford):** 40 cm median localization — [paper](https://web.stanford.edu/~skatti/pubs/sigcomm15-spotfi.pdf)
  - **2016–2017, RT-Fall:** real-time fall detection — [IEEE](https://ieeexplore.ieee.org/document/7458198/)
  - **2017, IndoTrack; 2018, Widar2.0 (single-link tracking):** conjugate multiplication + Doppler — [Widar2.0](https://tns.thss.tsinghua.edu.cn/~qiankun/files/MobiSys18_Widar2.0_paper.pdf)
  - **2018, RF-Pose (CVPR):** through-wall pose — [CVPR](https://openaccess.thecvf.com/content_cvpr_2018/papers/Zhao_Through-Wall_Human_Pose_CVPR_2018_paper.pdf)
  - **2019, FarSense (IMWUT/UbiComp):** CSI ratio, about 8 m respiration range — [arXiv](https://arxiv.org/pdf/1907.03994)
  - **2019, Widar3.0 (MobiSys; TPAMI extension):** BVP, zero-effort cross-domain — [paper](https://tns.thss.tsinghua.edu.cn/~yangzheng/papers/Zheng-Widar3-MobiSys2019.pdf)
  - **2020, WiPose (MobiCom):** 3D pose from WiFi — [GIGAZINE](https://gigazine.net/gsc_news/en/20200827-wifi-3d-human-pose-wipose/)
  - **2020, PhaseBeat (ACM HEALTH):** vital signs — [paper](https://www.eng.auburn.edu/~szm0001/papers/PhaseBeat_ACMHealth20.pdf)
  - **2022–2023, DensePose From WiFi (CMU)** — [arXiv](https://arxiv.org/abs/2301.00250)
  - **2022–2023, SenseFi benchmark (Patterns)** — [Cell](https://www.cell.com/patterns/fulltext/S2666-3899(23)00040-5)
- **IEEE 802.11bf-2025 ("Enhancements for WLAN Sensing", Amendment 4 to 802.11-2024):**
  - Approved by the IEEE SA Standards Board on 28 May 2025; published 26 Sept 2025.
  - Covers license-exempt bands between 1 and 7.125 GHz and above 45 GHz (60 GHz via the DMG/EDMG PHYs).
  - It defines measurement and signaling procedures; sensing algorithms and applications are left to vendors.
  - Sources: [IEEE Std 802.11bf-2025 preview](https://store.accuristech.com/products/preview/2901441); [IEEE 802.11 WG](https://www.ieee802.org/11/); [en-standard.eu listing](https://www.en-standard.eu/ieee-802-11bf-2025-ieee-standard-for-information-technology-telecommunications-and-information-exchange-between-systems-local-and-metropolitan-area-networks-specific-requirements-part-11-wireless-lan-medium-access-control-mac-and-physical-layer/); [IEEE 802.11bf: Toward Ubiquitous Wi-Fi Sensing (arXiv 2103.14918)](https://arxiv.org/pdf/2103.14918); [Toward ISAC in 802.11bf (arXiv 2212.13930)](https://arxiv.org/pdf/2212.13930); [Wi-Fi: Twenty-Five Years and Counting (arXiv 2507.09613)](https://arxiv.org/html/2507.09613v2)
- **2025–2026 foundation-model and LLM wave (details in Section 4):** CSI-Bench (26 environments, 35 users); Scale-What-Counts (+2.2–15.7% zero-shot cross-domain); AM-FM/AmbientFM (9.2M samples, 9 tasks); CSI-JEPA; UniCSI; WiFi-JEPA; Wi-Chat (about 90% zero-shot HAR); WirelessSenseLLM; CSI-Agent — [CSI-Bench](https://arxiv.org/html/2505.21866v1); [2511.18792](https://arxiv.org/abs/2511.18792); [2602.11200](https://arxiv.org/html/2602.11200v2); [2605.14171](https://arxiv.org/html/2605.14171); [2610.09559](https://arxiv.org/html/2610.09559); [2502.12421](https://arxiv.org/pdf/2502.12421); [2605.14070](https://arxiv.org/abs/2605.14070)
- **Wi-Fi 6 / ax sensing hardware:** 802.11ax CSI at 160 MHz with up to 1992 subcarriers via PicoScenes on AX200/AX210; FeitCSI open-source for AX200/AX210 at 2.4/5/6 GHz — [CMC 2025 survey](https://cdn.techscience.cn/files/cmc/2025/TSP_CMC-86-1/TSP_CMC_71047/TSP_CMC_71047.pdf); [VesperCSI (arXiv 2610.22581)](https://arxiv.org/pdf/2610.22581)
- **Multi-link sensing finding (2026):** "Less is More: The Dilution Effect in Multi-Link Wireless Sensing." In a TDMA mesh, each extra node lengthens the polling cycle and lowers the per-link sampling rate. Going from 1.4 Hz to 4.2 Hz by removing nodes restored headroom above Nyquist for 1–3 Hz limb motion, so adding links can hurt — [arXiv 2602.10823](https://arxiv.org/html/2602.10823)
- **Collaborative and edge sensing (2026):** CREWS, robust edge WiFi sensing with asynchronous and incomplete observations from multiple devices — [arXiv 2605.30356](https://arxiv.org/pdf/2605.30356)
- **Practical ISAC primer for commodity Wi-Fi (2026)** — [Path to Diversity (arXiv 2601.12980)](https://arxiv.org/pdf/2601.12980)
- **Multi-person sensing:** MUSE-Fi, contactless multi-person sensing — [arXiv 2308.10234](https://arxiv.org/pdf/2308.10234)
- **Reproducibility survey of CSI datasets/models** — [ResearchGate 401244480](https://www.researchgate.net/publication/401244480_A_Survey_on_CSI-based_Wi-Fi_Sensing_Datasets_and_Models_with_a_Focus_on_Reproducibility); systematic capability/limitation study — [Exposing the CSI (ResearchGate)](https://www.researchgate.net/publication/370121536_Exposing_the_CSI_A_Systematic_Investigation_of_CSI-based_Wi-Fi_Sensing_Capabilities_and_Limitations)

### Inferences
- **Three shifts in 2025–2026:**
  - From research NICs (Intel 5300, 30 subcarriers, 2009-era 802.11n) to Wi-Fi 6/6E hardware (AX210, up to 160 MHz, about 2000 subcarriers) and standardized procedures (802.11bf).
  - From task-specific supervised models to pre-trained foundation encoders.
  - From lab studies to fleet-scale deployments.
- **What 802.11bf means:** it standardizes how devices request and report sensing measurements, not what they infer. Accuracy will therefore keep depending on vendor algorithms.

### Gaps
- Wi-Fi 7 (802.11be) multi-link-operation (MLO) sensing papers, and 320 MHz CSI tools: no reliable source found.
- Group affiliations (e.g., which lab authored SenseFi, CARM and Scale-What-Counts) are partly from my background knowledge and not confirmed in the retrieved snippets: SenseFi/NTU-Fi = NTU Singapore (Jianfei Yang, Lihua Xie); CARM = Wei Wang, Alex X. Liu, Muhammad Shahzad et al.; Scale-What-Counts = UNSW (Wen Hu).
- The exact 802.11bf feature list (sensing measurement setup, sensing-by-proxy, trigger-based sounding) was not retrieved.

## 7. Limitations, risks, privacy and security

### Takeaway
WiFi sensing is fundamentally environment-specific. CSI encodes the whole room's multipath, so models break when furniture, layout, device placement, people or hardware change. They also confuse humans with pets, fans and robot vacuums; struggle with several simultaneous people; need high and steady packet rates that compete with data traffic; and depend on geometry (Fresnel blind spots, LoS vs. NLoS). On the security side, the same physics allows covert sensing: plaintext beamforming feedback lets a passive sniffer detect occupancy and identify individuals (99.5%) with unmodified devices, and deep CSI models are vulnerable to adversarial perturbation.

### Cited Findings
- **Environment dependence and retraining:**
  - Domain shift (environment, location, orientation, user, device) is the central problem the generalization survey addresses — [arXiv 2503.08008](https://arxiv.org/html/2503.08008v2)
  - Fall detection drops to about 80% cross-domain — [arXiv 2005.11932](https://arxiv.org/pdf/2005.11932)
  - DensePose-from-WiFi performance is limited under different layouts — [InfoQ](https://www.infoq.com/news/2023/02/human-detection-wifi/)
  - Room-level occupancy errors come from cross-room interference and domain shift — [ScienceDirect 2025](https://www.sciencedirect.com/science/article/abs/pii/S2352710225013920)
  - Receiver hardware alters CSI for the same channel — [arXiv 2605.26836](https://arxiv.org/pdf/2605.26836)
- **Non-human motion (pets, fans, vacuums):**
  - Pets, robot vacuums and oscillating appliances caused 63.1% of false-positive detection events before mitigation, 8.4% after — [arXiv 2506.04322](https://arxiv.org/abs/2506.04322)
  - Most WiFi sensing work assumes any motion is human — [arXiv 2602.10823](https://arxiv.org/html/2602.10823); [ResearchGate experience paper](https://www.researchgate.net/publication/392466529_Experience_Paper_Scaling_WiFi_Sensing_to_Millions_of_Commodity_Devices_for_Ubiquitous_Home_Monitoring)
- **Multiple people:**
  - WiFi's low spatial resolution and interference between several moving users are major challenges. People moving in separate rooms were frequently misattributed, and the large deployment does not identify individual users — [ResearchGate experience paper](https://www.researchgate.net/publication/392466529_Experience_Paper_Scaling_WiFi_Sensing_to_Millions_of_Commodity_Devices_for_Ubiquitous_Home_Monitoring)
  - Housemate motion causes false positives in sleep/vital monitoring — [arXiv 2003.09386](https://arxiv.org/pdf/2003.09386)
- **Packet-rate requirements:**
  - The Nyquist limit applies: at a long-run packet rate of about 1 Hz, the Nyquist frequency is 0.5 Hz and walking Doppler cannot be resolved — [wifi-presence-sensing GitHub](https://github.com/recklight/wifi-presence-sensing)
  - A 1.4 Hz multi-link mesh aliased 1–3 Hz limb motion — [arXiv 2602.10823](https://arxiv.org/html/2602.10823)
  - 3 m/s at 7 GHz needs about 280 Hz or more — [US patent 12724106](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12724106)
  - About 100 Hz CSI was tolerable on home networks at scale; higher CSI rates cause sensing/communication interference — [arXiv 2506.04322](https://arxiv.org/abs/2506.04322)
- **Geometry and blind spots:**
  - Amplitude-based sensing is worst at Fresnel-zone boundaries — [JCDE survey](https://academic.oup.com/jcde/article/8/2/510/6137731)
  - Mitigations: FarSense's CSI ratio — [FarSense](https://arxiv.org/pdf/1907.03994); SA-WiSense — [arXiv 2507.17623](https://arxiv.org/html/2507.17623)
- **Localization accuracy collapses in NLoS:** SpotFi went from 0.4 m (authors) to 1.9–3.3 m in independent NLoS-heavy tests — [PMC9143096](https://pmc.ncbi.nlm.nih.gov/articles/PMC9143096/)
- **Privacy attacks on unmodified devices:**
  - **BFId (ACM CCS 2025):** identity inference from beamforming feedback, 99.5% ± 0.38% over 197 participants, using standard WiFi hardware — [ACM](https://dl.acm.org/doi/epdf/10.1145/3719027.3765062); [webiano coverage](https://webiano.digital/a-99-5-percent-wi-fi-identification-test-exposes-a-privacy-gap-inside-ordinary-routers/); [thecybersecguru explainer](https://thecybersecguru.com/news/bfid-wifi-identity-inference/)
  - **LeakyBeam (NDSS 2025, "Lend Me Your Beam"):** a distant passive sniffer captures plaintext BFI packets from victims' commercial WiFi clients to detect occupancy — [NDSS PDF](https://www.ndss-symposium.org/wp-content/uploads/2025-5-paper.pdf)
  - IEEE 802.11 requires plaintext Compressed Beamforming Reports, so this is a design feature rather than an implementation bug — [shankarwifi BFI privacy](https://shankarwifi.com/bfi-privacy/)
  - Existing countermeasures for compressed CSI feedback offer only heuristic protection without formal privacy guarantees — [Protecting Human Activity Signatures in Compressed IEEE 802.11 CSI Feedback (arXiv 2512.18529)](https://arxiv.org/pdf/2512.18529)
- **Through-wall surveillance capability:** WiSee (gestures through walls, 2013), Wi-Vi/WiTrack (people through walls), RF-Pose (pose through walls, AP 58.1) — [WiSee](https://wisee.cs.washington.edu/wisee_paper.pdf); [WiTrack](https://witrack.csail.mit.edu/witrack-paper.pdf); [RF-Pose](https://openaccess.thecvf.com/content_cvpr_2018/papers/Zhao_Through-Wall_Human_Pose_CVPR_2018_paper.pdf)
- **Side-channel keystroke/PIN inference:** acoustic-assisted WiFi PIN inference without training (AirKey, 2026) — [arXiv 2608.03151](https://arxiv.org/pdf/2608.03151)
- **Adversarial robustness:** a 2025 systematic evaluation of adversarial attacks on CSI-based sensing models — [Towards Trustworthy Wi-Fi CSI-based Sensing (arXiv 2511.20456)](https://arxiv.org/pdf/2511.20456)

### Inferences
- **No calibration-free fine-grained recognition yet:** even the best cross-domain methods (Widar3.0 BVP, foundation models) still lose about 5–20 points in new domains, and real-home presence detection settles around 92–93%. Fine-grained recognition (activities, gestures, pose) in an arbitrary new home without calibration remains unsolved as of late 2026. Coarse presence/motion detection is the mature, deployable capability.
- **Policy implications:**
  - The BFI attacks matter most because they need neither firmware changes nor cooperation from the target device; any Wi-Fi 5/6/7 network with MU-MIMO beamforming leaks BFI.
  - 802.11bf standardizes sensing but leaves algorithms to vendors, so privacy protection will depend on implementations and future amendments.

### Gaps
- I found no primary-source figures on the maximum through-wall range for commodity WiFi CSI (as opposed to custom radios).
- I found no quantitative study in this session of how accuracy degrades as the number of simultaneous people grows (beyond counting accuracy falling from about 98% for 1 person to about 88% for 5).
- Older drone- and WiFi-based device-localization attacks (e.g., "Wi-Peep") and CSI-based keystroke inference (WiKey) were not searched, so I give no figures for them.
