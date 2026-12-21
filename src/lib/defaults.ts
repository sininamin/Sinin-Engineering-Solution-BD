import type { PublicSiteData } from '../types/site.ts';

export const DEFAULT_IMAGES = {
  logo: '/assets/aistudio/logo.png_29712ee5.png',
  hero: '/src/assets/images/hero_industrial_facility_1797854805873.jpg',
  fabrication: '/src/assets/images/service_fabrication_welding_1797854807431.jpg',
  electrical: '/src/assets/images/service_electrical_automation_1797854806568.jpg',
  hvac: '/src/assets/images/service_hvac_maintenance_1797854806504.jpg',
  workshop: '/src/assets/images/about_workshop_floor_1797854807878.jpg',
  office: '/src/assets/images/about_office_space_1797854808031.jpg',
};

export function createInitialSiteData(): PublicSiteData {
  const now = new Date().toISOString();
  return {
    company: {
      name: 'Sinin Engineering Solution',
      shortName: 'Sinin Engineering solution',
      tagline: 'Mechanical, Electrical & Industrial Engineering Works',
      logoUrl: DEFAULT_IMAGES.logo,
      heroTitle: 'Precision engineering for industrial reliability',
      heroSubtitle:
        'From our Motijheel office and Keranigarj workshop, Sinin Engineering Solution supports fabrication, electrical control systems, HVAC piping, and technical maintenance across Dhaka.',
      heroImageUrl: DEFAULT_IMAGES.hero,
      heroImageAlt: 'Sinin Engineering Solution industrial fabrication facility and machining floor',
      heroCtaText: 'Request a Consultation',
      introHeading: 'Practical field engineering backed by an equipped workshop',
      introBody:
        'Sinin Engineering Solution combines hands-on mechanical craftsmanship with disciplined project coordination. Every assignment is documented, supervised from our Dhaka office, and fabricated or serviced through our workshop at Gadabag, Keranigarj. Use the Admin Dashboard to customize all company text, photos, services, portfolio entries, and government verification records.',
      background:
        'Founded to deliver dependable mechanical, electrical, and industrial maintenance work, Sinin Engineering Solution operates from two coordinated facilities in Dhaka: our client office at Toynbee Circular Road, Motijheel, and our fabrication and servicing workshop at Gadabag, Keranigarj. Update this background in the Admin Dashboard to reflect your exact founding year and milestones.',
      mission:
        'To deliver safe, accurately specified engineering works on schedule, keeping industrial machinery, electrical panels, and facility infrastructure running at full reliability.',
      vision:
        'To be recognized across Bangladesh as a trustworthy, transparent engineering partner known for accountable workmanship and verified compliance.',
      history:
        'Edit this section from the Admin Dashboard to add key milestones, equipment acquisitions, and expansion dates in your company history.',
      coreValues: [
        {
          id: 'val-1',
          title: 'Safety & Standards',
          description:
            'Every fabrication, wiring, and site installation task follows practical electrical and mechanical safety protocols.',
        },
        {
          id: 'val-2',
          title: 'Precision Workmanship',
          description:
            'Clean weld tolerances, labeled switchgear harnesses, and tested pressure joints before client handover.',
        },
        {
          id: 'val-3',
          title: 'Verified Transparency',
          description:
            'Clear documentation, accessible business verification certificates, and direct communication with leadership.',
        },
        {
          id: 'val-4',
          title: 'Responsive Support',
          description:
            'Direct WhatsApp and office dispatch from Motijheel and Keranigarj for both scheduled and urgent site needs.',
        },
      ],
      officeImageUrl: DEFAULT_IMAGES.office,
      workshopImageUrl: DEFAULT_IMAGES.workshop,
      officeAddress: '9/A, Toynbee Circular Road, Motijheel, Dhaka - 1000',
      workshopAddress: 'Gadabag, Keranigarj, Dhaka - 1310',
      whatsappNumbers: ['01815592256', '01601556443'],
      emails: ['engineeringsolution29@gmail.com', 'sininengineeringsolution78@gmail.com'],
      facebookUrl: 'https://www.facebook.com/profile.php?id=61559121127480',
      linkedinUrl: 'https://www.linkedin.com/in/sininengineering-solution-29ab0b340',
      businessHours: 'Saturday – Thursday, 9:00 AM – 6:30 PM (BST)',
      seoTitle: 'Sinin Engineering Solution — Industrial & Mechanical Engineering',
      seoDescription:
        'Sinin Engineering Solution provides precision mechanical fabrication, electrical switchgear, HVAC piping, and technical maintenance services from Dhaka, Bangladesh.',
      theme: {
        navy: '#0b2540',
        black: '#0f1419',
        orange: '#ea580c',
        surface: '#ffffff',
      },
      homepageSections: [
        { id: 'hero', label: 'Hero Banner', visible: true },
        { id: 'stats', label: 'Company Highlights', visible: true },
        { id: 'intro', label: 'Company Introduction', visible: true },
        { id: 'services', label: 'Engineering Services', visible: true },
        { id: 'projects', label: 'Featured Projects', visible: true },
        { id: 'clients', label: 'Companies We Worked With', visible: true },
        { id: 'documents', label: 'Document Verification', visible: true },
        { id: 'cta', label: 'Contact Call to Action', visible: true },
      ],
      stats: [
        {
          id: 'stat-1',
          value: '2',
          label: 'Dhaka Facilities',
          detail: 'Motijheel office & Keranigarj workshop',
        },
        {
          id: 'stat-2',
          value: '4',
          label: 'Core Disciplines',
          detail: 'Fabrication, electrical, HVAC & maintenance',
        },
        {
          id: 'stat-3',
          value: '3',
          label: 'Compliance Records',
          detail: 'Trade License, BIN & TIN verification slots',
        },
        {
          id: 'stat-4',
          value: 'Direct',
          label: 'WhatsApp Dispatch',
          detail: 'Two dedicated contact lines for clients',
        },
      ],
    },
    services: [
      {
        id: 'srv-fabrication',
        title: 'Mechanical Fabrication & Welding',
        summary: 'Structural steel frames, brackets, tanks, and workshop machining built to drawing tolerances.',
        description:
          'Custom mild steel and stainless steel fabrication executed at our Gadabag, Keranigarj workshop. Scope includes TIG/MIG welding, structural frame assembly, machine mounts, guards, and on-site installation support. Edit or expand this entry from the Admin Dashboard.',
        imageUrl: DEFAULT_IMAGES.fabrication,
        order: 1,
        isPublished: true,
        relatedProjectIds: [],
      },
      {
        id: 'srv-electrical',
        title: 'Electrical Switchgear & Automation',
        summary: 'Distribution boards, PLC control panels, motor starters, and industrial wiring upgrades.',
        description:
          'Design, assembly, termination, and commissioning of low-voltage distribution boards, industrial control cabinets, and automation wiring with labeled cable routing and protective testing. Fully customizable from the Admin Dashboard.',
        imageUrl: DEFAULT_IMAGES.electrical,
        order: 2,
        isPublished: true,
        relatedProjectIds: [],
      },
      {
        id: 'srv-hvac',
        title: 'HVAC & Industrial Piping',
        summary: 'Chilled water lines, compressed air headers, valve manifolds, and insulated mechanical piping.',
        description:
          'Fabrication, pressure testing, insulation, and preventive servicing for commercial HVAC plant rooms, process piping headers, pumps, and valve assemblies. Customize scope details and link completed projects in Admin.',
        imageUrl: DEFAULT_IMAGES.hvac,
        order: 3,
        isPublished: true,
        relatedProjectIds: [],
      },
      {
        id: 'srv-maintenance',
        title: 'Facility Maintenance & Technical Support',
        summary: 'Preventive inspection contracts, emergency breakdown repairs, and machinery overhauls.',
        description:
          'Scheduled mechanical and electrical audits, bearing/seal replacements, panel thermography coordination, and rapid breakdown troubleshooting coordinated from our Motijheel office.',
        imageUrl: DEFAULT_IMAGES.workshop,
        order: 4,
        isPublished: true,
        relatedProjectIds: [],
      },
    ],
    // Intentionally empty by default so no fake clients, employees, or projects are invented.
    // Administrators can add real entries or import images/PDFs from Google Drive.
    projects: [],
    clients: [],
    employees: [],
    proprietor: {
      name: '',
      designation: 'Proprietor',
      photoUrl: '',
      biography:
        'Add the proprietor biography, career background, and industry focus in the Admin Dashboard under About & Proprietor.',
      qualifications: [],
      message:
        'Add a personal message from the proprietor to clients, partners, and engineering stakeholders.',
      isPublished: true,
    },
    documents: [
      {
        id: 'doc-trade-license',
        type: 'Trade License',
        title: 'Trade License',
        issuingAuthority: 'City Corporation / Local Issuing Authority',
        referenceLabel: 'Update reference label in Admin',
        description:
          'Official business trade license record. Upload the original PDF (kept private by default) and optionally a redacted public copy for client verification.',
        originalFileName: null,
        originalUploadedAt: null,
        redactedFileName: null,
        redactedUploadedAt: null,
        isPublic: true,
        allowPublicView: false,
        allowPublicDownload: false,
        updatedAt: now,
      },
      {
        id: 'doc-bin',
        type: 'BIN Certificate',
        title: 'BIN (Business Identification Number) Certificate',
        issuingAuthority: 'National Board of Revenue (NBR)',
        referenceLabel: 'Update reference label in Admin',
        description:
          'Business Identification Number (VAT) registration certificate. Keep the full certificate private and publish a redacted copy if required for procurement onboarding.',
        originalFileName: null,
        originalUploadedAt: null,
        redactedFileName: null,
        redactedUploadedAt: null,
        isPublic: true,
        allowPublicView: false,
        allowPublicDownload: false,
        updatedAt: now,
      },
      {
        id: 'doc-tin',
        type: 'TIN Certificate',
        title: 'TIN (Taxpayer Identification Number) Certificate',
        issuingAuthority: 'National Board of Revenue (NBR)',
        referenceLabel: 'Update reference label in Admin',
        description:
          'Taxpayer Identification Number registration certificate. Administrators control public visibility, view access, and download permissions independently.',
        originalFileName: null,
        originalUploadedAt: null,
        redactedFileName: null,
        redactedUploadedAt: null,
        isPublic: true,
        allowPublicView: false,
        allowPublicDownload: false,
        updatedAt: now,
      },
    ],
    driveFiles: [],
  };
}
