export type Lang = "de" | "en";

const en = {
  nav: {
    items: [
      { label: "Company", href: "#company" },
      { label: "Services", href: "#services" },
      { label: "Workflow", href: "#workflow" },
      { label: "Trade corridors", href: "#regions" },
      { label: "Contact", href: "#contact" },
    ],
    phone: "+91 9266687770",
    cta: "Request a quote",
  },
  hero: {
    eyebrow: "E-COMMERCE · INTERNATIONAL FREIGHT FORWARDING",
    headlineLine1: "Connecting",
    headlineLine2: "global trade.",
    description: "E-commerce fulfillment and international freight forwarding solutions. From origin pickup and cargo coordination to order fulfillment and final delivery.",
    ctaPrimary: "Explore our services",
    ctaSecondary: "Company profile",
    liveLabel: "A connected global supply chain",
    stages: ["Origin", "Consolidation", "Transit", "Destination"],
    steps: [
      "Understand cargo, products and delivery requirements.",
      "Plan a suitable air, ocean, rail or road route.",
      "Coordinate pickup, loading and documentation.",
      "Monitor shipment milestones and delivery progress.",
      "Coordinate final delivery and order completion.",
    ],
    trust: [
      { k: "Multimodal", v: "Air, ocean, rail and road freight planning." },
      { k: "Global reach", v: "Trade corridors connecting major global hubs." },
      { k: "E-commerce", v: "Product listings, order handling and fulfillment." },
      { k: "End-to-end", v: "Coordinated movement from origin to destination." },
    ],
  },
  portfolio: {
    eyebrow: "OUR CAPABILITIES",
    headline: "International freight. E-commerce fulfillment. Connected operations.",
    supporting: "Practical planning and coordinated execution across the supply chain.",
    services: [
      { index: "01", label: "01 · FREIGHT FORWARDING", title: "Multimodal freight", description: "Air, ocean (FCL/LCL), rail and road freight planning, customs documentation support and coordinated door-to-door cargo movement.", cta: "Explore freight services ↓" },
      { index: "02", label: "02 · E-COMMERCE", title: "Commerce operations", description: "Product listings, order coordination, pick-and-pack, dispatch, tracking and last-mile delivery integration.", cta: "Explore fulfillment ↓" },
      { index: "03", label: "03 · GLOBAL COORDINATION", title: "Connected supply chains", description: "Supplier pickup, cargo consolidation, port handling, warehouse coordination and final delivery planning.", cta: "See how it works ↓" },
    ],
  },
  discovery: { eyebrow: "DISCOVER AVS", items: [ { title: "Who we are", href: "#company" }, { title: "Integrated services", href: "#services" }, { title: "Global regions", href: "#regions" } ] },
  selector: {
    eyebrow: "SERVICE OVERVIEW",
    headline: "What does your shipment need?",
    description: "Explore freight and e-commerce services that can support your cargo and order requirements.",
    options: [
      { title: "Air freight", desc: "For urgent, time-sensitive or high-value shipments." },
      { title: "Ocean freight", desc: "Full container (FCL) and shared container (LCL) options." },
      { title: "Road and rail freight", desc: "Inland pickup, terminal transport and destination delivery." },
      { title: "Customs and door-to-door", desc: "Import/export paperwork, clearance support and coordinated delivery." },
      { title: "E-commerce fulfillment", desc: "Product listings, order handling, pick-and-pack and dispatch." },
      { title: "Tracking and last mile", desc: "Milestone updates and domestic or cross-border courier integration." },
    ],
    resultHeading: "RELATED CAPABILITIES",
    overviewTitle: "AVS Global Ventures at a glance:",
    overview: [
      { k: "Freight", v: "Air, ocean, rail and road planning." },
      { k: "Cargo", v: "FCL/LCL, door-to-door and special cargo coordination." },
      { k: "Commerce", v: "Listings, order processing and fulfillment." },
      { k: "Reach", v: "International trade corridors and global hubs." },
    ],
    defaultMessage: "Choose one or more topics to explore the related capabilities.",
  },
  stats: { eyebrow: "AVS GLOBAL VENTURES", headline: "One connected supply chain.", items: [ { value: 4, suffix: " modes", label: "Air, ocean, rail and road freight." }, { value: 2, suffix: " divisions", label: "Freight forwarding and e-commerce fulfillment." }, { value: 4, suffix: " steps", label: "From enquiry and planning to delivery." }, { value: 1, suffix: " flow", label: "Coordinated origin-to-destination operations." } ] },
  testimonials: { eyebrow: "OUR APPROACH", headline: "Clear coordination at every checkpoint.", items: [] },
  niederlassungen: { eyebrow: "GLOBAL REACH", headline: "Connecting major trade corridors.", cities: ["India", "China & Far East", "Asia-Pacific", "Europe & UK", "Middle East & Mediterranean", "USA & Latin America", "South Africa"], description: "Supporting cross-border e-commerce and international B2B trade lanes across major global hubs." },
  contact: { headline: "Let's plan your next shipment.", description: "Share your route, cargo or e-commerce requirements with AVS Global Ventures.", phoneLabel: "Phone", phone: "+91 9266687770", emailCta: "Email AVS Global Ventures", mailto: "mailto:admin@avsglobalventures.com?subject=Freight%20or%20E-commerce%20Enquiry", contactPerson: "admin@avsglobalventures.com" },
  footer: { brand: "AVS GLOBAL VENTURES", tagline: "E-Commerce & International Freight Forwarding Solutions", niederlassungenLabel: "Serving regions:", cities: "India · China & Far East · Asia-Pacific · Europe & UK · Middle East · USA · South Africa", serviceLine: "Freight forwarding and e-commerce fulfillment solutions.", website: "admin@avsglobalventures.com", legal: ["Company profile", "Freight forwarding", "E-commerce fulfillment"], rights: `© ${new Date().getFullYear()} AVS Global Ventures` },
  profile: {
    intro: "E-Commerce & International Freight Forwarding Solutions",
    sections: [
      { id: "company", eyebrow: "01 · EXECUTIVE SUMMARY, MISSION & VISION", title: "Who we are", lead: "AVS Global Ventures operates at the intersection of e-commerce fulfillment and international freight forwarding. We help businesses present products online, coordinate orders, and move goods seamlessly from origin pickup to final delivery.", cards: [
        { title: "Our mission", body: "To make online commerce and global freight coordination effortless through clear communication, practical planning, and dependable execution." },
        { title: "Our vision", body: "To be the most trusted partner empowering brands and trade businesses to sell online and ship across borders with confidence." },
        { title: "Port & cargo reach", body: "Coordinated sea, air, and surface cargo networks connecting major ports and fulfillment hubs." },
      ]},
      { id: "operations", eyebrow: "02 · ORIGIN-TO-DESTINATION VISUAL FLOW & TEAM OPERATIONS", title: "From origin to destination", lead: "Unified routing from supplier pickup, container consolidation, and air/ocean transit straight to customer doorsteps.", cards: [
        { title: "End-to-end supply chain flow", body: "Supplier pickup, container consolidation, air and ocean transit, inland movement and final delivery coordinated as a connected flow." },
        { title: "Dedicated operations floor", body: "Hands-on warehouse supervision, inventory verification, and dispatch coordination at every checkpoint." },
      ]},
      { id: "support", eyebrow: "HOW AVS SUPPORTS YOUR BUSINESS", title: "Freight and commerce operations", cards: [
        { title: "Freight planning", body: "Share your cargo details, delivery deadline and destination so we can plan a suitable route, compare transport options and identify the paperwork needed." },
        { title: "Commerce operations", body: "Connect product listings, order handling, pick-and-pack, dispatch and delivery tracking so each order can move from the warehouse to the customer." },
      ]},
      { id: "services", eyebrow: "03 · INTEGRATED SERVICES", title: "Freight and fulfillment", lead: "Integrated capabilities for cargo movement, global freight coordination and e-commerce operations.", cards: [
        { title: "Freight forwarding", bullets: ["Multimodal Transport: Air, Ocean (FCL/LCL), Rail, and Road freight planning.", "Customs Compliance: Complete import/export documentation and clearance support.", "Door-to-Door Cargo: Coordinated pickup, port handling, and final delivery.", "Project & Special Cargo: Tailored handling for oversized or time-sensitive goods."] },
        { title: "Global port hub", body: "Coordinated cargo networks connecting major ports, transport partners and fulfillment hubs." },
        { title: "E-commerce & fulfillment", bullets: ["Product Listings: Accurate catalog setup and clear product presentation online.", "Order Coordination: End-to-end order processing, pick-and-pack, and dispatch.", "Tracking & Monitoring: Milestone updates from warehouse exit to buyer delivery.", "Last-Mile Delivery: Reliable domestic and cross-border courier integration."] },
      ]},
      { id: "shipping", eyebrow: "CHOOSING A SHIPPING MODE", title: "Choose the right mode", cards: [
        { title: "Air freight", body: "Consider air freight for urgent, time-sensitive or high-value shipments. Provide the number of packages, dimensions and gross weight for a quote." },
        { title: "Ocean freight", body: "Choose between a full container (FCL) and shared container space (LCL) based on cargo volume, schedule and handling needs." },
        { title: "Road and rail freight", body: "Use road or rail for inland movements, including pickup from a supplier, transport to a terminal and delivery from the destination terminal." },
        { title: "Courier and parcel delivery", body: "Use parcel services for smaller shipments and individual e-commerce orders. Share the parcel dimensions, weight and delivery postcode." },
      ]},
      { id: "documents", eyebrow: "DOCUMENTS TO PREPARE", title: "Prepare your shipment", cards: [
        { title: "Shipment paperwork", body: "Prepare the commercial invoice and packing list. Share available product descriptions, country of origin, package counts, weights and dimensions." },
        { title: "Special handling requirements", body: "Flag fragile, oversized or temperature-sensitive goods early. Any permits, certificates or declarations depend on the product and destination." },
      ]},
      { id: "workflow", eyebrow: "04 · STEP-BY-STEP WORKFLOW: FROM ENQUIRY TO DELIVERY", title: "A clear path to delivery", cards: [
        { title: "Step 1: Understand the Shipment & Order Scope", body: "Confirm cargo specifications, dimensions, origin, destination, and delivery timeline with the shipper or customer." },
        { title: "Step 2: Share Transparent Rates & Confirm Plan", body: "Evaluate optimal air, sea, or courier routes and present clear freight rates and transit schedules for approval." },
        { title: "Step 3: Coordinate Pickup, Loading & Documentation", body: "Align with shippers, warehouses, and transport partners on cargo pickup, container loading, and customs paperwork." },
        { title: "Step 4: Active Tracking & Final-Mile Delivery", body: "Monitor transit milestones in real time and keep all stakeholders updated through verified doorstep delivery." },
      ]},
      { id: "regions", eyebrow: "05 · KEY SOLUTIONS & GLOBAL TRADE CORRIDORS", title: "Global trade connections", cards: [
        { title: "Integrated hub capabilities", body: "Combining real-time visibility, dynamic routing, cross-docking, customs clearance, and multimodal distribution." },
        { title: "Global market & cross-border reach", body: "Supporting fast-growing cross-border e-commerce and international B2B trade lanes across major global hubs." },
      ]},
      { id: "strengths", eyebrow: "06 · AVS STRENGTHS, INDUSTRIES & SERVING REGIONS", title: "Built around coordination", cards: [
        { title: "Our operational strengths", bullets: ["Highly Responsive Team: Proactive coordination, rapid rate turnarounds, and dedicated shipment follow-up.", "Practical Trade Expertise: Deep familiarity with carrier networks, customs documentation, and e-commerce fulfillment."] },
        { title: "Industries we serve", bullets: ["Retail & E-Commerce", "Manufacturers & Exporters", "Traders & Wholesalers"] },
        { title: "Serving regions & corridors", bullets: ["India (Domestic & Export)", "China & Far East", "Asia-Pacific", "Europe & UK", "Middle East & Mediterranean", "USA & Latin America", "South Africa"] },
      ]},
      { id: "quote", eyebrow: "REQUEST A FREIGHT QUOTE", title: "Let's discuss your shipment", lead: "Share the details that help us understand your freight requirements.", cards: [
        { title: "Route and timing", body: "Include the pickup city and postcode, destination city and postcode, cargo-ready date and requested delivery date." },
        { title: "Cargo and service details", body: "Include the product description, package count, dimensions and gross weight. Tell us whether you need pickup, customs coordination or final delivery." },
      ]},
      { id: "ecommerce-requirements", eyebrow: "DISCUSS YOUR E-COMMERCE REQUIREMENTS", title: "Plan your commerce operations", cards: [
        { title: "Order and product information", body: "Share your product categories, approximate order volume and sales channels. Mention any packaging, labelling or dispatch requirements." },
        { title: "Delivery and tracking needs", body: "Share the markets you serve, delivery timelines and how you want shipment updates shared with your team or customers." },
      ]},
      { id: "faq", eyebrow: "FREQUENTLY ASKED QUESTIONS", title: "Common questions", cards: [
        { title: "Can I compare air and ocean?", body: "Yes. When both options are suitable, ask for a comparison of estimated transit time, routing and quoted charges." },
        { title: "How can I track my shipment?", body: "Keep your shipment or booking reference. Use it when asking the AVS team for the current milestone and the next expected update." },
        { title: "What affects the quote?", body: "Route, mode, cargo dimensions, weight, service scope and special handling can affect the quoted charges." },
        { title: "When should I share documents?", body: "Share available paperwork and cargo details before booking so the team can identify missing information early." },
      ]},
    ],
    contact: { email: "admin@avsglobalventures.com", phone: "+91 9266687770", address: "Corenthum Iconic Tower, Unit No. 906 B, Sector-62, Noida - 201301" },
    gallery: ["Ocean freight", "Air cargo handling", "Inland container transport", "Intermodal rail freight", "Warehouse cargo consolidation"],
  },
};

