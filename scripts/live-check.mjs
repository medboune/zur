// Live check of the production site, run by .github/workflows/live-check.yml.
// Results are reported as GitHub annotations (readable without login), not committed.
// STAGE 1: existing pages unchanged + catalog intro + crawl. 2: + three RFQ samples. 3: all 20 RFQ listings + search.
import { chromium } from "playwright";

const STAGE = 2;
const BASE = "https://zuronix.com";
const NEW = [{"n": 1, "slug": "dell-p2r3r-hba330-mini-mono", "ref": "ZX-T4K80R", "h1": "Dell P2R3R HBA330 Mini Mono SAS Host Bus Adapter", "name": "Dell P2R3R HBA330 Mini Mono SAS Host Bus Adapter", "title": "Dell P2R3R HBA330 Mini Mono 12Gb/s SAS HBA | Zuronix", "meta": "Request a quote for Dell P2R3R HBA330 Mini Mono 12Gb/s SAS HBA. Include the server model, backplane type and cable requirements.", "brand": "Dell", "cat": "Storage controllers for rack servers", "lk": ["P2R3R", "0P2R3R"], "short": "Dell P2R3R HBA330", "rfq": "Include the server model, backplane type and cable requirements. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Can I use a PERC H330 or an add-in card instead?", "a": "The P2R3R request is for a non-RAID Mini Mono board. A PERC RAID controller or a standard PCIe card requires a separate fit check.", "specs": [["Reference", "P2R3R / 0P2R3R"], ["Format", "Mini Mono"], ["Interface", "SAS up to 12 Gb/s"], ["Function", "Non-RAID host bus adapter"]], "group": "servers"}, {"n": 2, "slug": "dxd9h-compatible-2-5-inch-drive-tray-r640-r740", "ref": "ZX-YKYD7R", "h1": "DXD9H Compatible 2.5-inch Drive Tray for PowerEdge R640 and R740", "name": "DXD9H Compatible 2.5-inch Drive Tray for PowerEdge R640 and R740", "title": "DXD9H Compatible 2.5-inch Tray for R640 / R740 | Zuronix", "meta": "Request a quote for DXD9H Compatible 2.5-inch Tray for R640 / R740. Specify the chassis, bay size, tray count and screw requirements.", "brand": null, "cat": "Drive trays & adapters for rack servers", "lk": ["DXD9H", "0DXD9H"], "short": "DXD9H Compatible 2.5-inch", "rfq": "Specify the chassis, bay size, tray count and screw requirements. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Does every R740 use this carrier?", "a": "R740 chassis configurations vary. Confirm the front bay size and existing tray reference. A 3.5-inch bay needs a different carrier.", "specs": [["Fit reference", "DXD9H / 0DXD9H"], ["Bay", "2.5-inch SFF"], ["Drive interface", "SAS or SATA"], ["Scope", "Tray only"]], "group": "servers"}, {"n": 3, "slug": "9w8c4-compatible-2-5-to-3-5-drive-tray-adapter", "ref": "ZX-A914MM", "h1": "9W8C4 Compatible 2.5-inch Drive to 3.5-inch Tray Adapter", "name": "9W8C4 Compatible 2.5-inch Drive to 3.5-inch Tray Adapter", "title": "9W8C4 Compatible 2.5 to 3.5-inch Tray Adapter | Zuronix", "meta": "Request a quote for 9W8C4 Compatible 2.5 to 3.5-inch Tray Adapter. Send the outer tray reference, drive type and mounting hardware needed.", "brand": null, "cat": "Drive trays & adapters for rack servers", "lk": ["9W8C4", "09W8C4"], "short": "9W8C4 Compatible 2.5-inch", "rfq": "Send the outer tray reference, drive type and mounting hardware needed. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Does the bracket convert a drive interface?", "a": "It changes mounting position only. Check the drive interface and backplane separately. The outer tray and hardware must be specified in the quote.", "specs": [["Fit reference", "9W8C4 / 09W8C4"], ["Drive", "2.5-inch"], ["Outer carrier", "Matching 3.5-inch tray"], ["Scope", "Mechanical adapter only"]], "group": "servers"}, {"n": 4, "slug": "x7k8w-compatible-3-5-inch-drive-tray-r740-r740xd", "ref": "ZX-JSNVQD", "h1": "X7K8W Compatible 3.5-inch Drive Tray for PowerEdge R740 and R740xd", "name": "X7K8W Compatible 3.5-inch Drive Tray for PowerEdge R740 and R740xd", "title": "X7K8W Compatible 3.5-inch Tray for R740 / R740xd | Zuronix", "meta": "Request a quote for X7K8W Compatible 3.5-inch Tray for R740 / R740xd. Include the chassis, drive size and whether you need mounting screws.", "brand": null, "cat": "Drive trays & adapters for rack servers", "lk": ["X7K8W", "0X7K8W"], "short": "X7K8W Compatible 3.5-inch", "rfq": "Include the chassis, drive size and whether you need mounting screws. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Can I request a smaller drive mount too?", "a": "Yes. Specify the 2.5-inch drive and request an adapter fit check. Tray holes and connector alignment must match before combining the parts.", "specs": [["Fit reference", "X7K8W / 0X7K8W"], ["Bay", "3.5-inch LFF"], ["Drive interface", "SAS or SATA"], ["Scope", "Tray only"]], "group": "servers"}, {"n": 5, "slug": "sfp-10g-lr-compatible-1310nm-10km", "ref": "ZX-0J2MJH", "h1": "Cisco SFP-10G-LR Compatible 10GBASE-LR SFP+ Transceiver", "name": "Cisco SFP-10G-LR Compatible 10GBASE-LR SFP+ Transceiver", "title": "SFP-10G-LR Compatible 10GBASE-LR SFP+ 10 km | Zuronix", "meta": "Request a quote for SFP-10G-LR Compatible 10GBASE-LR SFP+ 10 km. Provide both host models, fiber length and total module count.", "brand": null, "cat": "Networking — optics", "lk": ["SFP-10G-LR", "10GBASE-LR"], "short": "Cisco SFP-10G-LR Compatible", "rfq": "Provide both host models, fiber length and total module count. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Is one module enough for a new link?", "a": "A new optical link normally needs a compatible transceiver at each end. For a replacement, identify the optic that will stay in service.", "specs": [["Fit reference", "Cisco SFP-10G-LR"], ["Optical interface", "1310 nm, duplex LC"], ["Fiber", "Single-mode fiber"], ["Reference reach", "Up to 10 km within the optical budget"]], "group": "networking"}, {"n": 6, "slug": "651687-001-2-5-smart-carrier-gen8-gen9", "ref": "ZX-MVGTTC", "h1": "HPE 651687-001 2.5-inch Smart Carrier for ProLiant Gen8 and Gen9", "name": "HPE 651687-001 2.5-inch Smart Carrier for ProLiant Gen8 and Gen9", "title": "651687-001 2.5-inch Smart Carrier for Gen8 / Gen9 | Zuronix", "meta": "Request a quote for 651687-001 2.5-inch Smart Carrier for Gen8 / Gen9. Share the ProLiant model, carrier reference and required tray count.", "brand": "HPE", "cat": "Drive trays & adapters for rack servers", "lk": ["651687-001", "651687001"], "short": "HPE 651687-001 2.5-inch", "rfq": "Share the ProLiant model, carrier reference and required tray count. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Is the ProLiant generation enough to choose a tray?", "a": "No. Check the bay format and Smart Carrier design on the chassis. A drive, mounting screws and any additional parts must be specified separately.", "specs": [["Reference", "651687-001"], ["Bay", "2.5-inch SFF"], ["Carrier family", "Smart Carrier"], ["Scope", "Drive tray only"]], "group": "servers"}, {"n": 7, "slug": "intel-x520-da2-dual-port-10gbe-sfp-plus", "ref": "ZX-5ZDPH4", "h1": "Intel X520-DA2 Dual-Port 10GbE SFP+ Server Adapter", "name": "Intel X520-DA2 Dual-Port 10GbE SFP+ Server Adapter", "title": "Intel X520-DA2 Dual-Port 10GbE SFP+ Adapter | Zuronix", "meta": "Request a quote for Intel X520-DA2 Dual-Port 10GbE SFP+ Adapter. Specify the board variant, bracket height and operating system.", "brand": "Intel", "cat": "Networking — adapters", "lk": ["X520-DA2", "X520DA2"], "short": "Intel X520-DA2 Dual-Port", "rfq": "Specify the board variant, bracket height and operating system. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Are optics or cables part of this request?", "a": "The base request covers the adapter. List any optics or direct attach cables separately with the switch model and required length.", "specs": [["Model", "X520-DA2"], ["Ports", "2 × 10GbE SFP+"], ["Host interface", "PCIe 2.0"], ["Ordering reference", "E10G42BTDA"]], "group": "networking"}, {"n": 8, "slug": "broadcom-9400-16i-tri-mode-hba", "ref": "ZX-AR0WS5", "h1": "Broadcom 9400-16i Tri-Mode Host Bus Adapter", "name": "Broadcom 9400-16i Tri-Mode Host Bus Adapter", "title": "Broadcom 9400-16i Tri-Mode SAS SATA NVMe HBA | Zuronix", "meta": "Request a quote for Broadcom 9400-16i Tri-Mode SAS SATA NVMe HBA. Include the backplane, drive mix, firmware needs and bracket height.", "brand": "Broadcom", "cat": "Storage controllers for rack servers", "lk": ["9400-16i", "940016i"], "short": "Broadcom 9400-16i Tri-Mode", "rfq": "Include the backplane, drive mix, firmware needs and bracket height. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Can all 16 lanes run separate x4 NVMe drives?", "a": "Lane count alone does not determine drive count. NVMe connections depend on lane allocation, cabling and the backplane design.", "specs": [["Model", "9400-16i"], ["Protocols", "SAS, SATA and NVMe"], ["Internal connectors", "4 × SFF-8643"], ["Host interface", "PCIe 3.1 x8"]], "group": "servers"}, {"n": 9, "slug": "intel-i350-t4v2-quad-port-gigabit-rj45", "ref": "ZX-6SST1C", "h1": "Intel I350-T4V2 Four-Port Gigabit Ethernet Server Adapter", "name": "Intel I350-T4V2 Four-Port Gigabit Ethernet Server Adapter", "title": "Intel I350-T4V2 Quad-Port Gigabit RJ45 Adapter | Zuronix", "meta": "Request a quote for Intel I350-T4V2 Quad-Port Gigabit RJ45 Adapter. Send the required V2 board variant, host model and bracket height.", "brand": "Intel", "cat": "Networking — adapters", "lk": ["I350-T4V2", "I350T4V2"], "short": "Intel I350-T4V2 Four-Port", "rfq": "Send the required V2 board variant, host model and bracket height. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Does the quote cover any four-port I350?", "a": "The requested model is I350-T4V2. Include any vendor board requirements and bracket height to keep the revision and fit explicit.", "specs": [["Model", "I350-T4V2"], ["Ports", "4 × 1GbE RJ45"], ["Host interface", "PCIe 2.1 x4"], ["Medium", "Copper twisted pair"]], "group": "networking"}, {"n": 10, "slug": "sfp-10g-sr-compatible-850nm-om3", "ref": "ZX-D0ZMTY", "h1": "Cisco SFP-10G-SR Compatible 10GBASE-SR SFP+ Transceiver", "name": "Cisco SFP-10G-SR Compatible 10GBASE-SR SFP+ Transceiver", "title": "SFP-10G-SR Compatible 10GBASE-SR SFP+ 850 nm | Zuronix", "meta": "Request a quote for SFP-10G-SR Compatible 10GBASE-SR SFP+ 850 nm. Include both host models, OM grade, run length and module count.", "brand": null, "cat": "Networking — optics", "lk": ["SFP-10G-SR", "10GBASE-SR"], "short": "Cisco SFP-10G-SR Compatible", "rfq": "Include both host models, OM grade, run length and module count. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Will any multimode run support 300 meters?", "a": "Reach depends on fiber grade and link loss. The 300 m reference applies to OM3 under supported link conditions.", "specs": [["Fit reference", "Cisco SFP-10G-SR"], ["Optical interface", "850 nm, duplex LC"], ["Fiber", "Multimode fiber"], ["Reference reach", "Up to 300 m on OM3"]], "group": "networking"}, {"n": 11, "slug": "dell-kmccd-perc-h730-mini-mono", "ref": "ZX-HWSEF2", "h1": "Dell KMCCD PERC H730 Mini Mono RAID Controller", "name": "Dell KMCCD PERC H730 Mini Mono RAID Controller", "title": "Dell KMCCD PERC H730 Mini Mono 1GB RAID | Zuronix", "meta": "Request a quote for Dell KMCCD PERC H730 Mini Mono 1GB RAID. Provide the PowerEdge model, controller label and battery requirements.", "brand": "Dell", "cat": "Storage controllers for rack servers", "lk": ["KMCCD", "0KMCCD"], "short": "Dell KMCCD PERC", "rfq": "Provide the PowerEdge model, controller label and battery requirements. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Does the request automatically include a battery and cable?", "a": "List the battery and cable separately if required. Ask for the battery test result and exact contents in the quote.", "specs": [["Reference", "KMCCD / 0KMCCD"], ["Format", "Mini Mono"], ["Cache", "1 GB NV"], ["SAS interface", "Up to 12 Gb/s"]], "group": "servers"}, {"n": 12, "slug": "lc-mu-1-25mm-fiber-cleaner-pen", "ref": "ZX-KMGRK5", "h1": "LC/MU 1.25 mm Fiber Optic Connector Cleaner Pen", "name": "LC/MU 1.25 mm Fiber Optic Connector Cleaner Pen", "title": "LC/MU 1.25 mm Fiber Connector Cleaner Pen | Zuronix", "meta": "Request a quote for LC/MU 1.25 mm Fiber Connector Cleaner Pen. Include connector type, access method and number of pens per site.", "brand": null, "cat": "Networking — fiber cleaning", "lk": ["LC/MU 1.25mm", "1.25 mm LC cleaner"], "short": "LC/MU 1.25 mm", "rfq": "Include connector type, access method and number of pens per site. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Will it fit SC or FC connectors?", "a": "Standard SC and FC connectors use 2.5 mm ferrules. Check ferrule diameter before requesting a cleaner for mixed connector types.", "specs": [["Connector families", "LC and MU"], ["Ferrule diameter", "1.25 mm"], ["Format", "Push-type cleaning pen"], ["Unit", "One pen"]], "group": "networking"}, {"n": 13, "slug": "sfp-h10gb-cu1m-compatible-1m-passive-dac", "ref": "ZX-W3PKWB", "h1": "Cisco SFP-H10GB-CU1M Compatible 1 m Passive SFP+ DAC", "name": "Cisco SFP-H10GB-CU1M Compatible 1 m Passive SFP+ DAC", "title": "SFP-H10GB-CU1M Compatible 1 m Passive 10G DAC | Zuronix", "meta": "Request a quote for SFP-H10GB-CU1M Compatible 1 m Passive 10G DAC. List both endpoint models, port speeds and the number of links.", "brand": null, "cat": "Networking — cables", "lk": ["SFP-H10GB-CU1M", "SFP+ DAC 1m"], "short": "Cisco SFP-H10GB-CU1M Compatible", "rfq": "List both endpoint models, port speeds and the number of links. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Can I use this cable between different host vendors?", "a": "Compatibility depends on both ports and their coding requirements. Identify the exact switch and adapter before requesting a mixed-vendor cable.", "specs": [["Fit reference", "Cisco SFP-H10GB-CU1M"], ["Length", "1 m"], ["Ends", "SFP+ to SFP+"], ["Medium", "Passive twinax copper, 10GbE"]], "group": "networking"}, {"n": 14, "slug": "sff-8643-to-4-sata-forward-1m", "ref": "ZX-M9KYNY", "h1": "SFF-8643 to 4 SATA Forward Breakout Cable, 1 m", "name": "SFF-8643 to 4 SATA Forward Breakout Cable, 1 m", "title": "SFF-8643 to 4 SATA Forward Breakout Cable 1 m | Zuronix", "meta": "Request a quote for SFF-8643 to 4 SATA Forward Breakout Cable 1 m. Send the controller model, drive count and connector orientation.", "brand": null, "cat": "Storage cables for rack servers", "lk": ["SFF-8643 to 4 SATA", "SFF8643 4x SATA 1m"], "short": "SFF-8643 to 4", "rfq": "Send the controller model, drive count and connector orientation. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Will this combine four motherboard SATA ports into a backplane?", "a": "No. That layout requires reverse wiring. This request runs from a compatible SFF-8643 controller to individual SATA drives.", "specs": [["Controller end", "1 × SFF-8643 Mini SAS HD"], ["Drive end", "4 × SATA data"], ["Direction", "Forward breakout"], ["Length", "1 m"]], "group": "servers"}, {"n": 15, "slug": "sff-8087-to-4-sata-forward-1m", "ref": "ZX-3T7MAA", "h1": "SFF-8087 to 4 SATA Forward Breakout Cable, 1 m", "name": "SFF-8087 to 4 SATA Forward Breakout Cable, 1 m", "title": "SFF-8087 to 4 SATA Forward Breakout Cable 1 m | Zuronix", "meta": "Request a quote for SFF-8087 to 4 SATA Forward Breakout Cable 1 m. Specify the host connector, number of drives and routing length.", "brand": null, "cat": "Storage cables for rack servers", "lk": ["SFF-8087 to 4 SATA", "SFF8087 4x SATA 1m"], "short": "SFF-8087 to 4", "rfq": "Specify the host connector, number of drives and routing length. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Does this cable supply drive power?", "a": "No. Each drive needs separate power. Confirm forward wiring and the Mini SAS controller connector before choosing a cable.", "specs": [["Controller end", "1 × SFF-8087 Mini SAS"], ["Drive end", "4 × 7-pin SATA data"], ["Direction", "Forward breakout"], ["Length", "1 m"]], "group": "servers"}, {"n": 16, "slug": "hpe-656244-001-530sfp-plus-dual-10gbe", "ref": "ZX-SYRZC7", "h1": "HPE 656244-001 530SFP+ Dual-Port 10GbE PCIe Adapter", "name": "HPE 656244-001 530SFP+ Dual-Port 10GbE PCIe Adapter", "title": "HPE 656244-001 530SFP+ Dual-Port 10GbE Adapter | Zuronix", "meta": "Request a quote for HPE 656244-001 530SFP+ Dual-Port 10GbE Adapter. Provide the spare number, server model and bracket height.", "brand": "HPE", "cat": "Networking — adapters", "lk": ["656244-001", "656244001"], "short": "HPE 656244-001 530SFP+", "rfq": "Provide the spare number, server model and bracket height. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Is this a FlexibleLOM card?", "a": "The 656244-001 request covers a PCIe adapter. Verify the slot and mounting layout if the server currently uses a FlexibleLOM module.", "specs": [["Spare reference", "656244-001"], ["Model", "530SFP+"], ["Ports", "2 × 10GbE SFP+"], ["Host interface", "PCIe 2.0 x8"]], "group": "networking"}, {"n": 17, "slug": "lsi-sas-9300-16i-16-port-hba", "ref": "ZX-7ZA3B6", "h1": "Broadcom LSI SAS 9300-16i 16-Port Internal Host Bus Adapter", "name": "Broadcom LSI SAS 9300-16i 16-Port Internal Host Bus Adapter", "title": "LSI SAS 9300-16i 16-Port 12Gb/s Internal HBA | Zuronix", "meta": "Request a quote for LSI SAS 9300-16i 16-Port 12Gb/s Internal HBA. Include the backplane, drive type, bracket and firmware requirements.", "brand": "Broadcom", "cat": "Storage controllers for rack servers", "lk": ["9300-16i", "SAS9300-16i"], "short": "Broadcom LSI SAS", "rfq": "Include the backplane, drive type, bracket and firmware requirements. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Does the listing specify a preinstalled firmware version?", "a": "Include the exact firmware revision or mode you require. Request confirmation for the actual board before relying on a particular configuration.", "specs": [["Model", "SAS 9300-16i"], ["Internal connectors", "4 × SFF-8643 x4"], ["SAS speed", "Up to 12 Gb/s per lane"], ["Host interface", "PCIe 3.0 x8"]], "group": "servers"}, {"n": 18, "slug": "sfp-25g-sr-s-compatible-850nm-sfp28", "ref": "ZX-1BB893", "h1": "Cisco SFP-25G-SR-S Compatible 25GBASE-SR SFP28 Transceiver", "name": "Cisco SFP-25G-SR-S Compatible 25GBASE-SR SFP28 Transceiver", "title": "SFP-25G-SR-S Compatible 25GBASE-SR SFP28 | Zuronix", "meta": "Request a quote for SFP-25G-SR-S Compatible 25GBASE-SR SFP28. Include both ports, FEC settings, fiber grade and distance.", "brand": null, "cat": "Networking — optics", "lk": ["SFP-25G-SR-S", "25GBASE-SR"], "short": "Cisco SFP-25G-SR-S Compatible", "rfq": "Include both ports, FEC settings, fiber grade and distance. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Will a 10G SFP+ port provide a 25G link?", "a": "A 25G link requires both endpoints to support the speed and suitable FEC settings. Matching connector dimensions alone cannot establish compatibility.", "specs": [["Fit reference", "Cisco SFP-25G-SR-S"], ["Optical interface", "850 nm, duplex LC"], ["Reference reach", "Up to 70 m on OM3 or 100 m on OM4"], ["Host check", "25GbE SFP28 and RS-FEC"]], "group": "networking"}, {"n": 19, "slug": "intel-x710-da2-dual-port-10gbe-sfp-plus", "ref": "ZX-0SBZ3C", "h1": "Intel X710-DA2 Dual-Port 10GbE SFP+ Network Adapter", "name": "Intel X710-DA2 Dual-Port 10GbE SFP+ Network Adapter", "title": "Intel X710-DA2 Dual-Port 10GbE SFP+ Adapter | Zuronix", "meta": "Request a quote for Intel X710-DA2 Dual-Port 10GbE SFP+ Adapter. List the board number, host system, bracket and link media.", "brand": "Intel", "cat": "Networking — adapters", "lk": ["X710-DA2", "X710DA2"], "short": "Intel X710-DA2 Dual-Port", "rfq": "List the board number, host system, bracket and link media. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Is a vendor-specific board interchangeable with a retail card?", "a": "Firmware, support and bracket requirements can differ. Identify any required board number and the intended link media before accepting a substitute.", "specs": [["Model", "X710-DA2"], ["Ports", "2 × SFP+"], ["Port rates", "10/1GbE on supported links"], ["Host interface", "PCIe 3.0 x8"]], "group": "networking"}, {"n": 20, "slug": "mcx4121a-acat-connectx-4-lx-dual-25gbe", "ref": "ZX-XTYYFJ", "h1": "Mellanox MCX4121A-ACAT ConnectX-4 Lx Dual-Port 25GbE Adapter", "name": "Mellanox MCX4121A-ACAT ConnectX-4 Lx Dual-Port 25GbE Adapter", "title": "MCX4121A-ACAT ConnectX-4 Lx Dual 25GbE SFP28 | Zuronix", "meta": "Request a quote for MCX4121A-ACAT ConnectX-4 Lx Dual 25GbE SFP28. Include the ACAT suffix, bracket height, switch model and port speed.", "brand": "Mellanox", "cat": "Networking — adapters", "lk": ["MCX4121A-ACAT", "MCX4121AACAT"], "short": "Mellanox MCX4121A-ACAT ConnectX-4", "rfq": "Include the ACAT suffix, bracket height, switch model and port speed. Please include quantity, destination country and postal code, and the required delivery date.", "q": "Can I specify only ConnectX-4 Lx?", "a": "The family includes different port counts and configurations. Include the full model and required bracket to identify the correct board.", "specs": [["Model", "MCX4121A-ACAT"], ["Family", "ConnectX-4 Lx EN"], ["Ports", "2 × 25GbE SFP28"], ["Host interface", "PCIe 3.0 x8"]], "group": "networking"}];
const OLD = [{"slug": "cisco-nexus-93180yc-fx", "h1": "Cisco Nexus 93180YC-FX", "badge": "Refurbished", "loc": "United States", "title": "Cisco Nexus 93180YC-FX N9K-C93180YC-FX — Get a Quote | Zuronix", "brand": "Cisco"}, {"slug": "disco-dfd6362", "h1": "DISCO DFD6362", "badge": "Used", "loc": "USA / Asia", "title": "DISCO DFD6362 — Get a Quote | Zuronix", "brand": "DISCO"}, {"slug": "haas-vf-2ss", "h1": "Haas VF-2SS", "badge": "Used", "loc": "United States", "title": "Haas VF-2SS — Get a Quote | Zuronix", "brand": "Haas"}, {"slug": "nvidia-connectx-7-400g-ndr-adapter", "h1": "NVIDIA ConnectX-7 400G NDR adapter", "badge": "Used", "loc": "United States", "title": "NVIDIA ConnectX-7 400G NDR adapter MCX75310AAS-NEAT | Zuronix", "brand": "NVIDIA"}, {"slug": "nvidia-l40s-48gb", "h1": "NVIDIA L40S 48GB", "badge": "Refurbished", "loc": "United States", "title": "NVIDIA L40S 48GB GPU 900-2G133-0080-000 — Get a Quote | Zuronix", "brand": "NVIDIA"}, {"slug": "nvidia-hgx-b200-8-gpu-180gb", "h1": "NVIDIA HGX B200 8-GPU (180GB per GPU)", "badge": "New / unused", "loc": "United States", "title": "NVIDIA HGX B200 8-GPU (8x B200 180GB) — Get a Quote | Zuronix", "brand": "NVIDIA"}];
const SAMPLES = ["dell-p2r3r-hba330-mini-mono", "dxd9h-compatible-2-5-inch-drive-tray-r640-r740", "lc-mu-1-25mm-fiber-cleaner-pen"];
const LIVE_NEW = STAGE === 1 ? [] : NEW.filter((n) => STAGE === 3 || SAMPLES.includes(n.slug));
const FIX = "Please include quantity, destination country and postal code, and the required delivery date.";
const GRADES = ["New / unused", "Used", "Refurbished", "As-is, where-is", "For parts"];
const CLAIMS = ["Not tested", "Condition verified by Zuronix", "Ask for photos of this unit", "New / unused", "Refurbished", "As-is", "For parts", "In stock", "Availability checked"];
const UA = {
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  Bingbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36",
  "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
};
const lines = [];
const out = (s) => lines.push(s);
const norm = (s) => (s ?? "").replace(/\s+/g, " ").trim();
const count = (hay, needle) => hay.split(needle).length - 1;

