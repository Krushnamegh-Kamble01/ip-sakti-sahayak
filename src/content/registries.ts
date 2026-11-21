export interface AlternateLink {
  label: string;
  url: string;
}

export interface RegistryEntry {
  id: string;
  name: string;
  websiteUrl: string;
  displayUrl: string;
  useItFor: string;
  extraNote?: string;
  alternateLinks?: AlternateLink[];
}

export interface RegistriesData {
  india: RegistryEntry[];
  international: RegistryEntry[];
}

export const REGISTRIES_DATA: RegistriesData = {
  india: [
    {
      id: "ip-india",
      name: "IP India",
      websiteUrl: "https://ipindia.gov.in",
      displayUrl: "ipindia.gov.in",
      useItFor:
        "Filing patents, trade marks, designs and geographical indications (the Patent Office, Trade Marks Registry, Designs Office and GI Registry), and searching their public databases.",
    },
    {
      id: "copyright-office",
      name: "Copyright Office",
      websiteUrl: "https://copyright.gov.in",
      displayUrl: "copyright.gov.in",
      useItFor: "Registering copyright.",
    },
    {
      id: "nba",
      name: "National Biodiversity Authority",
      websiteUrl: "https://nbaindia.org",
      displayUrl: "nbaindia.org",
      useItFor:
        "Access and benefit sharing approvals and information on State Biodiversity Boards.",
      alternateLinks: [
        {
          label: "NBA page at the Ministry of Environment",
          url: "https://moef.gov.in/index.php/national-biodiversity-authority",
        },
      ],
    },
    {
      id: "tkdl",
      name: "Traditional Knowledge Digital Library",
      websiteUrl: "https://www.tkdl.res.in",
      displayUrl: "tkdl.res.in",
      useItFor: "Documented classical knowledge used as prior art.",
      alternateLinks: [
        {
          label: "Government information page",
          url: "https://services.india.gov.in/service/detail/information-on-traditional-knowledge-digital-library",
        },
        {
          label: "About TKDL",
          url: "https://www.tkdl.res.in/tkdl/LangDefault/Common/Abouttkdl.asp?GL=Eng",
        },
      ],
    },
    {
      id: "ppvfra",
      name: "Protection of Plant Varieties and Farmers' Rights Authority",
      websiteUrl: "https://plantauthority.gov.in",
      displayUrl: "plantauthority.gov.in",
      useItFor: "Registering plant varieties.",
    },
    {
      id: "ayush",
      name: "Ministry of AYUSH",
      websiteUrl: "https://ayush.gov.in",
      displayUrl: "ayush.gov.in",
      useItFor: "Policy and guidance on Ayurveda, Siddha and Unani drugs.",
      extraNote:
        "Manufacturing licences for these drugs are issued by your State Drug Licensing Authority.",
    },
    {
      id: "fssai",
      name: "FSSAI",
      websiteUrl: "https://fssai.gov.in",
      displayUrl: "fssai.gov.in",
      useItFor: "Food licences and the Ayurveda Aahar rules.",
    },
    {
      id: "india-code",
      name: "India Code",
      websiteUrl: "https://indiacode.nic.in",
      displayUrl: "indiacode.nic.in",
      useItFor: "The official text of Acts.",
    },
  ],
  international: [
    {
      id: "wipo",
      name: "WIPO",
      websiteUrl: "https://wipo.int",
      displayUrl: "wipo.int",
      useItFor:
        "The PCT for patents, the Madrid system for trade marks, the Hague system for designs, the Budapest Treaty for micro-organism deposits, and the WIPO treaty on genetic resources and traditional knowledge.",
    },
    {
      id: "cbd",
      name: "Convention on Biological Diversity",
      websiteUrl: "https://cbd.int",
      displayUrl: "cbd.int",
      useItFor: "The Nagoya Protocol text and information.",
    },
    {
      id: "absch",
      name: "ABS Clearing-House",
      websiteUrl: "https://absch.cbd.int",
      displayUrl: "absch.cbd.int",
      useItFor:
        "Country information on access and benefit sharing rules.",
    },
    {
      id: "wto",
      name: "World Trade Organization",
      websiteUrl: "https://wto.org",
      displayUrl: "wto.org",
      useItFor: "The TRIPS Agreement.",
    },
  ],
};