const de = {
  ...en,
  nav: { ...en.nav, items: [ { label: "Unternehmen", href: "#company" }, { label: "Leistungen", href: "#services" }, { label: "Ablauf", href: "#workflow" }, { label: "Handelskorridore", href: "#regions" }, { label: "Kontakt", href: "#contact" } ], cta: "Angebot anfragen" },
  hero: { ...en.hero, eyebrow: "E-COMMERCE · INTERNATIONALE SPEDITION", headlineLine1: "Wir verbinden", headlineLine2: "globalen Handel.", description: "Lösungen für E-Commerce-Fulfillment und internationale Spedition. Von der Abholung am Ursprungsort und Frachtkoordination bis zur Auftragsabwicklung und Zustellung.", ctaPrimary: "Leistungen entdecken", ctaSecondary: "Unternehmensprofil", stages: ["Ursprung", "Konsolidierung", "Transport", "Zielort"], steps: ["Fracht-, Produkt- und Lieferanforderungen verstehen.", "Eine passende Luft-, See-, Bahn- oder Straßenroute planen.", "Abholung, Verladung und Dokumentation koordinieren.", "Sendungsmeilensteine und Lieferfortschritt verfolgen.", "Endzustellung und Auftragsabschluss koordinieren."], trust: [ { k: "Multimodal", v: "Planung von Luft-, See-, Bahn- und Straßentransporten." }, { k: "Global vernetzt", v: "Handelskorridore zwischen wichtigen globalen Knotenpunkten." }, { k: "E-Commerce", v: "Produktlistings, Auftragsabwicklung und Fulfillment." }, { k: "End-to-End", v: "Koordinierte Bewegung vom Ursprung bis zum Ziel." } ] },
  portfolio: { ...en.portfolio, eyebrow: "UNSERE KOMPETENZEN", headline: "Internationale Spedition. E-Commerce-Fulfillment. Vernetzte Abläufe.", supporting: "Praktische Planung und koordinierte Umsetzung entlang der Lieferkette.", services: [ { index: "01", label: "01 · SPEDITION", title: "Multimodaler Transport", description: "Planung von Luft-, See- (FCL/LCL), Bahn- und Straßentransporten, Unterstützung bei Zolldokumenten und koordinierte Tür-zu-Tür-Frachtbewegung.", cta: "Speditionsleistungen entdecken ↓" }, { index: "02", label: "02 · E-COMMERCE", title: "Commerce Operations", description: "Produktlistings, Auftragskoordination, Kommissionierung, Verpackung, Versand, Tracking und Integration der letzten Meile.", cta: "Fulfillment entdecken ↓" }, { index: "03", label: "03 · GLOBALE KOORDINATION", title: "Vernetzte Lieferketten", description: "Abholung beim Lieferanten, Frachtkonsolidierung, Hafenabwicklung, Lagerkoordination und Planung der Zustellung.", cta: "Ablauf ansehen ↓" } ] },
  selector: { ...en.selector, eyebrow: "LEISTUNGSÜBERSICHT", headline: "Was benötigt Ihre Sendung?", description: "Entdecken Sie Speditions- und E-Commerce-Leistungen für Ihre Fracht- und Auftragsanforderungen.", options: [ { title: "Luftfracht", desc: "Für dringende, zeitkritische oder hochwertige Sendungen." }, { title: "Seefracht", desc: "Vollcontainer (FCL) und Sammelcontainer (LCL)." }, { title: "Straßen- und Bahntransport", desc: "Abholung im Inland, Terminaltransport und Zustellung am Zielort." }, { title: "Zoll und Tür-zu-Tür", desc: "Import-/Exportdokumente, Zollunterstützung und koordinierte Zustellung." }, { title: "E-Commerce-Fulfillment", desc: "Produktlistings, Auftragsabwicklung, Kommissionierung und Versand." }, { title: "Tracking und letzte Meile", desc: "Meilenstein-Updates und inländische oder grenzüberschreitende Kurierintegration." } ], resultHeading: "PASSENDE KOMPETENZEN", overviewTitle: "AVS Global Ventures im Überblick:", defaultMessage: "Wählen Sie ein oder mehrere Themen, um die passenden Kompetenzen zu entdecken." },
  stats: { ...en.stats, eyebrow: "AVS GLOBAL VENTURES", headline: "Eine vernetzte Lieferkette." },
  testimonials: { ...en.testimonials, eyebrow: "UNSER ANSATZ", headline: "Klare Koordination an jedem Kontrollpunkt." },
  niederlassungen: { ...en.niederlassungen, eyebrow: "GLOBALE REICHWEITE", headline: "Wichtige Handelskorridore verbinden.", description: "Unterstützung für grenzüberschreitenden E-Commerce und internationalen B2B-Handel über wichtige globale Knotenpunkte." },
  contact: { ...en.contact, headline: "Planen wir Ihre nächste Sendung.", description: "Teilen Sie AVS Global Ventures Ihre Route, Fracht- oder E-Commerce-Anforderungen mit.", phoneLabel: "Telefon", emailCta: "AVS Global Ventures eine E-Mail senden", contactPerson: "admin@avsglobalventures.com" },
  footer: { ...en.footer, tagline: "Lösungen für E-Commerce und internationale Spedition", niederlassungenLabel: "Bediente Regionen:", serviceLine: "Speditions- und E-Commerce-Fulfillment-Lösungen." },
  profile: {
    ...en.profile,
    intro: "Lösungen für E-Commerce und internationale Spedition",
    sections: en.profile.sections.map((s) => ({ ...s, eyebrow: s.eyebrow.replace("EXECUTIVE SUMMARY, MISSION & VISION", "ZUSAMMENFASSUNG, MISSION & VISION").replace("ORIGIN-TO-DESTINATION VISUAL FLOW & TEAM OPERATIONS", "VISUELLER ABLAUF VOM URSPRUNG BIS ZUM ZIEL").replace("INTEGRATED SERVICES", "INTEGRIERTE LEISTUNGEN").replace("CHOOSING A SHIPPING MODE", "DIE PASSENDE TRANSPORTART WÄHLEN").replace("DOCUMENTS TO PREPARE", "VORBEREITUNG DER DOKUMENTE").replace("STEP-BY-STEP WORKFLOW: FROM ENQUIRY TO DELIVERY", "SCHRITT-FÜR-SCHRITT-ABLAUF: VON DER ANFRAGE BIS ZUR ZUSTELLUNG").replace("KEY SOLUTIONS & GLOBAL TRADE CORRIDORS", "LÖSUNGEN UND GLOBALE HANDELSKORRIDORE").replace("AVS STRENGTHS, INDUSTRIES & SERVING REGIONS", "STÄRKEN, BRANCHEN UND REGIONEN"), title: ({ "Who we are": "Wer wir sind", "From origin to destination": "Vom Ursprung bis zum Ziel", "Freight and fulfillment": "Spedition und Fulfillment", "Choose the right mode": "Die passende Transportart wählen", "Prepare your shipment": "Ihre Sendung vorbereiten", "A clear path to delivery": "Ein klarer Weg zur Zustellung", "Global trade connections": "Globale Handelsverbindungen", "Built around coordination": "Koordination als Grundlage", "Let's discuss your requirements": "Sprechen wir über Ihre Anforderungen", "Common questions": "Häufige Fragen" }[s.title] || s.title) })),
  },
};

export const dictionary: Record<Lang, any> = { de, en };