async function inspect(page, path) {
  const o = {};
  const r = await page.goto(BASE + path, { waitUntil: "load", timeout: 45000 });
  o.status = r?.status();
  o.finalUrl = page.url();
  o.xRobots = r?.headers()["x-robots-tag"] ?? null;
  o.title = await page.title();
  o.meta = await page.locator('meta[name="description"]').getAttribute("content", { timeout: 3000 }).catch(() => null);
  o.canonical = await page.locator('link[rel="canonical"]').getAttribute("href", { timeout: 3000 }).catch(() => null);
  o.robotsMeta = await page.$$eval('meta[name="robots"],meta[name="googlebot"]', (m) => m.map((x) => x.content).join(","));
  o.h1 = await page.$$eval("h1", (h) => h.map((x) => x.textContent.replace(/\s+/g, " ").trim()));
  o.badges = await page.$$eval('main [data-slot="badge"]', (b) => b.filter((x) => x.offsetParent !== null || x.getClientRects().length).map((x) => x.textContent.trim()));
  o.body = norm(await page.locator("main").innerText());
  o.html = await page.content();
  o.ld = [];
  for (const t of await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent))) {
    try { const j = JSON.parse(t); for (const n of Array.isArray(j) ? j : j["@graph"] ?? [j]) if (n["@type"] === "Product") o.ld.push(n); } catch {}
  }
  o.cta = await page.$$eval("main a", (as) => as.filter((a) => a.textContent.includes("Get Pricing")).map((a) => a.getAttribute("href")));
  o.overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  o.brokenImages = await page.$$eval("main img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).length);
  return o;
}
const dd = (body, label) => { const i = body.indexOf(label + " "); return i < 0 ? null : body.slice(i + label.length + 1, i + label.length + 40); };

