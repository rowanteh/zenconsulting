// Cards for related case studies on the service pages.
// Titles match the approved case studies. The addresses are the ones stage 3 will build.
export interface CaseCardData {
  title: string;
  industry: string;
  image: string;
  href: string;
}

export const caseCards = {
  agriculture: { title: "Agriculture Producer", industry: "Agriculture", image: "/images/project/agriculture.webp", href: "/case-studies/agriculture-producer/" },
  printers: { title: "Global Printers Manufacturer", industry: "Manufacturing", image: "/images/project/printer.webp", href: "/case-studies/global-printers-producer/" },
  contractor: { title: "Electricity Contracting Services", industry: "Energy & utilities", image: "/images/project/contractor.webp", href: "/case-studies/electricity-contractor/" },
  bank: { title: "Regional Bank", industry: "Financial services", image: "/images/project/bank.webp", href: "/case-studies/regional-bank/" },
  forest: { title: "Forest Products", industry: "Manufacturing", image: "/images/project/lumber.webp", href: "/case-studies/forest-products/" },
  infrastructure: { title: "Regional Infrastructure", industry: "Energy & utilities", image: "/images/project/utilities1.webp", href: "/case-studies/regional-infrastructure/" },
  utilities: { title: "Electricity Utilities Provider", industry: "Energy & utilities", image: "/images/project/utilities2.webp", href: "/case-studies/electricity-utilities-1/" },
  gis: { title: "Electricity Utilities GIS Team", industry: "Energy & utilities", image: "/images/project/utilities3.webp", href: "/case-studies/electricity-utilities-2/" },
  healthcare: { title: "Private Healthcare Provider", industry: "Healthcare", image: "/images/project/healthcare.webp", href: "/case-studies/healthcare-provider/" },
  depositTaker: { title: "Non Bank Deposit Taker", industry: "Financial services", image: "/images/project/nbdt.webp", href: "/case-studies/non-bank-deposit-taker/" },
  localGovernment: { title: "Local Government", industry: "Public sector", image: "/images/project/tasman.webp", href: "/case-studies/local-government/" },
  professionalServices: { title: "Professional Services", industry: "Professional services", image: "/images/project/zen-crm-dashboard.png", href: "/case-studies/professional-services/" },
  website: { title: "Professional Services Website", industry: "Professional services", image: "/images/project/new-website.webp", href: "/case-studies/professional-services-website/" },
} satisfies Record<string, CaseCardData>;