const browser = await chromium.launch();
const ctxs = {
  d: await browser.newContext({ viewport: { width: 1366, height: 900 } }),
  m: await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
};

// ── New RFQ listings ──
for (const n of LIVE_NEW) {
  for (const [dev, ctx] of Object.entries(ctxs)) {
    const page = await ctx.newPage();
    const f = [];
    try {
      const o = await inspect(page, "/equipment/" + n.slug);
      const url = BASE + "/equipment/" + n.slug;
      if (o.status !== 200) f.push("http" + o.status);
      if (o.finalUrl !== url) f.push("redirect");
      if (o.title !== n.title) f.push("title:" + o.title);
      if (o.meta !== n.meta) f.push("meta");
      if (o.canonical !== url) f.push("canon:" + o.canonical);
      if (/noindex/i.test(o.robotsMeta + (o.xRobots ?? ""))) f.push("noindex");
      if (o.h1.length !== 1 || o.h1[0] !== n.h1) f.push("h1:" + JSON.stringify(o.h1));
      for (const [k, v] of n.specs) if (!o.body.includes(k) || !o.body.includes(v)) f.push("spec:" + k);
      if (!o.body.includes(n.q) || !o.body.includes(n.a)) f.push("faq");
      if (count(o.body, n.rfq) !== 1) f.push("rfq x" + count(o.body, n.rfq));
      if (count(o.body, FIX) !== 1) f.push("fix x" + count(o.body, FIX));
      const model = n.brand ? n.h1.slice(n.brand.length + 1) : n.h1;
      if (!o.html.includes(model) || (n.brand && !o.html.includes(n.brand))) f.push("h1-not-in-html");
      const grade = o.badges.filter((b) => GRADES.includes(b));
      if (grade.length) f.push("grade:" + grade.join("/"));
      const claim = CLAIMS.filter((c) => o.body.includes(c));
      if (claim.length) f.push("claim:" + claim.join("/"));
      if (/\b\d+ units?\b/i.test(o.body) || /\$\s?\d[\d,]{2,}/.test(o.body)) f.push("qty/price");
      if (!o.body.includes("Condition Confirm on request")) f.push("cond-row:" + dd(o.body, "Condition"));
      if (!o.body.includes("Location Sourced on request")) f.push("loc-row:" + dd(o.body, "Location"));
      if (!o.body.includes("Availability Confirm on request")) f.push("avail-row");
      if (!o.body.includes("Price By quote")) f.push("price-row");
      if (!o.body.includes("The proposed condition will be stated in your quotation.")) f.push("cond-note");
      if (!o.body.includes("so they can be reviewed before quotation.")) f.push("test-note");
      if (o.body.includes("Request test report") || o.body.includes("Request the test report")) f.push("test-report-link");
      if (!o.body.includes("Buy directly from Zuronix")) f.push("buy-direct");
      const ld = o.ld[0];
      if (!ld) f.push("no-ld");
      else {
        if (ld.name !== n.name) f.push("ld-name");
        if (n.brand ? ld.brand?.name !== n.brand : "brand" in ld) f.push("ld-brand:" + JSON.stringify(ld.brand ?? null));
        for (const k of ["offers", "itemCondition", "gtin", "gtin13", "aggregateRating", "review", "manufacturer"]) if (k in ld) f.push("ld-" + k);
      }
      const cta = o.cta[0] ?? "";
      if (!cta.includes("ref=" + n.ref) || !cta.includes("model=" + encodeURIComponent(n.name))) f.push("cta:" + cta.slice(0, 80));
      if (o.overflowX) f.push("overflow");
      if (o.brokenImages) f.push("img" + o.brokenImages);
      let form = "-";
      if (dev === "d" && cta) {
        await page.goto(BASE + cta, { waitUntil: "load", timeout: 45000 });
        const vals = await page.$$eval("input,textarea", (els) => els.map((e) => e.value));
        const about = norm(await page.locator("body").innerText()).includes("About " + n.ref);
        form = (vals.includes(n.name) ? "model✓" : "model✗") + (about ? " ref✓" : " ref✗");
        if (!vals.includes(n.name) || !about) f.push("form");
      }
      out(`N${n.n} ${dev} ${o.status} ${f.length ? "FAIL " + f.join(" ; ") : "ok"} | form:${form} | ctas:${o.cta.length}${dev === "d" && STAGE === 2 ? " " + cta : ""} | badges:${o.badges.join("/") || "-"}`);
    } catch (e) { out(`N${n.n} ${dev} ERR ${String(e).slice(0, 120)}`); }
    await page.close();
  }
}

// ── Existing listings: display must match the stored data, as before ──
for (const p of OLD) {
  for (const [dev, ctx] of Object.entries(ctxs)) {
    const page = await ctx.newPage();
    const f = [];
    try {
      const o = await inspect(page, "/equipment/" + p.slug);
      if (o.status !== 200) f.push("http" + o.status);
      if (o.title !== p.title) f.push("title:" + o.title);
      if (o.h1.length !== 1 || o.h1[0] !== p.h1) f.push("h1:" + JSON.stringify(o.h1));
      if (o.badges.length !== 3 || o.badges.some((b) => b !== p.badge)) f.push("badges:" + o.badges.join("/"));
      if (!o.body.includes("Location " + p.loc)) f.push("loc");
      if (o.ld[0]?.brand?.name !== p.brand) f.push("ld-brand");
      if (o.ld[0] && "offers" in o.ld[0]) f.push("ld-offers");
      if (!o.body.includes("Manufacturer specifications.")) f.push("spec-note");
      if (o.body.includes("Confirm on request") && !o.body.includes("Availability Confirm on request")) f.push("rfq-text");
      if (o.overflowX) f.push("overflow");
      if (o.brokenImages) f.push("img" + o.brokenImages);
      out(`O ${p.slug.slice(0, 26)} ${dev} ${o.status} ${f.length ? "FAIL " + f.join(" ; ") : "ok"} | ${o.badges.join("/")}`);
    } catch (e) { out(`O ${p.slug} ${dev} ERR ${String(e).slice(0, 120)}`); }
    await page.close();
  }
}

// ── Home and catalog ──
for (const [dev, ctx] of Object.entries(ctxs)) {
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + "/", { waitUntil: "load", timeout: 45000 });
    const homeLinks = await page.$$eval("a[href^='/equipment/']", (a) => a.map((x) => x.getAttribute("href")));
    const rfqOnHome = NEW.filter((n) => homeLinks.includes("/equipment/" + n.slug)).length;
    await page.goto(BASE + "/equipment", { waitUntil: "load", timeout: 45000 });
    const body = norm(await page.locator("body").innerText());
    const intro = body.includes("Browse equipment, server components and networking hardware. Request pricing and lead time directly from Zuronix. Availability, condition, quantities and shipping details are confirmed in your quote.");
    const oldIntro = body.includes("Every listing states condition");
    const cards = await page.$$eval("main article", (as) => as.length);
    const ovf = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    out(`HOME/CAT ${dev} rfqOnHome:${rfqOnHome} intro:${intro} oldIntro:${oldIntro} cards:${cards} ovf:${ovf}`);
    if (STAGE > 1 && dev === "d") {
      for (const n of LIVE_NEW) {
        await page.goto(BASE + "/equipment?size=100&q=" + encodeURIComponent(n.lk[0]), { waitUntil: "load", timeout: 45000 });
        const card = page.locator(`main article:has(a[href="/equipment/${n.slug}"])`).first();
        const txt = norm(await card.innerText().catch(() => ""));
        const badges = await card.locator('[data-slot="badge"]').allInnerTexts().catch(() => ["?"]);
        const f = [];
        if (!txt) f.push("no-card");
        if (badges.length) f.push("badge:" + badges.join("/"));
        if (count(txt, "Request a quote") !== 1) f.push("rq x" + count(txt, "Request a quote"));
        if (!txt.includes(n.name)) f.push("name");
        out(`CARD N${n.n} ${f.length ? "FAIL " + f.join(" ; ") : "ok"}`);
      }
    }
  } catch (e) { out(`HOME/CAT ${dev} ERR ${String(e).slice(0, 120)}`); }
  await page.close();
}
await browser.close();

// ── Search (plain HTTP; results = listing links inside <main>) ──
const resultsFor = async (qs) => {
  const html = await (await fetch(BASE + "/equipment?size=100&" + qs)).text();
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  return [...new Set([...main.matchAll(/href="\/equipment\/([a-z0-9-]+)"/g)].map((m) => m[1]))];
};
if (STAGE === 3) {
  const slugOf = Object.fromEntries(NEW.map((n) => [n.slug, "N" + n.n]));
  for (const n of NEW) {
    const parts = [];
    for (const term of [...n.lk, n.short]) {
      const r = await resultsFor("q=" + encodeURIComponent(term));
      const others = r.filter((s) => s !== n.slug).map((s) => slugOf[s] ?? "old");
      parts.push(`${term}→${r.includes(n.slug) ? "✓" : "✗"}${others.length ? "+" + others.join(",") : ""}`);
    }
    out(`S N${n.n} ${parts.join(" | ")}`);
  }
  const extra = [["0DXD9H", 2], ["9W8C4", 3], ["SFP-10G-LR", 5], ["SFP-10G-SR", 10], ["SFF-8643", 14], ["SFF-8087", 15]];
  const ex = [];
  for (const [term, id] of extra) {
    const r = await resultsFor("q=" + encodeURIComponent(term));
    ex.push(`${term}→[${r.map((s) => slugOf[s] ?? "old").join(",")}] want N${id}`);
  }
  out("SX " + ex.join(" | "));
  for (const cat of ["servers", "networking"]) {
    const r = await resultsFor("cat=" + cat);
    const want = NEW.filter((n) => n.group === cat).map((n) => n.slug);
    const wrong = NEW.filter((n) => n.group !== cat && r.includes(n.slug)).map((n) => "N" + n.n);
    out(`CAT ${cat}: ${want.filter((s) => r.includes(s)).length}/${want.length} expected present; other-group: ${wrong.join(",") || "none"}; total ${r.length}`);
  }
}

// ── Crawl ──
{
  const robots = await (await fetch(BASE + "/robots.txt")).text();
  const xml = await (await fetch(BASE + "/sitemap.xml")).text();
  const llms = await (await fetch(BASE + "/llms.txt")).text();
  const inMap = LIVE_NEW.filter((n) => xml.includes(`/equipment/${n.slug}<`)).length;
  const inLlms = LIVE_NEW.filter((n) => llms.includes(`[${n.name}](`)).length;
  out(`CRAWL robots: ${norm(robots).slice(0, 160)} | sitemap urls:${(xml.match(/<loc>/g) || []).length} new-in-map:${inMap}/${LIVE_NEW.length} | llms new:${inLlms}/${LIVE_NEW.length} leadingSpace:${/\[ /.test(llms)}`);
  const probe = [OLD[0].slug, ...(LIVE_NEW[0] ? [LIVE_NEW[0].slug] : [])];
  for (const [bot, ua] of Object.entries(UA)) {
    const s = [];
    for (const slug of probe) {
      const r = await fetch(BASE + "/equipment/" + slug, { headers: { "user-agent": ua } });
      const t = await r.text();
      s.push(`${slug.slice(0, 18)}:${r.status}${r.headers.get("x-robots-tag") ? " xr=" + r.headers.get("x-robots-tag") : ""}${/name="robots"[^>]*noindex/.test(t) ? " NOINDEX" : ""}`);
    }
    out(`BOT ${bot} ${s.join(" ")}`);
  }
}

const per = Math.max(6, Math.ceil(lines.length / 9));
for (let i = 0; i < lines.length; i += per) {
  console.log(`::notice title=live-check ${i / per + 1}::${lines.slice(i, i + per).join(" %0A ")}`);
}
